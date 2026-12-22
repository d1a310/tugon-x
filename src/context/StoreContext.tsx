import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  BUILDER_CATALOG,
  BuilderCatalog,
  BuilderCategoryKey,
  BuilderOption,
  STORE_PRODUCTS,
  StockStatus,
  StoreProduct,
} from '../data/siteData';

const LOCAL_STORE_KEY = 'tugonx_store_products_v1';
const CLOUD_CACHE_STORE_KEY = 'tugonx_cloud_products_cache_v1';
const LOCAL_BUILDER_KEY = 'tugonx_builder_catalog_v1';
const LOCAL_AUTH_KEY = 'tugonx_local_admin_auth_v1';
const LOCAL_DEFAULT_ID = 'yonetim@tugonx.com';
// SECURITY: The local preview password only exists in `npm run dev`.
// In production builds this string is stripped from the JS bundle and local login is disabled.
const IS_DEV = import.meta.env.DEV;
const LOCAL_FALLBACK_PASSWORD = IS_DEV ? 'tugonx2026' : '';

export type StorageMode = 'cloud' | 'local';

interface ActionResult {
  ok: boolean;
  error?: string;
  unauthorized?: boolean;
}

export interface AdminAccountInfo {
  identifier: string;
  updatedAt: string | null;
  customized: boolean;
}

export interface AuthLoginResult extends ActionResult {
  token?: string;
  account?: AdminAccountInfo;
}

export interface AuthSessionResult {
  ok: boolean;
  authenticated: boolean;
  account?: AdminAccountInfo;
}

interface LocalAuthRecord {
  identifier: string;
  password: string;
  updatedAt: string | null;
  customized: boolean;
}

function loadLocalAuth(): LocalAuthRecord {
  try {
    const raw = localStorage.getItem(LOCAL_AUTH_KEY);
    if (!raw) {
      return {
        identifier: LOCAL_DEFAULT_ID,
        password: LOCAL_FALLBACK_PASSWORD,
        updatedAt: null,
        customized: false,
      };
    }
    const parsed = JSON.parse(raw) as Partial<LocalAuthRecord>;
    if (typeof parsed.identifier === 'string' && typeof parsed.password === 'string') {
      return {
        identifier: parsed.identifier,
        password: parsed.password,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
        customized: Boolean(parsed.customized),
      };
    }
  } catch {
    // ignore
  }
  return {
    identifier: LOCAL_DEFAULT_ID,
    password: LOCAL_FALLBACK_PASSWORD,
    updatedAt: null,
    customized: false,
  };
}

function saveLocalAuth(rec: LocalAuthRecord) {
  try {
    localStorage.setItem(LOCAL_AUTH_KEY, JSON.stringify(rec));
  } catch {
    // ignore
  }
}

async function parseJsonSafe<T>(res: Response): Promise<T | null> {
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('application/json')) return null;
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function getHttpError(res: Response, fallback: string, apiError?: string): ActionResult {
  if (res.status === 401) {
    return { ok: false, unauthorized: true, error: apiError || 'Yönetici şifresi hatalı.' };
  }
  if (res.status === 413) {
    return {
      ok: false,
      error: 'Fotoğraf boyutu sunucu sınırını aşıyor. Daha küçük bir görsel seçin.',
    };
  }
  return { ok: false, error: apiError || fallback };
}

