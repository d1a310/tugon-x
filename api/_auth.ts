import { Redis } from '@upstash/redis';

export const AUTH_RECORD_KEY = 'tugonx:admin:auth';
const SESSION_PREFIX = 'tugonx:admin:session:';
const RATELIMIT_PREFIX = 'tugonx:admin:rl:';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const PBKDF2_ITERATIONS = 210_000;

export interface StoredAdminAuth {
  identifier: string;
  identifierNorm: string;
  passwordHash: string;
  version: number;
  updatedAt: string;
  customized: boolean;
}

export interface SessionRecord {
  version: number;
  identifier: string;
  createdAt: string;
}

export interface AuthIdentityInfo {
  identifier: string;
  version: number;
  updatedAt: string | null;
  customized: boolean;
}

export function getEnv(): Record<string, string | undefined> {
  const g = globalThis as unknown as {
    process?: { env?: Record<string, string | undefined> };
  };
  return g.process?.env ?? {};
}

let cachedRedis: Redis | null | undefined;

export function getRedis(): Redis | null {
  if (cachedRedis !== undefined) return cachedRedis;
  const env = getEnv();
  const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN;
  if (!url || !token) {
    cachedRedis = null;
    return null;
  }
  cachedRedis = new Redis({ url, token });
  return cachedRedis;
}

export function getDefaultIdentifier(): string {
  const env = getEnv();
  return (env.ADMIN_EMAIL || env.ADMIN_ID || 'yonetim@tugonx.com').trim();
}

export function getDefaultPassword(): string {
  const env = getEnv();
  const fromEnv = (env.ADMIN_PASSWORD || '').trim();
  if (fromEnv) return fromEnv;
  // SECURITY: Never fall back to a hardcoded password on Vercel (preview/production).
  // ADMIN_PASSWORD must be set in the Vercel project environment variables.
  if (env.VERCEL || env.VERCEL_ENV || env.NODE_ENV === 'production') return '';
  return 'tugonx2026';
}

export function normalizeIdentifier(val: string): string {
  return val.trim().toLowerCase();
}

export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}

export function parseRecord<T>(val: unknown): T | null {
  if (!val) return null;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val) as T;
    } catch {
      return null;
    }
  }
  if (typeof val === 'object') return val as T;
  return null;
}

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

