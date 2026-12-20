import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Ban,
  Cpu,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Thermometer,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl, formatTRY, StoreProduct } from '../data/siteData';
import { useCart } from '../context/CartContext';

interface ProductModalProps {
  product: StoreProduct | null;
  onClose: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({ product, onClose }) => {
  const { addItem, openDrawer } = useCart();

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [product, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {product && (
        <div
          style={{
            paddingTop: 'max(1rem, env(safe-area-inset-top))',
            paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
          }}
          className="fixed inset-0 z-[120] flex items-center justify-center px-3.5 sm:px-6"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/85 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[88dvh] w-full max-w-4xl flex-col overflow-hidden border border-white/15 bg-[#09090C] shadow-[0_32px_100px_rgba(0,0,0,0.92)]"
          >
            {/* Non-Scrolling Technical Dossier Header (Zero X Overlap) */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#050507] px-4 py-3 font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/65 sm:px-5">
              <span className="min-w-0 flex-1 truncate">
                TUGON-X LAB // TEKNİK DOSYA // {product.code}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex shrink-0 items-center gap-1.5 border border-white/20 bg-white/[0.04] px-3 py-1.5 text-[#F4F2EC] transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#050506]"
                aria-label="Kapat"
              >
                <span>KAPAT</span>
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Independently Scrolling Dossier Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain">
              <div className="grid grid-cols-1 md:grid-cols-12">
                {/* Left Studio Image & Lab Telemetry */}
                <div className="border-b border-white/10 bg-[#050506] md:col-span-5 md:border-r md:border-b-0">
                  <div className="relative aspect-[4/3] overflow-hidden border-b border-white/10">
                    <img
                      src={product.image}
                      alt={product.name}
                      className={`h-full w-full object-cover ${
                        product.stockStatus === 'TÜKENDİ' ? 'brightness-50 grayscale' : ''
                      }`}
                    />
                    <span className="absolute top-3 left-3 border border-[var(--accent)]/60 bg-black/85 px-2.5 py-1 font-[var(--font-mono)] text-[10px] font-semibold tracking-widest text-[var(--accent-soft)]">
                      {product.condition}
                    </span>
                  </div>

                  <div className="divide-y divide-white/[0.08] p-5">
                    <div className="flex items-center gap-3 pb-3.5 text-xs text-[var(--diag)]">
                      <Activity className="h-4 w-4 shrink-0" />
                      <span className="font-[var(--font-mono)]">{product.telemetry.testResult}</span>
                    </div>
                    <div className="flex items-center gap-3 py-3.5 text-xs text-[#F4F2EC]/80">
                      <Thermometer className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                      <span className="font-[var(--font-mono)]">{product.telemetry.temp}</span>
                    </div>
                    <div className="flex items-center gap-3 pt-3.5 text-xs text-[#F4F2EC]/80">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[#D9A066]" />
                      <span className="font-[var(--font-mono)]">{product.telemetry.warranty}</span>
                    </div>
                  </div>
                </div>

                {/* Right Full Specification Dossier */}
                <div className="flex flex-col justify-between p-5 sm:p-7 md:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-[var(--font-mono)] text-[10px] tracking-[0.16em]">
                      <span className="text-[var(--accent-soft)]">{product.badge}</span>
                      <span className="text-white/20">/</span>
                      <span
                        className={`border px-2 py-0.5 font-[var(--font-mono)] text-[10px] font-semibold ${
                          product.stockStatus === 'TÜKENDİ'
                            ? 'border-red-500/60 bg-red-500/15 text-red-300'
                            : 'border-white/10 bg-white/5 text-[#F4F2EC]/75'
                        }`}
                      >
                        {product.stockStatus}
                      </span>
                    </div>

                    <h3 className="mt-2.5 font-[var(--font-display)] text-xl font-bold text-[#F4F2EC] sm:text-2xl">
                      {product.name}
                    </h3>

                    <div className="mt-3 flex items-baseline gap-3">
                      <span className="font-[var(--font-poster)] text-3xl font-bold tracking-wide text-white sm:text-4xl">
                        {formatTRY(product.price)}
                      </span>
                      {product.oldPrice && (
                        <span className="font-[var(--font-mono)] text-sm text-[#F4F2EC]/35 line-through">
                          {formatTRY(product.oldPrice)}
                        </span>
                      )}
                    </div>

                    {/* Specs Table */}
                    <div className="mt-5">
                      <h4 className="mb-2.5 flex items-center gap-2 font-[var(--font-mono)] text-[10px] tracking-[0.22em] text-[#F4F2EC]/55">
                        <Cpu className="h-3.5 w-3.5 text-[var(--accent)]" />
                        <span>DONANIM MİMARİSİ</span>
                      </h4>
                      <div className="divide-y divide-white/[0.08] border border-white/10 bg-black/45">
                        {product.specs.map((sp, idx) => (
                          <div
                            key={`${sp.label}-${idx}`}
                            className="flex items-start justify-between gap-4 px-3.5 py-2.5 text-xs"
                          >
                            <span className="shrink-0 font-[var(--font-mono)] text-[#F4F2EC]/45">
                              {sp.label}
                            </span>
                            <span className="text-right font-medium text-[#F4F2EC]">{sp.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* FPS Telemetry Matrix */}
                    {product.fps && (
                      <div className="mt-5 border border-white/10 bg-black/45 p-4">
                        <p className="mb-3 font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/50">
                          TAHMİNİ ORTALAMA FPS (1080P / 1440P YÜKSEK)
                        </p>
                        <div className="grid grid-cols-3 divide-x divide-white/10 text-center">
                          <div>
                            <div className="font-[var(--font-poster)] text-2xl font-bold text-[var(--accent-soft)]">
                              {product.fps.valorant}+
                            </div>
                            <div className="font-[var(--font-mono)] text-[10px] text-[#F4F2EC]/50">
                              VALORANT
                            </div>
                          </div>
                          <div>
                            <div className="font-[var(--font-poster)] text-2xl font-bold text-[#F4F2EC]">
                              {product.fps.cs2}+
                            </div>
                            <div className="font-[var(--font-mono)] text-[10px] text-[#F4F2EC]/50">
                              CS2
                            </div>
                          </div>
                          <div>
                            <div className="font-[var(--font-poster)] text-2xl font-bold text-[var(--diag)]">
                              {product.fps.cyberpunk}
                            </div>
                            <div className="font-[var(--font-mono)] text-[10px] text-[#F4F2EC]/50">
                              CYBERPUNK
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Modal Checkout Bar */}
                  <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                    {product.stockStatus === 'TÜKENDİ' ? (
                      <div className="flex flex-1 items-center justify-center gap-2 border border-red-500/45 bg-red-500/10 px-5 py-3.5 font-[var(--font-poster)] text-base font-bold tracking-[0.16em] text-red-300">
                        <Ban className="h-4 w-4" />
                        <span>STOK TÜKENDİ</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          addItem({
                            id: product.id,
                            code: product.code,
                            name: product.name,
                            badge: product.condition,
                            specSummary: product.shortSpec,
                            price: product.price,
                            image: product.image,
                          });
                          onClose();
                          openDrawer();
                        }}
                        className="clip-notch-tr flex flex-1 items-center justify-center gap-2.5 bg-[var(--accent)] px-5 py-3.5 font-[var(--font-poster)] text-base font-bold tracking-[0.16em] text-[#050506] transition hover:bg-[#F4F2EC]"
                      >
                        <ShoppingBag className="h-4 w-4" />
                        <span>SEPETE EKLE</span>
                      </button>
                    )}

                    <a
                      href={buildWhatsAppUrl(
                        product.stockStatus === 'TÜKENDİ'
                          ? `Merhaba TUGON-X! [${product.code}] ${product.name} tükenmiş görünüyor. Benzer / muadil stok hakkında bilgi alabilir miyim?`
                          : `Merhaba TUGON-X! [${product.code}] ${product.name} (${formatTRY(
                              product.price
                            )}) ürünü hakkında stok ve Kayseri teslim/takas bilgisi alabilir miyim?`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 border border-[#25D366]/50 bg-[#25D366]/10 px-5 py-3.5 font-[var(--font-poster)] text-base font-bold tracking-[0.16em] text-[#4ADE80] transition hover:bg-[#25D366] hover:text-[#04180C]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>
                        {product.stockStatus === 'TÜKENDİ' ? 'MUADİL SOR' : 'WHATSAPP SOR'}
                      </span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
