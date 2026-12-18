import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { STORE_PRODUCTS, StockStatus, StoreProduct } from '../data/siteData';

const LOCAL_STORE_KEY = 'tugonx_store_products_v1';
const LOCAL_FALLBACK_PASSWORD = 'tugonx2026';

export type StorageMode = 'cloud' | 'local';

interface ActionResult {
  ok: boolean;
  error?: string;
}

interface StoreContextValue {
  products: StoreProduct[];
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
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadLocalProducts(): StoreProduct[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORE_KEY);
    if (!raw) return STORE_PRODUCTS;
    const parsed = JSON.parse(raw) as StoreProduct[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : STORE_PRODUCTS;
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

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<StoreProduct[]>(() => loadLocalProducts());
  const [loading, setLoading] = useState<boolean>(true);
  const [storageMode, setStorageMode] = useState<StorageMode>('local');
  const [apiReachable, setApiReachable] = useState<boolean>(false);

  const refreshProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/products', { cache: 'no-store' });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        setApiReachable(false);
        setStorageMode('local');
        setProducts(loadLocalProducts());
        return;
      }

      const data = (await res.json()) as {
        ok?: boolean;
        mode?: StorageMode;
        products?: StoreProduct[] | null;
      };

      setApiReachable(true);
      if (data.mode === 'cloud' && Array.isArray(data.products)) {
        setStorageMode('cloud');
        setProducts(data.products);
      } else {
        setStorageMode('local');
        setProducts(loadLocalProducts());
      }
    } catch {
      setApiReachable(false);
      setStorageMode('local');
      setProducts(loadLocalProducts());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshProducts();
  }, [refreshProducts]);

  const verifyAdminPassword = useCallback(
    async (password: string): Promise<ActionResult> => {
      const clean = password.trim();
      if (!clean) return { ok: false, error: 'Lütfen yönetici şifresini girin.' };

      if (apiReachable) {
        try {
          const res = await fetch('/api/products', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-admin-password': clean,
            },
            body: JSON.stringify({ action: 'verify' }),
          });
          const data = (await res.json()) as { ok?: boolean; error?: string };
          if (!res.ok || !data.ok) {
            return { ok: false, error: data.error || 'Yönetici şifresi hatalı.' };
          }
          return { ok: true };
        } catch {
          // fall through to local verify if offline
        }
      }

      if (clean === LOCAL_FALLBACK_PASSWORD) {
        return { ok: true };
      }
      return { ok: false, error: 'Şifre hatalı. Varsayılan şifre: tugonx2026' };
    },
    [apiReachable]
  );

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
          const data = (await res.json()) as {
            ok?: boolean;
            products?: StoreProduct[];
            error?: string;
          };
          if (!res.ok || !data.ok) {
            return { ok: false, error: data.error || 'Ürün kaydedilemedi.' };
          }
          if (Array.isArray(data.products)) setProducts(data.products);
          return { ok: true };
        } catch {
          return { ok: false, error: 'Sunucuya bağlanılamadı.' };
        }
      }

      // Local fallback mode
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
      if (storageMode === 'cloud') {
        try {
          const res = await fetch('/api/products', {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'x-admin-password': adminPassword,
            },
            body: JSON.stringify({ id, stockStatus }),
          });
          const data = (await res.json()) as {
            ok?: boolean;
            products?: StoreProduct[];
            error?: string;
          };
          if (!res.ok || !data.ok) {
            return { ok: false, error: data.error || 'Stok durumu güncellenemedi.' };
          }
          if (Array.isArray(data.products)) setProducts(data.products);
          return { ok: true };
        } catch {
          return { ok: false, error: 'Sunucuya bağlanılamadı.' };
        }
      }

      setProducts((prev) => {
        const next = prev.map((p) => (p.id === id ? { ...p, stockStatus } : p));
        saveLocalProducts(next);
        return next;
      });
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
            headers: {
              'x-admin-password': adminPassword,
            },
          });
          const data = (await res.json()) as {
            ok?: boolean;
            products?: StoreProduct[];
            error?: string;
          };
          if (!res.ok || !data.ok) {
            return { ok: false, error: data.error || 'Ürün silinemedi.' };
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
          const data = (await res.json()) as {
            ok?: boolean;
            products?: StoreProduct[];
            error?: string;
          };
          if (!res.ok || !data.ok) {
            return { ok: false, error: data.error || 'Varsayılan ürünler yüklenemedi.' };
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

  return (
    <StoreContext.Provider
      value={{
        products,
        loading,
        storageMode,
        apiReachable,
        refreshProducts,
        verifyAdminPassword,
        saveProduct,
        setStockStatus,
        deleteProduct,
        resetToDefaults,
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
