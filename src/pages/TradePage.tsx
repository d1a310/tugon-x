import React, { useState } from 'react';
import {
  ArrowRightLeft,
  Banknote,
  CheckCircle2,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  BRAND,
  buildWhatsAppUrl,
  StoreProduct,
} from '../data/siteData';
import { ProductCard } from '../components/ProductCard';
import { ProductModal } from '../components/ProductModal';
import { useStore } from '../context/StoreContext';

const DEVICE_TYPES = [
  'Masaüstü Oyuncu / İş PC',
  'Ekran Kartı (GPU)',
  'Gaming / Ofis Laptop',
  'İşlemci + Anakart + RAM Set',
  'Monitör / Çevre Birimi',
  'Toplu Kafe / Ofis Bilgisayarları',
];

const CONDITIONS = [
  'Kutulu + Faturalı + Garantili',
  'Temiz • Güvenlik Etiketi Üzerinde',
  'Bakım / Kozmetik Kusur Var (Çalışıyor)',
  'Arızalı / Yedek Parça Olarak',
];

export const TradePage: React.FC = () => {
  const [dealType, setDealType] = useState<'Nakit Satış' | 'Takas & Yükseltme'>('Nakit Satış');
  const [deviceType, setDeviceType] = useState(DEVICE_TYPES[0]);
  const [condition, setCondition] = useState(CONDITIONS[0]);
  const [modelDetails, setModelDetails] = useState('');
  const [targetModel, setTargetModel] = useState('');
  const [expectedPrice, setExpectedPrice] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);
  const { products } = useStore();

  const tradeStock = products
    .filter((p) => p.tradeEligible && p.stockStatus !== 'TÜKENDİ')
    .slice(0, 6);

  const handleSubmitAppraisal = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = [
      `Merhaba TUGON-X BİLGİSAYAR! ${dealType} için hızlı fiyat değerlemesi almak istiyorum:`,
      '',
      `• İşlem Türü: ${dealType}`,
      `• Cihaz Kategorisi: ${deviceType}`,
      `• Durumu: ${condition}`,
      `• Parça / Model Detayları: ${modelDetails.trim() || 'Belirtilmedi'}`,
    ];
    if (dealType === 'Takas & Yükseltme' && targetModel.trim()) {
      lines.push(`• Geçmek İstediğim Model/Sistem: ${targetModel.trim()}`);
    }
    if (expectedPrice.trim()) {
      lines.push(`• Aklımdaki Rakam: ${expectedPrice.trim()}`);
    }
    lines.push('', 'Kayseri içi test & nakit/takas teklifinizi alabilir miyim?');

    window.open(buildWhatsAppUrl(lines.join('\n')), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen pt-24 pb-20 sm:pt-28 lg:pt-36">
      {/* Header */}
      <section className="relative border-b border-white/10 pb-14">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="font-[var(--font-mono)] text-[11px] font-semibold tracking-[0.26em] text-[var(--accent-soft)]">
                04 // KAYSERİ NAKİT ALIM, SATIM &amp; TAKAS MERKEZİ
              </span>
              <h1 className="mt-2.5 font-[var(--font-display)] text-[26px] leading-[1.08] font-extrabold tracking-tight text-[#F4F2EC] sm:text-4xl lg:text-5xl">
                Değerinde Sat, <span className="text-molten">Güce Yüksel.</span>
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#F4F2EC]/60 sm:text-base">
                İkinci el ilan sitelerinde haftalarca alıcı bekleme, ölücülerle uğraşma. Çalışan ve
                temiz masaüstü kasa, ekran kartı, laptop ve donanımlarını Kayseri’de test edip{' '}
                <strong className="text-white">aynı saat nakit / FAST</strong> alıyor veya yeni
                toplayacağın sistemden anında düşüyoruz.
              </p>

              <div className="mt-7 grid grid-cols-1 gap-px border border-white/12 bg-white/12 sm:grid-cols-3">
                {[
                  { icon: Banknote, title: 'Anında Nakit / FAST', sub: 'Test sonrası beklemeden ödeme' },
                  { icon: ArrowRightLeft, title: 'Birebir Takas', sub: 'Üst modele sadece fark öde' },
                  { icon: ShieldCheck, title: 'Şeffaf Ekspertiz', sub: 'Gözünüzün önünde canlı test' },
                ].map(({ icon: Icon, title, sub }) => (
                  <div key={title} className="bg-[#08080B]/95 p-4">
                    <Icon className="h-5 w-5 text-[var(--accent)]" />
                    <div className="mt-2.5 font-[var(--font-display)] text-xs font-bold text-[#F4F2EC]">
                      {title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#F4F2EC]/50">{sub}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden border border-white/12 bg-black">
                <img
                  src="/images/hardware-trade.jpg"
                  alt="TUGON-X Donanım Alım Satım Koleksiyonu"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050506] via-transparent to-transparent" />
                <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between border border-white/15 bg-black/85 px-4 py-3 backdrop-blur-md">
                  <span className="font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/70">
                    KAYSERİ ANINDA ALIM HATTI
                  </span>
                  <span className="font-[var(--font-mono)] text-xs font-semibold text-[var(--accent-soft)]">
                    {BRAND.phoneDisplay}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Appraisal Form + 3-Step Process */}
      <section className="mx-auto max-w-[1440px] px-4 pt-14 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Appraisal Form */}
          <form
            onSubmit={handleSubmitAppraisal}
            className="monolith-surface p-6 sm:p-8 lg:col-span-7"
          >
            <div className="flex items-center gap-3 border-b border-white/10 pb-5">
              <div className="flex h-11 w-11 items-center justify-center border border-[var(--accent)]/50 bg-[rgba(var(--accent-rgb),0.14)] text-[var(--accent)]">
                <RefreshCw className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-[var(--font-display)] text-2xl font-bold text-[#F4F2EC]">
                  Hızlı Değerleme &amp; Takas Formu
                </h2>
                <p className="text-xs text-[#F4F2EC]/55">
                  Bilgileri doldur, WhatsApp’tan 15 dakikada gerçek piyasa teklifini öğren.
                </p>
              </div>
            </div>

            {/* Deal Type Toggle */}
            <div className="mt-6 grid grid-cols-2 gap-2.5">
              {(['Nakit Satış', 'Takas & Yükseltme'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDealType(t)}
                  className={`border py-3 font-[var(--font-poster)] text-sm font-bold tracking-[0.16em] transition ${
                    dealType === t
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[#050506]'
                      : 'border-white/12 bg-black/60 text-[#F4F2EC]/60 hover:border-white/30'
                  }`}
                >
                  {t.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                  CİHAZ / PARÇA TÜRÜ
                </label>
                <select
                  value={deviceType}
                  onChange={(e) => setDeviceType(e.target.value)}
                  className="w-full border border-white/12 bg-black/70 px-3.5 py-3 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                >
                  {DEVICE_TYPES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                  KOZMETİK &amp; GARANTİ DURUMU
                </label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="w-full border border-white/12 bg-black/70 px-3.5 py-3 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
                >
                  {CONDITIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                DONANIM ÖZELLİKLERİ / MODEL BİLGİSİ
              </label>
              <textarea
                rows={3}
                required
                value={modelDetails}
                onChange={(e) => setModelDetails(e.target.value)}
                placeholder="Örn: Ryzen 5 5600, MSI RTX 3070 8GB, 16GB RAM, 1TB SSD, kutulu temiz kullanıldı..."
                className="w-full border border-white/12 bg-black/70 px-4 py-3 text-sm text-white placeholder:text-[#F4F2EC]/35 focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {dealType === 'Takas & Yükseltme' && (
                <div>
                  <label className="mb-1.5 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                    GEÇMEK İSTEDİĞİNİZ ÜRÜN / SİSTEM
                  </label>
                  <input
                    type="text"
                    value={targetModel}
                    onChange={(e) => setTargetModel(e.target.value)}
                    placeholder="Örn: RTX 4070 Super veya DDR5 Kasa"
                    className="w-full border border-white/12 bg-black/70 px-3.5 py-3 text-sm text-white placeholder:text-[#F4F2EC]/35 focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              )}

              <div className={dealType === 'Nakit Satış' ? 'sm:col-span-2' : ''}>
                <label className="mb-1.5 block font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/55">
                  AKLINIZDAKİ FİYAT (İSTEĞE BAĞLI)
                </label>
                <input
                  type="text"
                  value={expectedPrice}
                  onChange={(e) => setExpectedPrice(e.target.value)}
                  placeholder="Örn: ₺22.000 civarı düşünüyorum"
                  className="w-full border border-white/12 bg-black/70 px-3.5 py-3 text-sm text-white placeholder:text-[#F4F2EC]/35 focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="clip-notch-tr mt-6 flex w-full items-center justify-center gap-2.5 bg-[#25D366] px-6 py-4 font-[var(--font-poster)] text-base font-bold tracking-[0.16em] text-[#041A0D] transition hover:bg-[#2EE372]"
            >
              <MessageCircle className="h-5 w-5" />
              <span>WHATSAPP’TAN ANINDA TEKLİF AL</span>
            </button>
          </form>

          {/* 3-Step Architectural Process */}
          <div className="flex flex-col justify-between gap-5 lg:col-span-5">
            <div className="monolith-plate p-6 sm:p-8">
              <span className="font-[var(--font-mono)] text-[10px] font-semibold tracking-[0.24em] text-[var(--accent-soft)]">
                // 3 ADIMDA NAKİT ALIM
              </span>
              <h3 className="mt-2 font-[var(--font-display)] text-2xl font-bold text-[#F4F2EC]">
                Süreç Nasıl İşler?
              </h3>

              <div className="mt-6 divide-y divide-white/10">
                {[
                  {
                    step: '01',
                    title: 'Özellikleri & Fotoğrafları Gönder',
                    desc: 'Formu doldurup WhatsApp’tan 2-3 net fotoğraf paylaş. Ön değerleme teklifimizi dakikalar içinde iletelim.',
                  },
                  {
                    step: '02',
                    title: 'Kayseri’de 20 Dakika Canlı Test',
                    desc: 'Cihazını getir, gözünün önünde FurMark / OCCT / disk sağlığı testlerini şeffafça yapalım.',
                  },
                  {
                    step: '03',
                    title: 'Anında FAST / Nakit veya Takas',
                    desc: 'Test onaylandığı saniye paranı elden nakit / banka hesabına geçelim veya yeni sisteminden düşelim.',
                  },
                ].map((s) => (
                  <div key={s.step} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                    <span className="font-[var(--font-poster)] text-3xl leading-none font-extrabold text-[var(--accent)]">
                      {s.step}
                    </span>
                    <div>
                      <h4 className="font-[var(--font-display)] text-sm font-bold text-[#F4F2EC]">
                        {s.title}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#F4F2EC]/55">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-[var(--diag)]/35 bg-[var(--diag)]/[0.06] p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--diag)]" />
                <div>
                  <h4 className="font-[var(--font-display)] text-sm font-bold text-[#F4F2EC]">
                    Toplu Ofis &amp; İnternet Kafe Alımları
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-[#F4F2EC]/70">
                    Kayseri ve çevre illerde toplu sistem yenileme veya devir durumlarında 5–50+
                    adet bilgisayar seti için yerinde ekspertiz ve toplu nakit alım yapıyoruz.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trade-Eligible Inventory */}
      {tradeStock.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-4 pt-20 sm:px-6">
          <div className="mb-8">
            <span className="inline-flex items-center gap-1.5 font-[var(--font-mono)] text-[11px] font-semibold tracking-[0.22em] text-[var(--accent-soft)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>TAKASA UYGUN GÜNCEL STOKLAR</span>
            </span>
            <h2 className="mt-2 font-[var(--font-display)] text-2xl font-extrabold text-[#F4F2EC] sm:text-3xl">
              Sepete Ekle veya Eski Cihazınla Takas Et
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {tradeStock.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onInspect={(p) => setSelectedProduct(p)}
              />
            ))}
          </div>
        </section>
      )}

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
};
