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
const LOCAL_BUILDER_KEY = 'tugonx_builder_catalog_v1';
const LOCAL_FALLBACK_PASSWORD = 'tugonx2026';

export type StorageMode = 'cloud' | 'local';

interface ActionResult {
  ok: boolean;
  error?: string;
  unauthorized?: boolean;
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
  verifyAdminPassword: (password: string) => Promise<ActionResult>;
  saveProduct: (product: StoreProduct, adminPassword: string) => Promise<ActionResult>;
  setStockStatus: (
    id: string,
    stockStatus: StockStatus,
    adminPassword: string
  ) => Promise<ActionResult>;
  deleteProduct: (id: string, adminPassword: string) => Promise<ActionResult>;
  resetToDefaults: (adminPassword: string) => Promise<ActionResult>;
  saveBuilderPart: (
    category: BuilderCategoryKey,
    part: BuilderOption,
    adminPassword: string
  ) => Promise<ActionResult>;
  toggleBuilderPartStock: (
    category: BuilderCategoryKey,
    id: string,
    inStock: boolean,
    adminPassword: string
  ) => Promise<ActionResult>;
  deleteBuilderPart: (
    category: BuilderCategoryKey,
    id: string,
    adminPassword: string
  ) => Promise<ActionResult>;
  resetBuilderDefaults: (adminPassword: string) => Promise<ActionResult>;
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

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<StoreProduct[]>(() => loadLocalProducts());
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

  const verifyAdminPassword = useCallback(async (password: string): Promise<ActionResult> => {
    const clean = password.trim();
    if (!clean) return { ok: false, error: 'Lütfen yönetici şifresini girin.' };

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': clean,
        },
        body: JSON.stringify({ action: 'verify' }),
      });
      const data = await parseJsonSafe<{ ok?: boolean; mode?: StorageMode; error?: string }>(res);
      if (data) {
        setApiReachable(true);
        if (data.mode === 'cloud') setStorageMode('cloud');
        if (!res.ok || !data.ok) {
          return getHttpError(res, 'Yönetici şifresi hatalı.', data.error);
        }
        return { ok: true };
      }
      if (res.status === 401) {
        return { ok: false, unauthorized: true, error: 'Yönetici şifresi hatalı.' };
      }
    } catch {
      // fall through to local verify when running offline/local preview
    }

    if (clean === LOCAL_FALLBACK_PASSWORD) {
      return { ok: true };
    }
    return { ok: false, unauthorized: true, error: 'Yönetici şifresi hatalı.' };
  }, []);

  // ---------------- STORE PRODUCTS ACTIONS ----------------
  const saveProduct = useCallback(
    async (product: StoreProduct, adminPassword: string): Promise<ActionResult> => {
      if (storageMode === 'cloud') {
        try {
          const res = await fetch('/api/products', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-admin-password': adminPassword,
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
      adminPassword: string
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
              'x-admin-password': adminPassword,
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
    async (id: string, adminPassword: string): Promise<ActionResult> => {
      if (storageMode === 'cloud') {
        try {
          const res = await fetch(`/api/products?id=${encodeURIComponent(id)}`, {
            method: 'DELETE',
            headers: { 'x-admin-password': adminPassword },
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
    async (adminPassword: string): Promise<ActionResult> => {
      if (storageMode === 'cloud') {
        try {
          const res = await fetch('/api/products', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-admin-password': adminPassword,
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
      adminPassword: string
    ): Promise<ActionResult> => {
      if (storageMode === 'cloud') {
        try {
          const res = await fetch('/api/builder', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-admin-password': adminPassword,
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
      adminPassword: string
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
              'x-admin-password': adminPassword,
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
      adminPassword: string
    ): Promise<ActionResult> => {
      if (storageMode === 'cloud') {
        try {
          const res = await fetch(
            `/api/builder?category=${encodeURIComponent(category)}&id=${encodeURIComponent(id)}`,
            {
              method: 'DELETE',
              headers: { 'x-admin-password': adminPassword },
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
    async (adminPassword: string): Promise<ActionResult> => {
      if (storageMode === 'cloud') {
        try {
          const res = await fetch('/api/builder', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-admin-password': adminPassword,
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
        verifyAdminPassword,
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