interface StoreContextValue {
  products: StoreProduct[];
  builderCatalog: BuilderCatalog;
  loading: boolean;
  storageMode: StorageMode;
  apiReachable: boolean;
  refreshProducts: () => Promise<void>;
  loginAdmin: (identifier: string, password: string) => Promise<AuthLoginResult>;
  checkAdminSession: (token: string) => Promise<AuthSessionResult>;
  updateAdminCredentials: (
    opts: { currentPassword: string; newIdentifier: string; newPassword?: string },
    adminToken: string
  ) => Promise<AuthLoginResult>;
  logoutAdmin: (adminToken: string) => Promise<void>;
  saveProduct: (product: StoreProduct, adminToken: string) => Promise<ActionResult>;
  setStockStatus: (
    id: string,
    stockStatus: StockStatus,
    adminToken: string
  ) => Promise<ActionResult>;
  deleteProduct: (id: string, adminToken: string) => Promise<ActionResult>;
  resetToDefaults: (adminToken: string) => Promise<ActionResult>;
  saveBuilderPart: (
    category: BuilderCategoryKey,
    part: BuilderOption,
    adminToken: string
  ) => Promise<ActionResult>;
  toggleBuilderPartStock: (
    category: BuilderCategoryKey,
    id: string,
    inStock: boolean,
    adminToken: string
  ) => Promise<ActionResult>;
  deleteBuilderPart: (
    category: BuilderCategoryKey,
    id: string,
    adminToken: string
  ) => Promise<ActionResult>;
  resetBuilderDefaults: (adminToken: string) => Promise<ActionResult>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function cloneDefaultBuilder(): BuilderCatalog {
  return {
    cpu: BUILDER_CATALOG.cpu.map((x) => ({ ...x, inStock: x.inStock ?? true })),
    gpu: BUILDER_CATALOG.gpu.map((x) => ({ ...x, inStock: x.inStock ?? true })),
    motherboard: BUILDER_CATALOG.motherboard.map((x) => ({ ...x, inStock: x.inStock ?? true })),
    ram: BUILDER_CATALOG.ram.map((x) => ({ ...x, inStock: x.inStock ?? true })),
    storage: BUILDER_CATALOG.storage.map((x) => ({ ...x, inStock: x.inStock ?? true })),
    cooling: BUILDER_CATALOG.cooling.map((x) => ({ ...x, inStock: x.inStock ?? true })),
  };
}

function loadLocalProducts(): StoreProduct[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORE_KEY);
    if (raw === null) return STORE_PRODUCTS;
    const parsed = JSON.parse(raw) as StoreProduct[];
    return Array.isArray(parsed) ? parsed : STORE_PRODUCTS;
  } catch {
    return STORE_PRODUCTS;
  }
}

function saveLocalProducts(list: StoreProduct[]) {
  try {
    localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota
  }
}

function loadLocalBuilder(): BuilderCatalog {
  try {
    const raw = localStorage.getItem(LOCAL_BUILDER_KEY);
    if (!raw) return cloneDefaultBuilder();
    const parsed = JSON.parse(raw) as BuilderCatalog;
    if (parsed && Array.isArray(parsed.cpu) && Array.isArray(parsed.gpu)) {
      return parsed;
    }
    return cloneDefaultBuilder();
  } catch {
    return cloneDefaultBuilder();
  }
}

function saveLocalBuilder(catalog: BuilderCatalog) {
  try {
    localStorage.setItem(LOCAL_BUILDER_KEY, JSON.stringify(catalog));
  } catch {
    // ignore storage quota
  }
}

