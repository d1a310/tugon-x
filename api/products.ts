import { Redis } from '@upstash/redis';
import { metric } from '@vercel/functions';
import {
  STORE_PRODUCTS,
  type ItemCondition,
  type StockStatus,
  type StoreCategory,
  type StoreProduct,
} from '../src/data/siteData.js';

const HASH_KEY = 'tugonx:store:items';
const ORDER_KEY = 'tugonx:store:order';
const INIT_KEY = 'tugonx:store:initialized';

const VALID_CATEGORIES: StoreCategory[] = [
  'Hazır Sistemler',
  'Ekran Kartları',
  'Laptoplar',
  'İşlemci & Set',
  'Parça & Ekipman',
];

const VALID_CONDITIONS: ItemCondition[] = [
  'SIFIR',
  'TESTLİ 2. EL',
  'HİBRİT',
  'REVİZYONLU',
];

const VALID_STOCK_STATUSES: StockStatus[] = [
  'STOKTA • KAYSERİ',
  'SON 1 ADET',
  'AYNI GÜN MONTAJ',
  'TÜKENDİ',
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

async function ensureSeeded(redis: Redis): Promise<void> {
  const initialized = await redis.get<unknown>(INIT_KEY);
  if (isInitializedFlag(initialized)) return;

  // Double-safety: if hash already has items, just mark initialized without overwriting!
  const existingLen = await redis.hlen(HASH_KEY);
  if (existingLen > 0) {
    await redis.set(INIT_KEY, 'ready');
    return;
  }

  const entries: Record<string, StoreProduct> = {};
  const order: string[] = [];
  for (const p of STORE_PRODUCTS) {
    entries[p.id] = p;
    order.push(p.id);
  }
  await redis.hset(HASH_KEY, entries);
  await redis.set(ORDER_KEY, order);
  await redis.set(INIT_KEY, 'ready');
}

async function readOrder(redis: Redis): Promise<string[]> {
  const rawOrder = await redis.get<unknown>(ORDER_KEY);
  const parsed = parseRecord<string[]>(rawOrder);
  return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
}

async function readAllProducts(redis: Redis): Promise<StoreProduct[]> {
  await ensureSeeded(redis);
  const [rawMap, order] = await Promise.all([
    redis.hgetall<Record<string, unknown>>(HASH_KEY),
    readOrder(redis),
  ]);

  if (!rawMap) return [];

  const map: Record<string, StoreProduct> = {};
  for (const [k, v] of Object.entries(rawMap)) {
    const parsed = parseRecord<StoreProduct>(v);
    if (parsed && parsed.id) {
      map[k] = parsed;
    }
  }

  const orderedIds = order.length > 0 ? order : Object.keys(map);
  const result: StoreProduct[] = [];
  const seen = new Set<string>();

  for (const id of orderedIds) {
    const item = map[id];
    if (item) {
      result.push(item);
      seen.add(id);
    }
  }
  for (const [id, item] of Object.entries(map)) {
    if (!seen.has(id) && item) {
      result.push(item);
    }
  }
  return result;
}

function isSafeImageSrc(src: string): boolean {
  return (
    src.startsWith('/images/') ||
    src.startsWith('https://') ||
    src.startsWith('http://') ||
    src.startsWith('data:image/')
  );
}

function sanitizeProduct(raw: Partial<StoreProduct>): StoreProduct | null {
  if (!raw.name || !raw.name.trim()) return null;
  if (!raw.category || !VALID_CATEGORIES.includes(raw.category)) return null;
  if (!raw.condition || !VALID_CONDITIONS.includes(raw.condition)) return null;

  const price = Number(raw.price);
  if (!Number.isFinite(price) || price < 0) return null;
  const roundedPrice = Math.round(price);

  const image = (raw.image || '/images/hero-rig.jpg').trim();
  if (!isSafeImageSrc(image) || image.length > 420_000) return null;

  const id =
    (raw.id || '').trim() ||
    `tgx-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  const stockStatus: StockStatus = VALID_STOCK_STATUSES.includes(
    raw.stockStatus as StockStatus
  )
    ? (raw.stockStatus as StockStatus)
    : 'STOKTA • KAYSERİ';

  const rawOldPrice =
    raw.oldPrice !== undefined && raw.oldPrice !== null && Number.isFinite(Number(raw.oldPrice))
      ? Math.round(Number(raw.oldPrice))
      : undefined;
  const oldPriceVal =
    rawOldPrice !== undefined && rawOldPrice > roundedPrice ? rawOldPrice : undefined;

  return {
    id,
    code: (raw.code || `TGX-${Math.floor(100 + Math.random() * 900)}`).trim().toUpperCase(),
    name: raw.name.trim().slice(0, 120),
    category: raw.category,
    condition: raw.condition,
    badge: (raw.badge || 'TUGON-X SEÇKİN').trim().slice(0, 64).toUpperCase(),
    price: roundedPrice,
    ...(oldPriceVal ? { oldPrice: oldPriceVal } : {}),
    stockStatus,
    image,
    shortSpec: (raw.shortSpec || '').trim().slice(0, 260),
    specs: Array.isArray(raw.specs)
      ? raw.specs
        .filter((s) => s && s.label && s.value)
        .slice(0, 12)
        .map((s) => ({ label: String(s.label).trim(), value: String(s.value).trim() }))
      : [],
    telemetry: {
      temp: (raw.telemetry?.temp || 'TUGON-X Testli').trim(),
      testResult: (raw.telemetry?.testResult || '12-Nokta Onaylı / 0 Hata').trim(),
      warranty: (raw.telemetry?.warranty || 'TUGON-X Garanti').trim(),
    },
    ...(raw.fps &&
      Number(raw.fps.valorant) > 0 &&
      Number(raw.fps.cs2) > 0 &&
      Number(raw.fps.cyberpunk) > 0
      ? {
        fps: {
          valorant: Math.round(Number(raw.fps.valorant)),
          cs2: Math.round(Number(raw.fps.cs2)),
          cyberpunk: Math.round(Number(raw.fps.cyberpunk)),
        },
      }
      : {}),
    tradeEligible: Boolean(raw.tradeEligible),
    featured: Boolean(raw.featured),
  };
}

export async function GET(): Promise<Response> {
  const startedAt = performance.now();
  const redis = getRedis();

  if (!redis) {
    return json({ ok: true, mode: 'local', products: null });
  }

  try {
    const products = await readAllProducts(redis);
    metric('store.products.read', 1, { outcome: 'success', mode: 'cloud' });
    return json({ ok: true, mode: 'cloud', products });
  } catch (err) {
    metric('store.products.read', 1, { outcome: 'error', mode: 'cloud' });
    return json(
      { ok: false, mode: 'cloud', error: err instanceof Error ? err.message : 'Okuma hatası' },
      500
    );
  } finally {
    metric('store.products.duration_ms', performance.now() - startedAt, { op: 'read' });
  }
}

export async function POST(req: Request): Promise<Response> {
  const startedAt = performance.now();
  if (!isAuthorized(req)) {
    metric('store.products.write', 1, { outcome: 'unauthorized', op: 'post' });
    return json({ ok: false, error: 'Yönetici şifresi hatalı.' }, 401);
  }

  let body: { action?: string; product?: Partial<StoreProduct> } = {};
  try {
    body = (await req.json()) as { action?: string; product?: Partial<StoreProduct> };
  } catch {
    return json({ ok: false, error: 'Geçersiz istek gövdesi.' }, 400);
  }

  const redis = getRedis();

  // Password check endpoint works even before Redis is linked
  if (body.action === 'verify') {
    return json({ ok: true, mode: redis ? 'cloud' : 'local' });
  }

  if (!redis) {
    return json({ ok: false, mode: 'local', error: 'Bulut veritabanı bağlı değil.' }, 503);
  }

  try {
    if (body.action === 'reset') {
      await redis.del(HASH_KEY, ORDER_KEY, INIT_KEY);
      const products = await readAllProducts(redis);
      metric('store.products.write', 1, { outcome: 'success', op: 'reset' });
      return json({ ok: true, mode: 'cloud', products });
    }

    const sanitized = sanitizeProduct(body.product ?? {});
    if (!sanitized) {
      return json({ ok: false, error: 'Ürün bilgileri eksik veya görsel boyutu çok büyük.' }, 400);
    }

    await ensureSeeded(redis);
    const existingOrder = await readOrder(redis);
    const nextOrder = existingOrder.includes(sanitized.id)
      ? existingOrder
      : [sanitized.id, ...existingOrder];

    await Promise.all([
      redis.hset(HASH_KEY, { [sanitized.id]: sanitized }),
      redis.set(ORDER_KEY, nextOrder),
    ]);

    const products = await readAllProducts(redis);
    metric('store.products.write', 1, { outcome: 'success', op: 'save' });
    return json({ ok: true, mode: 'cloud', product: sanitized, products });
  } catch (err) {
    metric('store.products.write', 1, { outcome: 'error', op: 'save' });
    return json(
      { ok: false, error: err instanceof Error ? err.message : 'Kayıt hatası' },
      500
    );
  } finally {
    metric('store.products.duration_ms', performance.now() - startedAt, { op: 'write' });
  }
}

export async function PATCH(req: Request): Promise<Response> {
  const startedAt = performance.now();
  if (!isAuthorized(req)) {
    metric('store.products.write', 1, { outcome: 'unauthorized', op: 'patch' });
    return json({ ok: false, error: 'Yönetici şifresi hatalı.' }, 401);
  }

  const redis = getRedis();
  if (!redis) {
    return json({ ok: false, mode: 'local', error: 'Bulut veritabanı bağlı değil.' }, 503);
  }

  let body: { id?: string; stockStatus?: StockStatus; price?: number } = {};
  try {
    body = (await req.json()) as { id?: string; stockStatus?: StockStatus; price?: number };
  } catch {
    return json({ ok: false, error: 'Geçersiz istek gövdesi.' }, 400);
  }

  try {
    if (!body.id) return json({ ok: false, error: 'Ürün kimliği eksik.' }, 400);

    await ensureSeeded(redis);
    const rawCurrent = await redis.hget<unknown>(HASH_KEY, body.id);
    const current = parseRecord<StoreProduct>(rawCurrent);
    if (!current) return json({ ok: false, error: 'Ürün bulunamadı.' }, 404);

    const updated: StoreProduct = { ...current };
    if (body.stockStatus && VALID_STOCK_STATUSES.includes(body.stockStatus)) {
      updated.stockStatus = body.stockStatus;
    }
    if (body.price !== undefined && Number.isFinite(Number(body.price)) && Number(body.price) >= 0) {
      updated.price = Math.round(Number(body.price));
    }

    await redis.hset(HASH_KEY, { [updated.id]: updated });
    const products = await readAllProducts(redis);
    metric('store.products.write', 1, { outcome: 'success', op: 'patch' });
    return json({ ok: true, mode: 'cloud', product: updated, products });
  } catch (err) {
    metric('store.products.write', 1, { outcome: 'error', op: 'patch' });
    return json(
      { ok: false, error: err instanceof Error ? err.message : 'Güncelleme hatası' },
      500
    );
  } finally {
    metric('store.products.duration_ms', performance.now() - startedAt, { op: 'patch' });
  }
}

export async function DELETE(req: Request): Promise<Response> {
  const startedAt = performance.now();
  if (!isAuthorized(req)) {
    metric('store.products.write', 1, { outcome: 'unauthorized', op: 'delete' });
    return json({ ok: false, error: 'Yönetici şifresi hatalı.' }, 401);
  }

  const redis = getRedis();
  if (!redis) {
    return json({ ok: false, mode: 'local', error: 'Bulut veritabanı bağlı değil.' }, 503);
  }

  try {
    const url = new URL(req.url);
    const id = url.searchParams.get('id');
    if (!id) return json({ ok: false, error: 'Silinecek ürün ID eksik.' }, 400);

    await ensureSeeded(redis);
    const existingOrder = await readOrder(redis);
    const nextOrder = existingOrder.filter((x) => x !== id);

    await Promise.all([
      redis.hdel(HASH_KEY, id),
      redis.set(ORDER_KEY, nextOrder),
    ]);

    const products = await readAllProducts(redis);
    metric('store.products.write', 1, { outcome: 'success', op: 'delete' });
    return json({ ok: true, mode: 'cloud', products });
  } catch (err) {
    metric('store.products.write', 1, { outcome: 'error', op: 'delete' });
    return json(
      { ok: false, error: err instanceof Error ? err.message : 'Silme hatası' },
      500
    );
  } finally {
    metric('store.products.duration_ms', performance.now() - startedAt, { op: 'delete' });
  }
}
