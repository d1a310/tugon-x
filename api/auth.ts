import { metric } from '@vercel/functions';
import {
  AUTH_RECORD_KEY,
  checkRateLimit,
  clearFailedAttempts,
  createSession,
  extractToken,
  getClientIp,
  getRedis,
  hashPassword,
  json,
  normalizeIdentifier,
  readStoredAuth,
  recordFailedAttempt,
  revokeSessionToken,
  verifyCredentials,
  verifySessionToken,
  type StoredAdminAuth,
} from './_auth.js';

export async function GET(req: Request): Promise<Response> {
  const startedAt = performance.now();
  const redis = getRedis();

  if (!redis) {
    return json({ ok: true, mode: 'local', authenticated: false });
  }

  try {
    const token = extractToken(req);
    if (token) {
      const active = await verifySessionToken(redis, token);
      if (active) {
        metric('admin.auth.session', 1, { outcome: 'valid' });
        return json({
          ok: true,
          mode: 'cloud',
          authenticated: true,
          identifier: active.identifier,
          updatedAt: active.updatedAt,
          customized: active.customized,
        });
      }
    }

    const stored = await readStoredAuth(redis);
    metric('admin.auth.session', 1, { outcome: 'unauthenticated' });
    return json({
      ok: true,
      mode: 'cloud',
      authenticated: false,
      customized: Boolean(stored?.customized),
    });
  } catch (err) {
    console.error('[api/auth GET]', err);
    metric('admin.auth.session', 1, { outcome: 'error' });
    return json({ ok: false, error: 'Oturum kontrol edilemedi.' }, 500);
  } finally {
    metric('admin.auth.duration_ms', performance.now() - startedAt, { op: 'session' });
  }
}

