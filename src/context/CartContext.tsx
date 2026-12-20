import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { buildWhatsAppUrl, formatTRY } from '../data/siteData';

export interface CartItem {
  id: string;
  code: string;
  name: string;
  badge: string;
  specSummary: string;
  price: number;
  image: string;
  quantity: number;
}

interface ToastState {
  visible: boolean;
  itemName: string;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  totalPrice: number;
  isDrawerOpen: boolean;
  toast: ToastState;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, delta: number) => void;
  clearCart: () => void;
  buildOrderMessage: (opts: {
    customerName: string;
    deliveryMethod: string;
    note: string;
  }) => string;
  checkoutViaWhatsApp: (opts: {
    customerName: string;
    deliveryMethod: string;
    note: string;
  }) => void;
}

const STORAGE_KEY = 'tugonx_cart_v1';

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (x): x is CartItem =>
          Boolean(x) &&
          typeof x === 'object' &&
          typeof (x as CartItem).id === 'string' &&
          typeof (x as CartItem).name === 'string' &&
          typeof (x as CartItem).price === 'number' &&
          Number.isFinite((x as CartItem).price) &&
          typeof (x as CartItem).quantity === 'number' &&
          (x as CartItem).quantity > 0
      );
    } catch {
      return [];
    }
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [toast, setToast] = useState<ToastState>({ visible: false, itemName: '' });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    if (!toast.visible) return;
    const t = window.setTimeout(() => setToast({ visible: false, itemName: '' }), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const totalCount = useMemo(
    () => items.reduce((acc, item) => acc + item.quantity, 0),
    [items]
  );

  const totalPrice = useMemo(
    () => items.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [items]
  );

  const addItem = (incoming: Omit<CartItem, 'quantity'>) => {
    setItems((prev) => {
      const existing = prev.find((x) => x.id === incoming.id);
      if (existing) {
        return prev.map((x) =>
          x.id === incoming.id ? { ...x, quantity: x.quantity + 1 } : x
        );
      }
      return [...prev, { ...incoming, quantity: 1 }];
    });
    setToast({ visible: true, itemName: incoming.name });
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((x) => x.id !== id));
  };

  const updateQty = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((x) => (x.id === id ? { ...x, quantity: x.quantity + delta } : x))
        .filter((x) => x.quantity > 0)
    );
  };

  const clearCart = () => setItems([]);

  const buildOrderMessage = ({
    customerName,
    deliveryMethod,
    note,
  }: {
    customerName: string;
    deliveryMethod: string;
    note: string;
  }) => {
    const lines: string[] = [
      'Merhaba TUGON-X BİLGİSAYAR! Web sitenizdeki sepetimden sipariş / stok teyidi göndermek istiyorum:',
      '',
      '━━━ SEPET DETAYI ━━━',
    ];

    items.forEach((item, idx) => {
      lines.push(
        `${idx + 1}) [${item.code}] ${item.name} (${item.badge}) x${item.quantity} — ${formatTRY(
          item.price * item.quantity
        )}`
      );
      if (item.specSummary) {
        lines.push(`   • ${item.specSummary}`);
      }
    });

    lines.push('━━━━━━━━━━━━━━━━━━━');
    lines.push(`Tahmini Sepet Toplamı: ${formatTRY(totalPrice)}`);
    lines.push(`Teslimat / İşlem Tercihi: ${deliveryMethod}`);
    if (customerName.trim()) {
      lines.push(`Ad Soyad: ${customerName.trim()}`);
    }
    if (note.trim()) {
      lines.push(`Müşteri Notu: ${note.trim()}`);
    }
    lines.push('');
    lines.push('Stok durumu ve güncel net fiyat hakkında bilgi alabilir miyim?');

    return lines.join('\n');
  };

  const checkoutViaWhatsApp = (opts: {
    customerName: string;
    deliveryMethod: string;
    note: string;
  }) => {
    if (items.length === 0) return;
    const message = buildOrderMessage(opts);
    const url = buildWhatsAppUrl(message);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        totalPrice,
        isDrawerOpen,
        toast,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addItem,
        removeItem,
        updateQty,
        clearCart,
        buildOrderMessage,
        checkoutViaWhatsApp,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
