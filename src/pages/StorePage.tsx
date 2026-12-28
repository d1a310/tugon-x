import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpDown,
  Cpu,
  Filter,
  MessageCircle,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  ItemCondition,
  StoreCategory,
  StoreProduct,
} from '../data/siteData';
import { ProductCard } from '../components/ProductCard';
import { ProductModal } from '../components/ProductModal';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';

const CATEGORIES: ('Tümü' | StoreCategory)[] = [
  'Tümü',
  'Hazır Sistemler',
  'Ekran Kartları',
  'Laptoplar',
  'İşlemci & Set',
  'Parça & Ekipman',
];

const CONDITIONS: ('Tümü' | ItemCondition)[] = [
  'Tümü',
  'SIFIR',
  'TESTLİ 2. EL',
  'HİBRİT',
  'REVİZYONLU',
];

export const StorePage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'Tümü' | StoreCategory>('Tümü');
  const [condition, setCondition] = useState<'Tümü' | ItemCondition>('Tümü');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);
  const { totalCount, openDrawer } = useCart();
  const { products, loading } = useStore();

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'Tümü' && p.category !== category) return false;
      if (condition !== 'Tümü' && p.condition !== condition) return false;
      if (onlyInStock && p.stockStatus === 'TÜKENDİ') return false;
      if (q) {
        const hay = `${p.name} ${p.shortSpec} ${p.code} ${p.category} ${p.badge}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, search, category, condition, onlyInStock, sortBy]);

  return (
    <div className="min-h-screen pt-24 pb-20 sm:pt-28 lg:pt-36">
      {/* Architectural Masthead */}
      <section className="relative border-b border-white/10 pb-12">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="font-mono text-[11px] font-semibold tracking-[0.26em] text-[var(--accent-soft)]">
                02 // TUGON-X KAYSERİ MAĞAZA &amp; CANLI STOK
              </span>
              <h1 className="mt-2.5 font-display text-[28px] leading-[1.06] font-extrabold tracking-tight text-[#F4F2EC] sm:text-4xl lg:text-5xl">
                Donanım <span className="text-molten">Envanteri.</span>
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#F4F2EC]/60 sm:text-base">
                Tüm hazır sistemler, ekran kartları ve laptoplar 12-nokta test raporlu ve servis
                garantilidir. İstediğiniz ürünleri sepete ekleyin, tek tıkla WhatsApp’tan anında
                stok ve Kayseri teslimat onayı alın.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/toplama-pc"
                className="clip-notch-tr inline-flex items-center gap-2 border border-white/18 bg-black/55 px-5 py-3 font-poster text-sm font-bold tracking-[0.16em] text-[#F4F2EC] transition hover:border-[var(--accent)] hover:bg-[rgba(var(--accent-rgb),0.14)]"
              >
                <Cpu className="h-4 w-4 text-[var(--accent)]" />
                <span>KENDİ PC’Nİ TOPLA</span>
              </Link>

              <button
                type="button"
                onClick={openDrawer}
                className="clip-notch-tr inline-flex items-center gap-2 bg-[var(--accent)] px-5 py-3 font-poster text-sm font-bold tracking-[0.16em] text-[#050506] transition hover:bg-[#F4F2EC]"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>SEPETİM ({totalCount})</span>
              </button>
            </div>
          </div>

          {/* Swiss Precision Filter Console */}
          <div className="monolith-plate mt-10 space-y-4 p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
              <div className="relative lg:col-span-5">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F4F2EC]/40" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Model, RTX 5080, Ryzen, Laptop veya ürün kodu ara..."
                  className="w-full border border-white/12 bg-black/70 py-3 pr-4 pl-10 text-sm text-white placeholder:text-[#F4F2EC]/35 focus:border-[var(--accent)] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto lg:col-span-5">
                <Filter className="h-4 w-4 shrink-0 text-[#F4F2EC]/40" />
                {CONDITIONS.map((cond) => (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => setCondition(cond)}
                    className={`shrink-0 border px-3 py-2 font-mono text-[10px] font-semibold tracking-wider transition ${
                      condition === cond
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[#050506]'
                        : 'border-white/12 bg-black/60 text-[#F4F2EC]/60 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    {cond}
                  </button>
                ))}
              </div>

              <div className="relative lg:col-span-2">
                <ArrowUpDown className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#F4F2EC]/40" />
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')
                  }
                  aria-label="Sıralama"
                  className="w-full appearance-none border border-white/12 bg-black/70 py-3 pr-4 pl-9 font-mono text-xs font-medium text-[#F4F2EC] focus:border-[var(--accent)] focus:outline-none"
                >
                  <option value="featured">Önerilen Sıra</option>
                  <option value="price-asc">Fiyat: Artan</option>
                  <option value="price-desc">Fiyat: Azalan</option>
                </select>
              </div>
            </div>

            {/* Category Index Tabs + Stock Only Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                {CATEGORIES.map((cat) => {
                  const count =
                    cat === 'Tümü'
                      ? products.length
                      : products.filter((p) => p.category === cat).length;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`inline-flex items-center gap-2 border px-4 py-2 font-mono text-[11px] font-semibold tracking-wider transition ${
                        category === cat
                          ? 'border-[var(--accent)] bg-[rgba(var(--accent-rgb),0.16)] text-white'
                          : 'border-white/10 bg-black/40 text-[#F4F2EC]/55 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <span>{cat}</span>
                      <span className="bg-white/10 px-1.5 py-0.5 text-[10px]">{count}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setOnlyInStock((v) => !v)}
                className={`inline-flex items-center gap-2 border px-3.5 py-2 font-mono text-[10px] font-semibold tracking-[0.14em] transition ${
                  onlyInStock
                    ? 'border-[var(--diag)] bg-[var(--diag)]/15 text-[var(--diag)]'
                    : 'border-white/12 bg-black/50 text-[#F4F2EC]/60 hover:text-white'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    onlyInStock ? 'bg-[var(--diag)]' : 'bg-white/25'
                  }`}
                />
                <span>SADECE STOKTAKİLER</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Product Specimen Grid */}
      <section className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] tracking-wider text-[#F4F2EC]/55">
          <span>
            <strong className="text-white">{filteredProducts.length}</strong> DONANIM LİSTELENİYOR
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--diag)]">
            <ShieldCheck className="h-4 w-4" />
            <span>KAYSERİ İÇİ CANLI TEST EDEREK ELDEN TESLİM İMKANI</span>
          </span>
        </div>

        {loading && products.length === 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((n) => (
              <div
                key={n}
                className="monolith-plate h-[420px] animate-pulse p-5"
                aria-hidden="true"
              >
                <div className="h-52 w-full bg-white/[0.04]" />
                <div className="mt-5 h-4 w-1/3 bg-white/[0.06]" />
                <div className="mt-3 h-6 w-3/4 bg-white/[0.08]" />
                <div className="mt-3 h-4 w-full bg-white/[0.04]" />
                <div className="mt-8 h-10 w-full bg-white/[0.05]" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="monolith-plate p-10 text-center sm:p-12">
            <p className="font-mono text-[10px] tracking-[0.22em] text-[var(--accent-soft)]">
              KAYSERİ CANLI ENVANTER // GÜNCELLENİYOR
            </p>
            <p className="mt-2 font-display text-2xl font-bold text-[#F4F2EC]">
              Yeni Stoklar &amp; Hazır Sistemler Yükleniyor
            </p>
            <p className="mx-auto mt-2 max-w-lg text-sm text-[#F4F2EC]/60">
              Anlık Kayseri mağaza stokları ve güncel kur fiyatları için WhatsApp’tan doğrudan
              sorabilir veya PC Toplama Sihirbazı ile kendi sistemini kurabilirsin.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/toplama-pc"
                className="clip-notch-tr inline-flex items-center gap-2 bg-[var(--accent)] px-6 py-3 font-poster text-sm font-bold tracking-[0.14em] text-[#050506] transition hover:bg-[#F4F2EC]"
              >
                <Cpu className="h-4 w-4" />
                <span>PC SİHİRBAZI’NA GİT</span>
              </Link>
              <a
                href={buildWhatsAppUrl(
                  'Merhaba TUGON-X! Güncel Kayseri mağaza stoklarınız ve fiyatlar hakkında bilgi alabilir miyim?'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] px-6 py-3 font-poster text-sm font-bold tracking-[0.14em] text-[#041B0D] transition hover:bg-[#2EE372]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WHATSAPP’TAN STOK SOR</span>
              </a>
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="monolith-plate p-12 text-center">
            <p className="font-display text-2xl font-bold text-[#F4F2EC]">
              Aradığınız filtrede donanım bulunamadı
            </p>
            <p className="mt-2 text-sm text-[#F4F2EC]/55">
              Filtreleri sıfırlayabilir ya da aradığınız özel parçayı WhatsApp’tan sorabilirsiniz —
              stok tedarik ağımızdan aynı gün fiyat verelim.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategory('Tümü');
                  setCondition('Tümü');
                  setOnlyInStock(false);
                }}
                className="bg-[var(--accent)] px-6 py-3 font-poster text-sm font-bold tracking-[0.16em] text-[#050506]"
              >
                FİLTRELERİ TEMİZLE
              </button>
              <a
                href={buildWhatsAppUrl(
                  `Merhaba TUGON-X! Mağazada "${search}" aradım, güncel stok ve fiyat bilgisi alabilir miyim?`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] px-6 py-3 font-poster text-sm font-bold tracking-[0.16em] text-[#041B0D]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WHATSAPP’TAN TEDARİK SOR</span>
              </a>
            </div>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                featuredWide={
                  idx === 0 &&
                  category === 'Tümü' &&
                  condition === 'Tümü' &&
                  !search.trim() &&
                  sortBy === 'featured'
                }
                onInspect={(p) => setSelectedProduct(p)}
              />
            ))}
          </motion.div>
        )}

        {/* Custom Sourcing Banner */}
        <div className="monolith-plate mt-14 flex flex-col items-start justify-between gap-6 p-7 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[var(--accent)]/50 bg-[rgba(var(--accent-rgb),0.14)] text-[var(--accent)]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-[#F4F2EC]">
                Aradığınız Özel Model Listede Yok mu?
              </h3>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#F4F2EC]/60">
                Günlük değişen Kayseri içi 2. el takas stoklarımız ve sıfır distribütör tedarik
                listemiz anlık güncellenir. İstediğiniz ekran kartı veya sistemi WhatsApp’tan yazın,
                anında stok kontrolü yapalım.
              </p>
            </div>
          </div>
          <a
            href={buildWhatsAppUrl(
              'Merhaba TUGON-X! Aradığım özel bir bilgisayar / parça var, stok ve fiyat sorabilir miyim?'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="clip-notch-tr inline-flex shrink-0 items-center gap-2 bg-[#25D366] px-6 py-3.5 font-poster text-sm font-bold tracking-[0.16em] text-[#041B0D] transition hover:bg-[#2EE372]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>ÖZEL STOK SOR</span>
          </a>
        </div>
      </section>

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
};