export async function POST(req: Request): Promise<Response> {
  const startedAt = performance.now();

  let body: {
    action?: string;
    identifier?: string;
    password?: string;
    currentPassword?: string;
    newIdentifier?: string;
    newPassword?: string;
  } = {};

  try {
    body = (await req.json()) as typeof body;
  } catch {
    return json({ ok: false, error: 'Geçersiz istek gövdesi.' }, 400);
  }

  const redis = getRedis();
  const action = body.action || 'login';

  // ---------------- LOGOUT ----------------
  if (action === 'logout') {
    try {
      const token = extractToken(req);
      if (redis && token) {
        await revokeSessionToken(redis, token);
      }
      return json({ ok: true });
    } catch (err) {
      console.error('[api/auth logout]', err);
      return json({ ok: true });
    }
  }

  // ---------------- LOGIN (GMAIL / ID + PASSWORD) ----------------
  if (action === 'login') {
    const ip = getClientIp(req);
    try {
      if (redis && (await checkRateLimit(redis, ip))) {
        metric('admin.auth.login', 1, { outcome: 'rate_limited' });
        return json(
          {
            ok: false,
            error: 'Çok fazla hatalı deneme yapıldı. Lütfen 10 dakika sonra tekrar deneyin.',
          },
          429
        );
      }

      const identifier = (body.identifier || '').trim();
      const password = (body.password || '').trim();
      if (!identifier || !password) {
        return json({ ok: false, error: 'Giriş kimliği (E-posta/ID) ve şifre zorunludur.' }, 400);
      }

      const check = await verifyCredentials(redis, identifier, password);
      if (!check.ok || !check.identity) {
        if (redis) await recordFailedAttempt(redis, ip);
        metric('admin.auth.login', 1, { outcome: 'unauthorized' });
        return json({ ok: false, error: 'E-posta / ID veya şifre hatalı.' }, 401);
      }

      if (!redis) {
        metric('admin.auth.login', 1, { outcome: 'success', mode: 'local' });
        return json({
          ok: true,
          mode: 'local',
          token: 'local-session',
          identifier: check.identity.identifier,
          updatedAt: null,
          customized: false,
        });
      }

      await clearFailedAttempts(redis, ip);
      const token = await createSession(redis, check.identity.version, check.identity.identifier);
      metric('admin.auth.login', 1, { outcome: 'success', mode: 'cloud' });
      return json({
        ok: true,
        mode: 'cloud',
        token,
        identifier: check.identity.identifier,
        updatedAt: check.identity.updatedAt,
        customized: check.identity.customized,
      });
    } catch (err) {
      console.error('[api/auth login]', err);
      metric('admin.auth.login', 1, { outcome: 'error' });
      return json({ ok: false, error: 'Giriş doğrulanırken hata oluştu.' }, 500);
    } finally {
      metric('admin.auth.duration_ms', performance.now() - startedAt, { op: 'login' });
    }
  }

  // ---------------- SELF-SERVICE CREDENTIAL UPDATE ----------------
  if (action === 'update') {
    if (!redis) {
      return json(
        { ok: false, mode: 'local', error: 'Bulut veritabanı bağlı değil.' },
        503
      );
    }

    try {
      const currentToken = extractToken(req);
      const active = currentToken ? await verifySessionToken(redis, currentToken) : null;
      if (!active) {
        metric('admin.auth.update', 1, { outcome: 'unauthorized' });
        return json({ ok: false, error: 'Oturumunuz geçersiz. Lütfen tekrar giriş yapın.' }, 401);
      }

      const currentPassword = (body.currentPassword || '').trim();
      const newIdentifier = (body.newIdentifier || '').trim();
      const newPassword = (body.newPassword || '').trim();

      if (!currentPassword) {
        return json({ ok: false, error: 'Güvenlik için mevcut şifrenizi girin.' }, 400);
      }

      // Confirm caller truly knows the current password before changing anything
      const confirm = await verifyCredentials(redis, active.identifier, currentPassword);
      if (!confirm.ok) {
        metric('admin.auth.update', 1, { outcome: 'wrong_current_password' });
        return json({ ok: false, error: 'Mevcut şifreniz hatalı.' }, 403);
      }

      if (newIdentifier.length < 3 || newIdentifier.length > 100 || /\s/.test(newIdentifier)) {
        return json(
          {
            ok: false,
            error: 'Yeni Gmail veya ID boşluk içermemeli ve en az 3 karakter olmalıdır.',
          },
          400
        );
      }

      if (newPassword && (newPassword.length < 6 || newPassword.length > 128)) {
        return json(
          { ok: false, error: 'Yeni şifre en az 6 karakter olmalıdır.' },
          400
        );
      }

      const existing = await readStoredAuth(redis);
      const passwordHash = newPassword
        ? await hashPassword(newPassword)
        : existing?.passwordHash || (await hashPassword(currentPassword));

      const nextVersion = (existing?.version ?? active.version) + 1;
      const updatedAt = new Date().toISOString();

      const nextAuth: StoredAdminAuth = {
        identifier: newIdentifier,
        identifierNorm: normalizeIdentifier(newIdentifier),
        passwordHash,
        version: nextVersion,
        updatedAt,
        customized: true,
      };

      await redis.set(AUTH_RECORD_KEY, nextAuth);
      // Revoke old token & issue a fresh token for this device (other devices auto-invalidated by version bump!)
      await revokeSessionToken(redis, currentToken);
      const freshToken = await createSession(redis, nextVersion, nextAuth.identifier);

      metric('admin.auth.update', 1, { outcome: 'success' });
      return json({
        ok: true,
        mode: 'cloud',
        token: freshToken,
        identifier: nextAuth.identifier,
        updatedAt: nextAuth.updatedAt,
        customized: true,
      });
    } catch (err) {
      console.error('[api/auth update]', err);
      metric('admin.auth.update', 1, { outcome: 'error' });
      return json({ ok: false, error: 'Giriş bilgileri güncellenemedi.' }, 500);
    } finally {
      metric('admin.auth.duration_ms', performance.now() - startedAt, { op: 'update' });
    }
  }

  return json({ ok: false, error: 'Desteklenmeyen işlem.' }, 400);
}
