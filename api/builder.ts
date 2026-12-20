import { Redis } from '@upstash/redis';
import { metric } from '@vercel/functions';
import {
  BUILDER_CATALOG,
  type BuilderCatalog,
  type BuilderCategoryKey,
  type BuilderOption,
} from '../src/data/siteData.js';

const CATALOG_KEY = 'tugonx:builder:catalog';
const INIT_KEY = 'tugonx:builder:initialized';

const VALID_CATEGORIES: BuilderCategoryKey[] = [
  'cpu',
  'gpu',
  'motherboard',
  'ram',
  'storage',
  'cooling',
];

function getEnv(): Record<string, string | undefined> {
  const g = globalThis as unknown as {
    process?: { env?: Record<string, string | undefined> };
  };
  return g.process?.env ?? {};
}

let cachedRedis: Redis | null | undefined;

function getRedis(): Redis | null {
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

function getAdminPassword(): string {
  const env = getEnv();
  return (env.ADMIN_PASSWORD || 'tugonx2026').trim();
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function isAuthorized(req: Request): boolean {
  const provided = (req.headers.get('x-admin-password') || '').trim();
  if (!provided) return false;
  return safeEqual(provided, getAdminPassword());
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}

function cloneDefaultCatalog(): BuilderCatalog {
  return {
    cpu: BUILDER_CATALOG.cpu.map((x) => ({ ...x, inStock: x.inStock ?? true })),
    gpu: BUILDER_CATALOG.gpu.map((x) => ({ ...x, inStock: x.inStock ?? true })),
    motherboard: BUILDER_CATALOG.motherboard.map((x) => ({ ...x, inStock: x.inStock ?? true })),
    ram: BUILDER_CATALOG.ram.map((x) => ({ ...x, inStock: x.inStock ?? true })),
    storage: BUILDER_CATALOG.storage.map((x) => ({ ...x, inStock: x.inStock ?? true })),
    cooling: BUILDER_CATALOG.cooling.map((x) => ({ ...x, inStock: x.inStock ?? true })),
  };
}

function isInitializedFlag(val: unknown): boolean {
  return val === 'ready' || val === '1' || val === 1 || val === true;
}

function parseRecord<T>(val: unknown): T | null {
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

function normalizeCatalog(raw: Partial<BuilderCatalog>): BuilderCatalog {
  const defaults = cloneDefaultCatalog();
  return {
    cpu: Array.isArray(raw.cpu) ? raw.cpu : defaults.cpu,
    gpu: Array.isArray(raw.gpu) ? raw.gpu : defaults.gpu,
    motherboard: Array.isArray(raw.motherboard) ? raw.motherboard : defaults.motherboard,
    ram: Array.isArray(raw.ram) ? raw.ram : defaults.ram,
    storage: Array.isArray(raw.storage) ? raw.storage : defaults.storage,
    cooling: Array.isArray(raw.cooling) ? raw.cooling : defaults.cooling,
  };
}

async function readCatalog(redis: Redis): Promise<BuilderCatalog> {
  const [initialized, storedRaw] = await Promise.all([
    redis.get<unknown>(INIT_KEY),
    redis.get<unknown>(CATALOG_KEY),
  ]);

  const stored = parseRecord<Partial<BuilderCatalog>>(storedRaw);
  if (stored && VALID_CATEGORIES.some((k) => Array.isArray(stored[k]))) {
    if (!isInitializedFlag(initialized)) {
      await redis.set(INIT_KEY, 'ready');
    }
    return normalizeCatalog(stored);
  }

  const seeded = cloneDefaultCatalog();
  await redis.set(CATALOG_KEY, seeded);
  await redis.set(INIT_KEY, 'ready');
  return seeded;
}

function sanitizePart(raw: Partial<BuilderOption>): BuilderOption | null {
  if (!raw.label || !raw.label.trim()) return null;
  const priceNew = Number(raw.priceNew);
  const priceUsed = Number(raw.priceUsed);
  const watts = Number(raw.watts ?? 65);
  const score = Number(raw.score ?? 80);

  if (!Number.isFinite(priceNew) || priceNew < 0) return null;
  if (!Number.isFinite(priceUsed) || priceUsed < 0) return null;

  return {
    id:
      (raw.id || '').trim() ||
      `part-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    label: raw.label.trim().slice(0, 120),
    sublabel: (raw.sublabel || 'TUGON-X Uyumlu Donanım').trim().slice(0, 160),
    priceNew: Math.round(priceNew),
    priceUsed: Math.round(priceUsed),
    watts: Math.max(5, Math.min(800, Math.round(Number.isFinite(watts) ? watts : 65))),
    score: Math.max(30, Math.min(100, Math.round(Number.isFinite(score) ? score : 80))),
    inStock: raw.inStock !== false,
  };
}

export async function GET(): Promise<Response> {
  const startedAt = performance.now();
  const redis = getRedis();

  if (!redis) {
    return json({ ok: true, mode: 'local', catalog: null });
  }

  try {
    const catalog = await readCatalog(redis);
    metric('builder.catalog.read', 1, { outcome: 'success', mode: 'cloud' });
    return json({ ok: true, mode: 'cloud', catalog });
  } catch (err) {
    metric('builder.catalog.read', 1, { outcome: 'error', mode: 'cloud' });
    return json(
      { ok: false, error: err instanceof Error ? err.message : 'Katalog okunamadı.' },
      500
    );
  } finally {
    metric('builder.catalog.duration_ms', performance.now() - startedAt, { op: 'read' });
  }
}

export async function POST(req: Request): Promise<Response> {
  const startedAt = performance.now();
  if (!isAuthorized(req)) {
    metric('builder.catalog.write', 1, { outcome: 'unauthorized', op: 'post' });
    return json({ ok: false, error: 'Yönetici şifresi hatalı.' }, 401);
  }

  const redis = getRedis();
  if (!redis) {
    return json({ ok: false, mode: 'local', error: 'Bulut veritabanı bağlı değil.' }, 503);
  }

  let body: {
    action?: string;
    category?: BuilderCategoryKey;
    part?: Partial<BuilderOption>;
  } = {};
  try {
    body = (await req.json()) as {
      action?: string;
      category?: BuilderCategoryKey;
      part?: Partial<BuilderOption>;
    };
  } catch {
    return json({ ok: false, error: 'Geçersiz istek gövdesi.' }, 400);
  }

  try {
    if (body.action === 'reset') {
      const defaults = cloneDefaultCatalog();
      await redis.set(CATALOG_KEY, defaults);
      await redis.set(INIT_KEY, 'ready');
      metric('builder.catalog.write', 1, { outcome: 'success', op: 'reset' });
      return json({ ok: true, mode: 'cloud', catalog: defaults });
    }

    if (!body.category || !VALID_CATEGORIES.includes(body.category)) {
      return json({ ok: false, error: 'Geçersiz parça kategorisi.' }, 400);
    }

    const sanitized = sanitizePart(body.part ?? {});
    if (!sanitized) {
      return json({ ok: false, error: 'Parça adı ve fiyat bilgileri zorunludur.' }, 400);
    }

    const catalog = await readCatalog(redis);
    const list = catalog[body.category] ?? [];
    const exists = list.some((x) => x.id === sanitized.id);
    const nextList = exists
      ? list.map((x) => (x.id === sanitized.id ? sanitized : x))
      : [...list, sanitized];

    const updated: BuilderCatalog = {
      ...catalog,
      [body.category]: nextList,
    };

    await redis.set(CATALOG_KEY, updated);
    metric('builder.catalog.write', 1, { outcome: 'success', op: 'save' });
    return json({ ok: true, mode: 'cloud', catalog: updated });
  } catch (err) {
    metric('builder.catalog.write', 1, { outcome: 'error', op: 'save' });
    return json(
      { ok: false, error: err instanceof Error ? err.message : 'Parça kaydedilemedi.' },
      500
    );
  } finally {
    metric('builder.catalog.duration_ms', performance.now() - startedAt, { op: 'write' });
  }
}

export async function PATCH(req: Request): Promise<Response> {
  const startedAt = performance.now();
  if (!isAuthorized(req)) {
    metric('builder.catalog.write', 1, { outcome: 'unauthorized', op: 'patch' });
    return json({ ok: false, error: 'Yönetici şifresi hatalı.' }, 401);
  }

  const redis = getRedis();
  if (!redis) {
    return json({ ok: false, mode: 'local', error: 'Bulut veritabanı bağlı değil.' }, 503);
  }

  let body: {
    category?: BuilderCategoryKey;
    id?: string;
    inStock?: boolean;
  } = {};
  try {
    body = (await req.json()) as {
      category?: BuilderCategoryKey;
      id?: string;
      inStock?: boolean;
    };
  } catch {
    return json({ ok: false, error: 'Geçersiz istek gövdesi.' }, 400);
  }

  try {
    if (!body.category || !VALID_CATEGORIES.includes(body.category) || !body.id) {
      return json({ ok: false, error: 'Kategori veya parça ID eksik.' }, 400);
    }

    const catalog = await readCatalog(redis);
    const list = catalog[body.category] ?? [];
    if (!list.some((item) => item.id === body.id)) {
      return json({ ok: false, error: 'Parça bulunamadı.' }, 404);
    }

    const nextList = list.map((item) =>
      item.id === body.id ? { ...item, inStock: Boolean(body.inStock) } : item
    );

    const updated: BuilderCatalog = {
      ...catalog,
      [body.category]: nextList,
    };

    await redis.set(CATALOG_KEY, updated);
    metric('builder.catalog.write', 1, { outcome: 'success', op: 'patch' });
    return json({ ok: true, mode: 'cloud', catalog: updated });
  } catch (err) {
    metric('builder.catalog.write', 1, { outcome: 'error', op: 'patch' });
    return json(
      { ok: false, error: err instanceof Error ? err.message : 'Stok güncellenemedi.' },
      500
    );
  } finally {
    metric('builder.catalog.duration_ms', performance.now() - startedAt, { op: 'patch' });
  }
}

export async function DELETE(req: Request): Promise<Response> {
  const startedAt = performance.now();
  if (!isAuthorized(req)) {
    metric('builder.catalog.write', 1, { outcome: 'unauthorized', op: 'delete' });
    return json({ ok: false, error: 'Yönetici şifresi hatalı.' }, 401);
  }

  const redis = getRedis();
  if (!redis) {
    return json({ ok: false, mode: 'local', error: 'Bulut veritabanı bağlı değil.' }, 503);
  }

  try {
    const url = new URL(req.url);
    const category = url.searchParams.get('category') as BuilderCategoryKey | null;
    const id = url.searchParams.get('id');

    if (!category || !VALID_CATEGORIES.includes(category) || !id) {
      return json({ ok: false, error: 'Silinecek parça bilgisi eksik.' }, 400);
    }

    const catalog = await readCatalog(redis);
    const list = catalog[category] ?? [];
    const nextList = list.filter((item) => item.id !== id);

    const updated: BuilderCatalog = {
      ...catalog,
      [category]: nextList,
    };

    await redis.set(CATALOG_KEY, updated);
    metric('builder.catalog.write', 1, { outcome: 'success', op: 'delete' });
    return json({ ok: true, mode: 'cloud', catalog: updated });
  } catch (err) {
    metric('builder.catalog.write', 1, { outcome: 'error', op: 'delete' });
    return json(
      { ok: false, error: err instanceof Error ? err.message : 'Parça silinemedi.' },
      500
    );
  } finally {
    metric('builder.catalog.duration_ms', performance.now() - startedAt, { op: 'delete' });
  }
}
