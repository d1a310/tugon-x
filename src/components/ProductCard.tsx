import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  Ban,
  Check,
  MessageCircle,
  RefreshCw,
  ShoppingBag,
  Thermometer,
} from 'lucide-react';
import { buildWhatsAppUrl, formatTRY, StoreProduct } from '../data/siteData';
import { useCart } from '../context/CartContext';

interface ProductCardProps {
  product: StoreProduct;
  onInspect: (product: StoreProduct) => void;
  featuredWide?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onInspect,
  featuredWide = false,
}) => {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const cardRef = useRef<HTMLElement | null>(null);
  const isSoldOut = product.stockStatus === 'TÜKENDİ';

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
  };

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSoldOut) return;
    addItem({
      id: product.id,
      code: product.code,
      name: product.name,
      badge: product.condition,
      specSummary: product.shortSpec,
      price: product.price,
      image: product.image,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  const conditionStyles: Record<StoreProduct['condition'], string> = {
    SIFIR: 'border-[#00E599]/40 bg-[#00E599]/10 text-[#00E599]',
    'TESTLİ 2. EL':
      'border-[var(--accent)]/50 bg-[rgba(var(--accent-rgb),0.14)] text-[var(--accent-soft)]',
    HİBRİT: 'border-sky-400/40 bg-sky-400/10 text-sky-300',
    REVİZYONLU: 'border-[#D9A066]/45 bg-[#D9A066]/12 text-[#D9A066]',
  };

  return (
    <motion.article
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouseMove}
      onClick={() => onInspect(product)}
      data-cursor={isSoldOut ? 'TÜKENDİ' : 'İNCELE'}
      className={`specular-card monolith-plate group relative flex cursor-pointer flex-col justify-between ${
        featuredWide ? 'lg:col-span-2 lg:flex-row' : ''
      } ${isSoldOut ? 'opacity-85' : ''}`}
    >
      <span className="pointer-events-none absolute top-0 left-0 z-20 h-3 w-3 border-t border-l border-[var(--accent)]/70 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <span className="pointer-events-none absolute right-0 bottom-0 z-20 h-3 w-3 border-r border-b border-[var(--accent)]/70 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      {/* Studio Visual Frame */}
      <div
        className={`relative overflow-hidden bg-[#060608] ${
          featuredWide
            ? 'aspect-[16/10] lg:aspect-auto lg:w-[54%] lg:border-r lg:border-[var(--hairline)]'
            : 'aspect-[4/3] border-b border-[var(--hairline)]'
        }`}
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover transition duration-700 ease-out ${
            isSoldOut
              ? 'brightness-[0.42] grayscale'
              : 'group-hover:scale-[1.06]'
          }`}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08080A] via-transparent to-[#050506]/35" />

        {/* SOLD OUT Architectural Stamp */}
        {isSoldOut && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
            <div className="border-2 border-red-500 bg-black/85 px-5 py-2 font-[var(--font-poster)] text-2xl font-extrabold tracking-[0.26em] text-red-400 shadow-[0_0_32px_rgba(239,68,68,0.45)]">
              TÜKENDİ
            </div>
          </div>
        )}

        {/* Top Spec Index Bar */}
        <div className="absolute inset-x-3 top-3 z-10 flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`border px-2 py-0.5 font-[var(--font-mono)] text-[9px] font-semibold tracking-[0.14em] sm:px-2.5 sm:py-1 sm:text-[10px] ${conditionStyles[product.condition]}`}
            >
              {product.condition}
            </span>
            {isSoldOut ? (
              <span className="border border-red-500/70 bg-red-500/20 px-2 py-0.5 font-[var(--font-mono)] text-[9px] font-bold tracking-[0.12em] text-red-300 sm:py-1 sm:text-[10px]">
                STOK YOK
              </span>
            ) : product.stockStatus === 'SON 1 ADET' ? (
              <span className="border border-amber-400/60 bg-amber-500/20 px-2 py-0.5 font-[var(--font-mono)] text-[9px] font-bold tracking-[0.12em] text-amber-300 sm:py-1 sm:text-[10px]">
                SON 1
              </span>
            ) : null}
          </div>

          <span className="shrink-0 border border-white/15 bg-black/80 px-2 py-0.5 font-[var(--font-mono)] text-[9px] tracking-[0.14em] text-[#F4F2EC]/80 sm:px-2.5 sm:py-1 sm:text-[10px]">
            {product.code}
          </span>
        </div>

        {/* Bottom Thermal Telemetry Bar */}
        <div className="absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-2">
          <span className="inline-flex min-w-0 items-center gap-1.5 border border-white/12 bg-black/85 px-2.5 py-1 font-[var(--font-mono)] text-[10px] text-[#F4F2EC]/90">
            <Thermometer className="h-3 w-3 shrink-0 text-[var(--accent)]" />
            <span className="truncate">{product.telemetry.temp}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 border border-white/15 bg-black/85 px-2.5 py-1 font-[var(--font-mono)] text-[10px] tracking-wider text-[#F4F2EC]/80 transition group-hover:border-[var(--accent)] group-hover:text-white">
            <span>DOSYA</span>
            <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>
      </div>

      {/* Specimen Specification & Action Body */}
      <div
        className={`relative z-10 flex flex-1 flex-col justify-between p-5 sm:p-6 ${
          featuredWide ? 'lg:p-8' : ''
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-[var(--font-mono)] text-[10px] font-medium tracking-[0.2em] text-[var(--accent-soft)]">
              {product.badge}
            </span>
            {product.tradeEligible && !isSoldOut && (
              <span className="inline-flex items-center gap-1 font-[var(--font-mono)] text-[10px] text-[#F4F2EC]/50">
                <RefreshCw className="h-2.5 w-2.5 text-[var(--diag)]" />
                TAKAS
              </span>
            )}
          </div>

          <h3
            className={`mt-2.5 font-[var(--font-display)] font-bold tracking-tight text-[#F4F2EC] transition group-hover:text-white ${
              featuredWide ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
            }`}
          >
            {product.name}
          </h3>

          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#F4F2EC]/60">
            {product.shortSpec}
          </p>

          {featuredWide && product.fps && (
            <div className="mt-5 grid grid-cols-3 divide-x divide-white/10 border border-white/10 bg-black/45">
              <div className="px-3 py-2.5">
                <div className="font-[var(--font-mono)] text-[9px] tracking-wider text-[#F4F2EC]/45">
                  VALORANT
                </div>
                <div className="mt-0.5 font-[var(--font-poster)] text-xl font-bold text-[var(--accent-soft)]">
                  {product.fps.valorant}+ FPS
                </div>
              </div>
              <div className="px-3 py-2.5">
                <div className="font-[var(--font-mono)] text-[9px] tracking-wider text-[#F4F2EC]/45">
                  CS2
                </div>
                <div className="mt-0.5 font-[var(--font-poster)] text-xl font-bold text-[#F4F2EC]">
                  {product.fps.cs2}+ FPS
                </div>
              </div>
              <div className="px-3 py-2.5">
                <div className="font-[var(--font-mono)] text-[9px] tracking-wider text-[#F4F2EC]/45">
                  CYBERPUNK
                </div>
                <div className="mt-0.5 font-[var(--font-poster)] text-xl font-bold text-[var(--diag)]">
                  {product.fps.cyberpunk} FPS
                </div>
              </div>
            </div>
          )}

          <div className="mt-4 flex items-center gap-2 font-[var(--font-mono)] text-[11px] text-[var(--diag)]">
            <Activity className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{product.telemetry.testResult}</span>
          </div>
        </div>

        {/* Bottom Price + Add-to-Cart / Sold-Out Action */}
        <div className="mt-5 flex flex-wrap items-end justify-between gap-2.5 border-t border-white/[0.09] pt-4">
          <div>
            {product.oldPrice && (
              <span className="block font-[var(--font-mono)] text-[11px] text-[#F4F2EC]/35 line-through">
                {formatTRY(product.oldPrice)}
              </span>
            )}
            <span
              className={`font-[var(--font-poster)] text-2xl leading-none font-bold tracking-wide sm:text-3xl ${
                isSoldOut ? 'text-[#F4F2EC]/40 line-through' : 'text-[#F4F2EC]'
              }`}
            >
              {formatTRY(product.price)}
            </span>
          </div>

          {isSoldOut ? (
            <a
              href={buildWhatsAppUrl(
                `Merhaba TUGON-X! [${product.code}] ${product.name} tükenmiş görünüyor, muadil veya yeni stok bilgisi alabilir miyim?`
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 border border-red-500/45 bg-red-500/12 px-3.5 py-2.5 font-[var(--font-poster)] text-xs font-bold tracking-[0.14em] text-red-300 transition hover:border-[#25D366] hover:bg-[#25D366] hover:text-[#04180C]"
            >
              <Ban className="h-3.5 w-3.5" />
              <span>TÜKENDİ • MUADİL SOR</span>
              <MessageCircle className="h-3.5 w-3.5" />
            </a>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              data-cursor="EKLE"
              className={`clip-notch-tr inline-flex items-center gap-2 px-4 py-2.5 font-[var(--font-poster)] text-sm font-bold tracking-[0.14em] transition active:scale-95 ${
                justAdded
                  ? 'bg-[#00E599] text-[#050506]'
                  : 'bg-[var(--accent)] text-[#050506] hover:bg-[#F4F2EC]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>EKLENDİ</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  <span>SEPETE EKLE</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
};