function loadInitialProducts(): StoreProduct[] {
  // In local dev preview, seed immediately from localStorage / defaults.
  // In production, prefer cached cloud inventory (or empty until /api/products resolves)
  // so visitors never see a flash of demo products before real Redis stock loads.
  if (IS_DEV) return loadLocalProducts();
  try {
    const cached = localStorage.getItem(CLOUD_CACHE_STORE_KEY);
    if (cached !== null) {
      const parsed = JSON.parse(cached) as StoreProduct[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

function saveCloudProductsCache(list: StoreProduct[]) {
  try {
    localStorage.setItem(CLOUD_CACHE_STORE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota (e.g. large base64 images)
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<StoreProduct[]>(() => loadInitialProducts());
  const [builderCatalog, setBuilderCatalog] = useState<BuilderCatalog>(() => loadLocalBuilder());
  const [loading, setLoading] = useState<boolean>(true);
  const [storageMode, setStorageMode] = useState<StorageMode>('local');
  const [apiReachable, setApiReachable] = useState<boolean>(false);

  const productsRef = useRef<StoreProduct[]>(products);
  productsRef.current = products;
  const builderRef = useRef<BuilderCatalog>(builderCatalog);
  builderRef.current = builderCatalog;
  const pendingStorePatchesRef = useRef(0);
  const pendingBuilderPatchesRef = useRef(0);

  const refreshProducts = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, builderRes] = await Promise.all([
        fetch('/api/products', { cache: 'no-store' }),
        fetch('/api/builder', { cache: 'no-store' }),
      ]);

      const prodCt = prodRes.headers.get('content-type') || '';
      if (!prodRes.ok || !prodCt.includes('application/json')) {
        setApiReachable(false);
        setStorageMode('local');
        setProducts(loadLocalProducts());
        setBuilderCatalog(loadLocalBuilder());
        return;
      }

      const prodData = (await prodRes.json()) as {
        ok?: boolean;
        mode?: StorageMode;
        products?: StoreProduct[] | null;
      };

      setApiReachable(true);
      if (prodData.mode === 'cloud' && Array.isArray(prodData.products)) {
        setStorageMode('cloud');
        setProducts(prodData.products);
        saveCloudProductsCache(prodData.products);
      } else {
        setStorageMode('local');
        setProducts(loadLocalProducts());
      }

      const builderCt = builderRes.headers.get('content-type') || '';
      if (builderRes.ok && builderCt.includes('application/json')) {
        const bData = (await builderRes.json()) as {
          ok?: boolean;
          mode?: StorageMode;
          catalog?: BuilderCatalog | null;
        };
        if (bData.mode === 'cloud' && bData.catalog) {
          setBuilderCatalog(bData.catalog);
        } else {
          setBuilderCatalog(loadLocalBuilder());
        }
      }
    } catch {
      setApiReachable(false);
      setStorageMode('local');
      setProducts(loadLocalProducts());
      setBuilderCatalog(loadLocalBuilder());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshProducts();
  }, [refreshProducts]);

  useEffect(() => {
    if (storageMode === 'cloud' && !loading) {
      saveCloudProductsCache(products);
    }
  }, [storageMode, loading, products]);

  const loginAdmin = useCallback(
    async (identifier: string, password: string): Promise<AuthLoginResult> => {
      const cleanId = identifier.trim();
      const cleanPwd = password.trim();
      if (!cleanId || !cleanPwd) {
        return { ok: false, error: 'Lütfen yönetici Gmail / ID ve şifrenizi girin.' };
      }

      try {
        const res = await fetch('/api/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'login', identifier: cleanId, password: cleanPwd }),
        });
        const data = await parseJsonSafe<{
          ok?: boolean;
          mode?: StorageMode;
          token?: string;
          identifier?: string;
          updatedAt?: string | null;
          customized?: boolean;
          error?: string;
        }>(res);

        if (data) {
          setApiReachable(true);
          if (data.mode === 'cloud') setStorageMode('cloud');
          if (!res.ok || !data.ok) {
            return getHttpError(res, 'E-posta / ID veya şifre hatalı.', data.error);
          }
          return {
            ok: true,
            token: data.token || 'local-session',
            account: {
              identifier: data.identifier || cleanId,
              updatedAt: data.updatedAt ?? null,
              customized: Boolean(data.customized),
            },
          };
        }
      } catch {
        // fall through to local preview auth
      }

      if (!IS_DEV) {
        return { ok: false, error: 'Sunucuya bağlanılamadı. Lütfen daha sonra tekrar deneyin.' };
      }
      const local = loadLocalAuth();
      if (
        local.password &&
        cleanId.toLowerCase() === local.identifier.trim().toLowerCase() &&
        cleanPwd === local.password
      ) {
        return {
          ok: true,
          token: 'local-session',
          account: {
            identifier: local.identifier,
            updatedAt: local.updatedAt,
            customized: local.customized,
          },
        };
      }
      return { ok: false, unauthorized: true, error: 'E-posta / ID veya şifre hatalı.' };
    },
    []
  );

  const checkAdminSession = useCallback(async (token: string): Promise<AuthSessionResult> => {
    const clean = token.trim();
    if (!clean) return { ok: true, authenticated: false };

    try {
      const res = await fetch('/api/auth', {
        method: 'GET',
        cache: 'no-store',
        headers: { 'x-admin-token': clean },
      });
      const data = await parseJsonSafe<{
        ok?: boolean;
        mode?: StorageMode;
        authenticated?: boolean;
        identifier?: string;
        updatedAt?: string | null;
        customized?: boolean;
      }>(res);

      if (data) {
        setApiReachable(true);
        if (data.mode === 'cloud') {
          setStorageMode('cloud');
          if (data.authenticated && data.identifier) {
            return {
              ok: true,
              authenticated: true,
              account: {
                identifier: data.identifier,
                updatedAt: data.updatedAt ?? null,
                customized: Boolean(data.customized),
              },
            };
          }
          return { ok: true, authenticated: false };
        }
      }
    } catch {
      // fall through to local preview check
    }

    if (IS_DEV && clean === 'local-session') {
      const local = loadLocalAuth();
      return {
        ok: true,
        authenticated: true,
        account: {
          identifier: local.identifier,
          updatedAt: local.updatedAt,
          customized: local.customized,
        },
      };
    }

    return { ok: true, authenticated: false };
  }, []);

  const updateAdminCredentials = useCallback(
    async (
      opts: { currentPassword: string; newIdentifier: string; newPassword?: string },
      adminToken: string
    ): Promise<AuthLoginResult> => {
      const cleanId = opts.newIdentifier.trim();
      const cleanCur = opts.currentPassword.trim();
      const cleanNew = (opts.newPassword || '').trim();

      if (!cleanCur) {
        return { ok: false, error: 'Güvenlik için mevcut şifrenizi girin.' };
      }
      if (cleanId.length < 3 || /\s/.test(cleanId)) {
        return {
          ok: false,
          error: 'Yeni Gmail veya ID boşluk içermemeli ve en az 3 karakter olmalıdır.',
        };
      }
      if (cleanNew && cleanNew.length < 6) {
        return { ok: false, error: 'Yeni şifre en az 6 karakter olmalıdır.' };
      }

      if (storageMode === 'cloud') {
        try {
          const res = await fetch('/api/auth', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-admin-token': adminToken,
            },
            body: JSON.stringify({
              action: 'update',
              currentPassword: cleanCur,
              newIdentifier: cleanId,
              ...(cleanNew ? { newPassword: cleanNew } : {}),
            }),
          });
          const data = await parseJsonSafe<{
            ok?: boolean;
            token?: string;
            identifier?: string;
            updatedAt?: string | null;
            customized?: boolean;
            error?: string;
          }>(res);

          if (!res.ok || !data?.ok) {
            return getHttpError(res, 'Giriş bilgileri güncellenemedi.', data?.error);
          }

          return {
            ok: true,
            token: data.token || adminToken,
            account: {
              identifier: data.identifier || cleanId,
              updatedAt: data.updatedAt ?? new Date().toISOString(),
              customized: true,
            },
          };
        } catch {
          return { ok: false, error: 'Sunucuya bağlanılamadı.' };
        }
      }

      // Local preview fallback
      const local = loadLocalAuth();
      if (cleanCur !== local.password) {
        return { ok: false, error: 'Mevcut şifreniz hatalı.' };
      }
      const next: LocalAuthRecord = {
        identifier: cleanId,
        password: cleanNew || local.password,
        updatedAt: new Date().toISOString(),
        customized: true,
      };
      saveLocalAuth(next);
      return {
        ok: true,
        token: 'local-session',
        account: {
          identifier: next.identifier,
          updatedAt: next.updatedAt,
          customized: true,
        },
      };
    },
    [storageMode]
  );

  const logoutAdmin = useCallback(
    async (adminToken: string): Promise<void> => {
      if (storageMode !== 'cloud' || !adminToken) return;
      try {
        await fetch('/api/auth', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-token': adminToken,
          },
          body: JSON.stringify({ action: 'logout' }),
        });
      } catch {
        // ignore network errors on logout
      }
    },
    [storageMode]
  );

  // ---------------- STORE PRODUCTS ACTIONS ----------------
  const saveProduct = useCallback(
    async (product: StoreProduct, adminToken: string): Promise<ActionResult> => {
      if (storageMode === 'cloud') {
        try {
          const res = await fetch('/api/products', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-admin-token': adminToken,
            },
            body: JSON.stringify({ product }),
          });
          const data = await parseJsonSafe<{
            ok?: boolean;
            products?: StoreProduct[];
            error?: string;
          }>(res);
          if (!res.ok || !data?.ok) {
            return getHttpError(res, 'Ürün kaydedilemedi.', data?.error);
          }
          if (Array.isArray(data.products)) setProducts(data.products);
          return { ok: true };
        } catch {
          return { ok: false, error: 'Sunucuya bağlanılamadı.' };
        }
      }

      setProducts((prev) => {
        const exists = prev.some((p) => p.id === product.id);
        const next = exists
          ? prev.map((p) => (p.id === product.id ? product : p))
          : [product, ...prev];
        saveLocalProducts(next);
        return next;
      });
      return { ok: true };
    },
    [storageMode]
  );

  const setStockStatus = useCallback(
    async (
      id: string,
      stockStatus: StockStatus,
      adminToken: string
    ): Promise<ActionResult> => {
      const prevStatus = productsRef.current.find((p) => p.id === id)?.stockStatus;

      setProducts((prev) => {
        const next = prev.map((p) => (p.id === id ? { ...p, stockStatus } : p));
        if (storageMode !== 'cloud') saveLocalProducts(next);
        return next;
      });

      if (storageMode === 'cloud') {
        pendingStorePatchesRef.current += 1;
        try {
          const res = await fetch('/api/products', {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'x-admin-token': adminToken,
            },
            body: JSON.stringify({ id, stockStatus }),
          });
          const data = await parseJsonSafe<{
            ok?: boolean;
            products?: StoreProduct[];
            error?: string;
          }>(res);
          if (!res.ok || !data?.ok) {
            if (prevStatus !== undefined) {
              setProducts((prev) =>
                prev.map((p) => (p.id === id ? { ...p, stockStatus: prevStatus } : p))
              );
            }
            return getHttpError(res, 'Stok durumu güncellenemedi.', data?.error);
          }
          if (pendingStorePatchesRef.current <= 1 && Array.isArray(data.products)) {
            setProducts(data.products);
          }
          return { ok: true };
        } catch {
          if (prevStatus !== undefined) {
            setProducts((prev) =>
              prev.map((p) => (p.id === id ? { ...p, stockStatus: prevStatus } : p))
            );
          }
          return { ok: false, error: 'Sunucuya bağlanılamadı.' };
        } finally {
          pendingStorePatchesRef.current = Math.max(0, pendingStorePatchesRef.current - 1);
        }
      }

      return { ok: true };
    },
    [storageMode]
  );

  const deleteProduct = useCallback(
    async (id: string, adminToken: string): Promise<ActionResult> => {
      if (storageMode === 'cloud') {
        try {
          const res = await fetch(`/api/products?id=${encodeURIComponent(id)}`, {
            method: 'DELETE',
            headers: { 'x-admin-token': adminToken },
          });
          const data = await parseJsonSafe<{
            ok?: boolean;
            products?: StoreProduct[];
            error?: string;
          }>(res);
          if (!res.ok || !data?.ok) {
            return getHttpError(res, 'Ürün silinemedi.', data?.error);
          }
          if (Array.isArray(data.products)) setProducts(data.products);
          return { ok: true };
        } catch {
          return { ok: false, error: 'Sunucuya bağlanılamadı.' };
        }
      }

      setProducts((prev) => {
        const next = prev.filter((p) => p.id !== id);
        saveLocalProducts(next);
        return next;
      });
      return { ok: true };
    },
    [storageMode]
  );

  const resetToDefaults = useCallback(
    async (adminToken: string): Promise<ActionResult> => {
      if (storageMode === 'cloud') {
        try {
          const res = await fetch('/api/products', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-admin-token': adminToken,
            },
            body: JSON.stringify({ action: 'reset' }),
          });
          const data = await parseJsonSafe<{
            ok?: boolean;
            products?: StoreProduct[];
            error?: string;
          }>(res);
          if (!res.ok || !data?.ok) {
            return getHttpError(res, 'Varsayılan ürünler yüklenemedi.', data?.error);
          }
          if (Array.isArray(data.products)) setProducts(data.products);
          return { ok: true };
        } catch {
          return { ok: false, error: 'Sunucuya bağlanılamadı.' };
        }
      }

      saveLocalProducts(STORE_PRODUCTS);
      setProducts(STORE_PRODUCTS);
      return { ok: true };
    },
    [storageMode]
  );

  // ---------------- PC BUILDER CATALOG ACTIONS ----------------
  const saveBuilderPart = useCallback(
    async (
      category: BuilderCategoryKey,
      part: BuilderOption,
      adminToken: string
    ): Promise<ActionResult> => {
      if (storageMode === 'cloud') {
        try {
          const res = await fetch('/api/builder', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-admin-token': adminToken,
            },
            body: JSON.stringify({ category, part }),
          });
          const data = await parseJsonSafe<{
            ok?: boolean;
            catalog?: BuilderCatalog;
            error?: string;
          }>(res);
          if (!res.ok || !data?.ok) {
            return getHttpError(res, 'Parça kaydedilemedi.', data?.error);
          }
          if (data.catalog) setBuilderCatalog(data.catalog);
          return { ok: true };
        } catch {
          return { ok: false, error: 'Sunucuya bağlanılamadı.' };
        }
      }

      setBuilderCatalog((prev) => {
        const list = prev[category] ?? [];
        const exists = list.some((x) => x.id === part.id);
        const nextList = exists
          ? list.map((x) => (x.id === part.id ? part : x))
          : [...list, part];
        const next = { ...prev, [category]: nextList };
        saveLocalBuilder(next);
        return next;
      });
      return { ok: true };
    },
    [storageMode]
  );

  const toggleBuilderPartStock = useCallback(
    async (
      category: BuilderCategoryKey,
      id: string,
      inStock: boolean,
      adminToken: string
    ): Promise<ActionResult> => {
      const prevInStock = builderRef.current[category]?.find((x) => x.id === id)?.inStock;

      setBuilderCatalog((prev) => {
        const next = {
          ...prev,
          [category]: (prev[category] ?? []).map((item) =>
            item.id === id ? { ...item, inStock } : item
          ),
        };
        if (storageMode !== 'cloud') saveLocalBuilder(next);
        return next;
      });

      if (storageMode === 'cloud') {
        pendingBuilderPatchesRef.current += 1;
        try {
          const res = await fetch('/api/builder', {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'x-admin-token': adminToken,
            },
            body: JSON.stringify({ category, id, inStock }),
          });
          const data = await parseJsonSafe<{
            ok?: boolean;
            catalog?: BuilderCatalog;
            error?: string;
          }>(res);
          if (!res.ok || !data?.ok) {
            setBuilderCatalog((prev) => ({
              ...prev,
              [category]: (prev[category] ?? []).map((item) =>
                item.id === id ? { ...item, inStock: prevInStock ?? true } : item
              ),
            }));
            return getHttpError(res, 'Parça stoğu güncellenemedi.', data?.error);
          }
          if (pendingBuilderPatchesRef.current <= 1 && data.catalog) {
            setBuilderCatalog(data.catalog);
          }
          return { ok: true };
        } catch {
          setBuilderCatalog((prev) => ({
            ...prev,
            [category]: (prev[category] ?? []).map((item) =>
              item.id === id ? { ...item, inStock: prevInStock ?? true } : item
            ),
          }));
          return { ok: false, error: 'Sunucuya bağlanılamadı.' };
        } finally {
          pendingBuilderPatchesRef.current = Math.max(0, pendingBuilderPatchesRef.current - 1);
        }
      }

      return { ok: true };
    },
    [storageMode]
  );

  const deleteBuilderPart = useCallback(
    async (
      category: BuilderCategoryKey,
      id: string,
      adminToken: string
    ): Promise<ActionResult> => {
      if (storageMode === 'cloud') {
        try {
          const res = await fetch(
            `/api/builder?category=${encodeURIComponent(category)}&id=${encodeURIComponent(id)}`,
            {
              method: 'DELETE',
              headers: { 'x-admin-token': adminToken },
            }
          );
          const data = await parseJsonSafe<{
            ok?: boolean;
            catalog?: BuilderCatalog;
            error?: string;
          }>(res);
          if (!res.ok || !data?.ok) {
            return getHttpError(res, 'Parça silinemedi.', data?.error);
          }
          if (data.catalog) setBuilderCatalog(data.catalog);
          return { ok: true };
        } catch {
          return { ok: false, error: 'Sunucuya bağlanılamadı.' };
        }
      }

      setBuilderCatalog((prev) => {
        const next = {
          ...prev,
          [category]: (prev[category] ?? []).filter((item) => item.id !== id),
        };
        saveLocalBuilder(next);
        return next;
      });
      return { ok: true };
    },
    [storageMode]
  );

  const resetBuilderDefaults = useCallback(
    async (adminToken: string): Promise<ActionResult> => {
      if (storageMode === 'cloud') {
        try {
          const res = await fetch('/api/builder', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-admin-token': adminToken,
            },
            body: JSON.stringify({ action: 'reset' }),
          });
          const data = await parseJsonSafe<{
            ok?: boolean;
            catalog?: BuilderCatalog;
            error?: string;
          }>(res);
          if (!res.ok || !data?.ok) {
            return getHttpError(res, 'Varsayılan parçalar yüklenemedi.', data?.error);
          }
          if (data.catalog) setBuilderCatalog(data.catalog);
          return { ok: true };
        } catch {
          return { ok: false, error: 'Sunucuya bağlanılamadı.' };
        }
      }

      const defaults = cloneDefaultBuilder();
      saveLocalBuilder(defaults);
      setBuilderCatalog(defaults);
      return { ok: true };
    },
    [storageMode]
  );

  return (
    <StoreContext.Provider
      value={{
        products,
        builderCatalog,
        loading,
        storageMode,
        apiReachable,
        refreshProducts,
        loginAdmin,
        checkAdminSession,
        updateAdminCredentials,
        logoutAdmin,
        saveProduct,
        setStockStatus,
        deleteProduct,
        resetToDefaults,
        saveBuilderPart,
        toggleBuilderPartStock,
        deleteBuilderPart,
        resetBuilderDefaults,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