function hexToBytes(hex: string): Uint8Array | null {
  if (hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

async function derivePbkdf2Hex(
  password: string,
  salt: Uint8Array,
  iterations: number
): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return bytesToHex(new Uint8Array(bits));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const hashHex = await derivePbkdf2Hex(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${hashHex}`;
}

export async function verifyPasswordHash(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 10_000 || iterations > 2_000_000) return false;
  const salt = hexToBytes(parts[2]);
  if (!salt || salt.length < 8) return false;
  const derivedHex = await derivePbkdf2Hex(password, salt, iterations);
  return safeEqual(derivedHex, parts[3]);
}

export function generateSessionToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

export async function readStoredAuth(redis: Redis): Promise<StoredAdminAuth | null> {
  const raw = await redis.get<unknown>(AUTH_RECORD_KEY);
  const parsed = parseRecord<StoredAdminAuth>(raw);
  if (
    !parsed ||
    typeof parsed.identifier !== 'string' ||
    typeof parsed.identifierNorm !== 'string' ||
    typeof parsed.passwordHash !== 'string' ||
    typeof parsed.version !== 'number'
  ) {
    return null;
  }
  return parsed;
}

export async function getActiveIdentity(redis: Redis | null): Promise<AuthIdentityInfo> {
  if (redis) {
    const stored = await readStoredAuth(redis);
    if (stored) {
      return {
        identifier: stored.identifier,
        version: stored.version,
        updatedAt: stored.updatedAt,
        customized: Boolean(stored.customized),
      };
    }
  }
  return {
    identifier: getDefaultIdentifier(),
    version: 1,
    updatedAt: null,
    customized: false,
  };
}

export async function verifyCredentials(
  redis: Redis | null,
  identifier: string,
  password: string
): Promise<{ ok: boolean; identity: AuthIdentityInfo | null }> {
  const normId = normalizeIdentifier(identifier);
  const cleanPwd = password.trim();
  if (!normId || !cleanPwd) return { ok: false, identity: null };

  const stored = redis ? await readStoredAuth(redis) : null;
  if (stored) {
    const idOk = safeEqual(normId, stored.identifierNorm);
    const pwdOk = await verifyPasswordHash(cleanPwd, stored.passwordHash);
    if (idOk && pwdOk) {
      return {
        ok: true,
        identity: {
          identifier: stored.identifier,
          version: stored.version,
          updatedAt: stored.updatedAt,
          customized: Boolean(stored.customized),
        },
      };
    }
    return { ok: false, identity: null };
  }

  const defId = getDefaultIdentifier();
  const defPwd = getDefaultPassword();
  if (!defPwd) return { ok: false, identity: null };
  const idOk = safeEqual(normId, normalizeIdentifier(defId));
  const pwdOk = safeEqual(cleanPwd, defPwd);
  if (idOk && pwdOk) {
    return {
      ok: true,
      identity: {
        identifier: defId,
        version: 1,
        updatedAt: null,
        customized: false,
      },
    };
  }
  return { ok: false, identity: null };
}

export async function createSession(
  redis: Redis,
  version: number,
  identifier: string
): Promise<string> {
  const token = generateSessionToken();
  const rec: SessionRecord = {
    version,
    identifier,
    createdAt: new Date().toISOString(),
  };
  await redis.set(`${SESSION_PREFIX}${token}`, rec, { ex: SESSION_TTL_SECONDS });
  return token;
}

export async function verifySessionToken(
  redis: Redis,
  token: string
): Promise<AuthIdentityInfo | null> {
  const cleanToken = token.trim();
  if (!cleanToken || cleanToken.length < 32 || !/^[0-9a-f]+$/i.test(cleanToken)) {
    return null;
  }

  const [rawSession, active] = await Promise.all([
    redis.get<unknown>(`${SESSION_PREFIX}${cleanToken}`),
    getActiveIdentity(redis),
  ]);

  const session = parseRecord<SessionRecord>(rawSession);
  if (!session || typeof session.version !== 'number') return null;
  if (session.version !== active.version) return null;

  return active;
}

export async function revokeSessionToken(redis: Redis, token: string): Promise<void> {
  const cleanToken = token.trim();
  if (!cleanToken || !/^[0-9a-f]+$/i.test(cleanToken)) return;
  await redis.del(`${SESSION_PREFIX}${cleanToken}`);
}

export function extractToken(req: Request): string {
  const headerToken = (req.headers.get('x-admin-token') || '').trim();
  if (headerToken) return headerToken;
  const auth = (req.headers.get('authorization') || '').trim();
  if (auth.toLowerCase().startsWith('bearer ')) {
    return auth.slice(7).trim();
  }
  return '';
}

export async function authorizeRequest(req: Request, redis: Redis | null): Promise<boolean> {
  const token = extractToken(req);
  if (token && redis) {
    const valid = await verifySessionToken(redis, token);
    if (valid) return true;
  }

  // Fallback for direct credential headers (requires matching identifier + password)
  const idHeader = (req.headers.get('x-admin-id') || '').trim();
  const pwdHeader = (req.headers.get('x-admin-password') || '').trim();
  if (idHeader && pwdHeader) {
    const check = await verifyCredentials(redis, idHeader, pwdHeader);
    return check.ok;
  }

  return false;
}

export function getClientIp(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
  return fwd.split(',')[0].trim().slice(0, 64) || 'unknown';
}

export async function checkRateLimit(redis: Redis, ip: string): Promise<boolean> {
  const key = `${RATELIMIT_PREFIX}${ip}`;
  const raw = await redis.get<unknown>(key);
  const count = typeof raw === 'number' ? raw : Number(raw || 0);
  return Number.isFinite(count) && count >= 20;
}

export async function recordFailedAttempt(redis: Redis, ip: string): Promise<void> {
  const key = `${RATELIMIT_PREFIX}${ip}`;
  const raw = await redis.get<unknown>(key);
  const count = typeof raw === 'number' ? raw : Number(raw || 0);
  const next = Number.isFinite(count) ? count + 1 : 1;
  await redis.set(key, next, { ex: 600 });
}

export async function clearFailedAttempts(redis: Redis, ip: string): Promise<void> {
  await redis.del(`${RATELIMIT_PREFIX}${ip}`);
}
