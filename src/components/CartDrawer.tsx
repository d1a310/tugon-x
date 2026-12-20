import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { BRAND, formatTRY } from '../data/siteData';

const DELIVERY_OPTIONS = [
  'Kayseri Elden Teslim & Yerinde Test',
  'Türkiye Geneli Korumalı Kargo',
  'Takas / Eski PC ile Değişim',
];

export const CartDrawer: React.FC = () => {
  const {
    items,
    totalCount,
    totalPrice,
    isDrawerOpen,
    toast,
    openDrawer,
    closeDrawer,
    updateQty,
    removeItem,
    clearCart,
    buildOrderMessage,
    checkoutViaWhatsApp,
  } = useCart();

  const { products } = useStore();
  const [customerName, setCustomerName] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState(DELIVERY_OPTIONS[0]);
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  const soldOutIds = useMemo(
    () => new Set(products.filter((p) => p.stockStatus === 'TÜKENDİ').map((p) => p.id)),
    [products]
  );

  // Lock background scroll & support ESC close while Cart Drawer is open
  useEffect(() => {
    if (!isDrawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isDrawerOpen, closeDrawer]);

  const handleCopySummary = async () => {
    if (items.length === 0) return;
    const text = buildOrderMessage({ customerName, deliveryMethod, note });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <>
      {/* Quick-Add Precision Notification */}
      <AnimatePresence>
        {toast.visible && !isDrawerOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, x: 16 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed inset-x-4 bottom-20 z-[65] flex items-center gap-3 border border-[var(--accent)]/60 bg-[#09090C]/95 px-4 py-3 shadow-[0_24px_60px_rgba(0,0,0,0.85)] sm:inset-x-auto sm:right-6 sm:bottom-24 sm:max-w-sm"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[rgba(var(--accent-rgb),0.15)] text-[var(--accent)]">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-[var(--font-mono)] text-[9px] tracking-[0.22em] text-[var(--diag)]">
                MANIFESTE EKLENDİ
              </p>
              <p className="truncate text-sm font-semibold text-[#F4F2EC]">{toast.itemName}</p>
            </div>
            <button
              type="button"
              onClick={openDrawer}
              className="shrink-0 bg-[var(--accent)] px-3 py-1.5 font-[var(--font-poster)] text-xs font-bold tracking-[0.14em] text-[#050506] transition hover:bg-[#F4F2EC]"
            >
              SEPET ({totalCount})
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Architectural Slide-Over Cart Manifest */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div className="fixed inset-0 z-[90] flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeDrawer}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 340 }}
              className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/12 bg-[#08080B] shadow-2xl"
              aria-label="Alışveriş Sepeti"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 items-center justify-center border border-[var(--accent)]/50 bg-[rgba(var(--accent-rgb),0.12)] text-[var(--accent)]">
                    <ShoppingBag className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-[var(--font-display)] text-lg font-bold text-[#F4F2EC]">
                      SİPARİŞ MANİFESTİ
                    </h2>
                    <p className="font-[var(--font-mono)] text-[10px] tracking-[0.16em] text-[#F4F2EC]/50">
                      {totalCount > 0
                        ? `${totalCount} KALEM • WHATSAPP DİREKT ONAY`
                        : 'SEPETİNİZ ŞU AN BOŞ'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeDrawer}
                  className="border border-white/15 p-2 text-[#F4F2EC]/65 transition hover:border-[var(--accent)] hover:text-white"
                  aria-label="Sepeti Kapat"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Cart Content */}
              <div className="flex-1 overflow-y-auto px-6 py-5">
                {items.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center border border-white/12 bg-white/[0.02] text-[#F4F2EC]/40">
                      <ShoppingBag className="h-7 w-7" />
                    </div>
                    <h3 className="font-[var(--font-display)] text-lg font-bold text-[#F4F2EC]">
                      Henüz Donanım Seçilmedi
                    </h3>
                    <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#F4F2EC]/55">
                      Hazır sistemleri, 12-nokta testli ekran kartlarını veya kendi topladığınız PC
                      konfigürasyonunu sepete ekleyip tek tıkla WhatsApp’tan sipariş geçebilirsiniz.
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                      <Link
                        to="/magaza"
                        onClick={closeDrawer}
                        className="bg-[var(--accent)] px-5 py-2.5 font-[var(--font-poster)] text-sm font-bold tracking-[0.14em] text-[#050506] transition hover:bg-[#F4F2EC]"
                      >
                        MAĞAZAYA GİT
                      </Link>
                      <Link
                        to="/toplama-pc"
                        onClick={closeDrawer}
                        className="border border-white/15 bg-white/[0.03] px-5 py-2.5 font-[var(--font-poster)] text-sm font-bold tracking-[0.14em] text-[#F4F2EC] transition hover:border-[var(--accent)]"
                      >
                        SİSTEM TOPLA
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between font-[var(--font-mono)] text-[10px] tracking-[0.18em]">
                      <span className="text-[#F4F2EC]/45">SEÇİLİ KALEMLER ({items.length})</span>
                      <button
                        type="button"
                        onClick={clearCart}
                        className="text-[#F4F2EC]/45 transition hover:text-red-400"
                      >
                        TEMİZLE
                      </button>
                    </div>

                    {items.map((item) => {
                      const isNowSoldOut = soldOutIds.has(item.id);
                      return (
                      <div
                        key={item.id}
                        className={`flex gap-3.5 border p-3.5 ${
                          isNowSoldOut
                            ? 'border-red-500/45 bg-red-950/20'
                            : 'border-white/10 bg-[#0E0F13]'
                        }`}
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className={`h-20 w-20 shrink-0 border border-white/10 object-cover ${
                            isNowSoldOut ? 'brightness-50 grayscale' : ''
                          }`}
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="border border-[var(--accent)]/40 bg-[rgba(var(--accent-rgb),0.12)] px-1.5 py-0.5 font-[var(--font-mono)] text-[9px] font-semibold tracking-wider text-[var(--accent-soft)]">
                                {item.badge}
                              </span>
                              {isNowSoldOut && (
                                <span className="inline-flex items-center gap-1 border border-red-500/60 bg-red-500/20 px-1.5 py-0.5 font-[var(--font-mono)] text-[9px] font-bold text-red-300">
                                  <AlertTriangle className="h-2.5 w-2.5" />
                                  TÜKENDİ
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              className="text-[#F4F2EC]/40 transition hover:text-red-400"
                              aria-label={`${item.name} ürününü kaldır`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <h4 className="mt-1.5 line-clamp-1 font-[var(--font-display)] text-sm font-bold text-[#F4F2EC]">
                            {item.name}
                          </h4>
                          <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-[#F4F2EC]/50">
                            {isNowSoldOut
                              ? 'Bu ürün az önce tükendi — sepetten kaldırabilir veya WhatsApp’tan muadilini sorabilirsiniz.'
                              : item.specSummary}
                          </p>

                          <div className="mt-3 flex items-center justify-between">
                            <span className="font-[var(--font-poster)] text-xl font-bold text-white">
                              {formatTRY(item.price * item.quantity)}
                            </span>

                            <div className="flex items-center border border-white/12 bg-black/60">
                              <button
                                type="button"
                                onClick={() => updateQty(item.id, -1)}
                                className="flex h-6 w-6 items-center justify-center text-[#F4F2EC]/60 transition hover:bg-white/10 hover:text-white"
                                aria-label="Azalt"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center font-[var(--font-mono)] text-xs font-semibold text-white">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQty(item.id, 1)}
                                className="flex h-6 w-6 items-center justify-center text-[#F4F2EC]/60 transition hover:bg-white/10 hover:text-white"
                                aria-label="Artır"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                      );
                    })}

                    {/* Delivery & Checkout Options */}
                    <div className="mt-5 space-y-3.5 border border-white/10 bg-black/45 p-4">
                      <div className="flex items-center gap-2 font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-[#F4F2EC]/70">
                        <Truck className="h-3.5 w-3.5 text-[var(--accent)]" />
                        <span>TESLİMAT &amp; İŞLEM TERCİHİ</span>
                      </div>

                      <div className="space-y-1.5">
                        {DELIVERY_OPTIONS.map((opt) => {
                          const active = deliveryMethod === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setDeliveryMethod(opt)}
                              className={`flex w-full items-center justify-between border px-3 py-2 text-left text-xs font-medium transition ${
                                active
                                  ? 'border-[var(--accent)] bg-[rgba(var(--accent-rgb),0.14)] text-white'
                                  : 'border-white/10 bg-[#0A0A0D] text-[#F4F2EC]/55 hover:border-white/25 hover:text-[#F4F2EC]'
                              }`}
                            >
                              <span>{opt}</span>
                              {active && <Check className="h-3.5 w-3.5 text-[var(--accent)]" />}
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-1 gap-2 pt-1">
                        <input
                          type="text"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Adınız Soyadınız (İsteğe bağlı)"
                          className="w-full border border-white/12 bg-[#050506] px-3 py-2 text-xs text-white placeholder:text-[#F4F2EC]/35 focus:border-[var(--accent)] focus:outline-none"
                        />
                        <textarea
                          rows={2}
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder="Notunuz (Örn: Eski RTX 3060 ile takas, saat 16:00 test randevusu...)"
                          className="w-full resize-none border border-white/12 bg-[#050506] px-3 py-2 text-xs text-white placeholder:text-[#F4F2EC]/35 focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Checkout Action */}
              {items.length > 0 && (
                <div
                  style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
                  className="border-t border-white/10 bg-[#0B0B0F] px-5 pt-5 sm:px-6"
                >
                  <div className="mb-1 flex items-baseline justify-between">
                    <span className="font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-[#F4F2EC]/50">
                      TAHMİNİ TOPLAM
                    </span>
                    <span className="font-[var(--font-poster)] text-3xl font-bold text-white">
                      {formatTRY(totalPrice)}
                    </span>
                  </div>
                  <p className="mb-4 flex items-center gap-1.5 text-[11px] text-[#F4F2EC]/50">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--diag)]" />
                    <span>
                      Sepetiniz <strong className="text-[#F4F2EC]">{BRAND.phoneDisplay}</strong>{' '}
                      WhatsApp hattımıza hazır sipariş listesi olarak gider.
                    </span>
                  </p>

                  <button
                    type="button"
                    onClick={() => checkoutViaWhatsApp({ customerName, deliveryMethod, note })}
                    className="clip-notch-tr flex w-full items-center justify-center gap-2.5 bg-[#25D366] px-5 py-3.5 font-[var(--font-poster)] text-base font-bold tracking-[0.16em] text-[#051B0E] transition hover:bg-[#2EE372] active:scale-[0.99]"
                  >
                    <MessageCircle className="h-5 w-5" />
                    <span>WHATSAPP İLE SİPARİŞİ GÖNDER</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="mt-2.5 flex w-full items-center justify-center gap-2 border border-white/12 bg-white/[0.02] px-4 py-2 font-[var(--font-mono)] text-[11px] text-[#F4F2EC]/70 transition hover:border-white/30 hover:text-white"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--diag)]" />
                        <span className="text-[var(--diag)]">Sepet Özeti Kopyalandı</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Listeyi Metin Olarak Kopyala</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
