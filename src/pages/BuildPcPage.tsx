import React, { useMemo, useState } from 'react';
import {
  Ban,
  Check,
  CheckCircle2,
  Cpu,
  Flame,
  Gauge,
  HardDrive,
  Layers,
  MemoryStick,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  BuilderCategoryKey,
  BuilderOption,
  buildWhatsAppUrl,
  formatTRY,
} from '../data/siteData';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';

type BuildMode = 'SIFIR' | 'HIBRIT' | '2EL';

interface PresetConfig {
  id: string;
  label: string;
  tag: string;
  mode: BuildMode;
  cpu: string;
  gpu: string;
  motherboard: string;
  ram: string;
  storage: string;
  cooling: string;
}

const PRESETS: PresetConfig[] = [
  {
    id: 'espor',
    label: 'Espor & F/P',
    tag: '1080p • CS2 / Valorant',
    mode: '2EL',
    cpu: 'r5-5600',
    gpu: 'rtx-3060',
    motherboard: 'mb-b550',
    ram: 'ram-16',
    storage: 'ssd-512',
    cooling: 'cool-tower',
  },
  {
    id: '2k-hibrit',
    label: '2K Akıllı Hibrit',
    tag: 'Sıfır Altyapı + Testli GPU',
    mode: 'HIBRIT',
    cpu: 'r5-7600x',
    gpu: 'rtx-3080',
    motherboard: 'mb-b650',
    ram: 'ram-32',
    storage: 'ssd-1tb',
    cooling: 'cool-240',
  },
  {
    id: '4k-apex',
    label: '4K Amiral Gemisi',
    tag: 'Sıfır • RTX 5080 + 9800X3D',
    mode: 'SIFIR',
    cpu: 'r7-9800x3d',
    gpu: 'rtx-5080',
    motherboard: 'mb-x870',
    ram: 'ram-32',
    storage: 'ssd-2tb',
    cooling: 'cool-360',
  },
  {
    id: 'render',
    label: 'Mimari & 3D Studio',
    tag: '16 Çekirdek • 64GB DDR5',
    mode: 'SIFIR',
    cpu: 'r9-9950x',
    gpu: 'rtx-4070s',
    motherboard: 'mb-x870',
    ram: 'ram-64',
    storage: 'ssd-2tb',
    cooling: 'cool-360',
  },
];

const PART_SECTIONS: {
  key: BuilderCategoryKey;
  code: string;
  title: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { key: 'cpu', code: '01', title: 'İşlemci (CPU)', icon: Cpu },
  { key: 'gpu', code: '02', title: 'Ekran Kartı (GPU)', icon: Flame },
  { key: 'motherboard', code: '03', title: 'Anakart', icon: Layers },
  { key: 'ram', code: '04', title: 'Bellek (RAM)', icon: MemoryStick },
  { key: 'storage', code: '05', title: 'NVMe SSD Depolama', icon: HardDrive },
  { key: 'cooling', code: '06', title: 'Soğutma, Kasa & PSU', icon: Gauge },
];

const EMPTY_OPTION: BuilderOption = {
  id: 'empty',
  label: 'Stokta Parça Yok',
  sublabel: 'WhatsApp’tan tedarik sorabilirsiniz',
  priceNew: 0,
  priceUsed: 0,
  watts: 0,
  score: 50,
  inStock: false,
};

function resolveOption(list: BuilderOption[], wantedId: string): BuilderOption {
  const exact = list.find((x) => x.id === wantedId && x.inStock !== false);
  if (exact) return exact;
  const firstInStock = list.find((x) => x.inStock !== false);
  if (firstInStock) return firstInStock;
  return list[0] ?? EMPTY_OPTION;
}

export const BuildPcPage: React.FC = () => {
  const { addItem, openDrawer } = useCart();
  const { builderCatalog } = useStore();

  const [mode, setMode] = useState<BuildMode>('HIBRIT');
  const [selected, setSelected] = useState<Record<BuilderCategoryKey, string>>({
    cpu: 'r5-7600x',
    gpu: 'rtx-4070s',
    motherboard: 'mb-b650',
    ram: 'ram-32',
    storage: 'ssd-1tb',
    cooling: 'cool-240',
  });
  const [addedFeedback, setAddedFeedback] = useState(false);

  const applyPreset = (p: PresetConfig) => {
    setMode(p.mode);
    setSelected({
      cpu: p.cpu,
      gpu: p.gpu,
      motherboard: p.motherboard,
      ram: p.ram,
      storage: p.storage,
      cooling: p.cooling,
    });
  };

  const getOptionPrice = (key: BuilderCategoryKey, opt: BuilderOption) => {
    if (mode === 'SIFIR') return opt.priceNew;
    if (mode === '2EL') return opt.priceUsed;
    if (key === 'gpu' || key === 'cpu') return opt.priceUsed;
    return opt.priceNew;
  };

  const summary = useMemo(() => {
    const picked = {
      cpu: resolveOption(builderCatalog.cpu, selected.cpu),
      gpu: resolveOption(builderCatalog.gpu, selected.gpu),
      motherboard: resolveOption(builderCatalog.motherboard, selected.motherboard),
      ram: resolveOption(builderCatalog.ram, selected.ram),
      storage: resolveOption(builderCatalog.storage, selected.storage),
      cooling: resolveOption(builderCatalog.cooling, selected.cooling),
    };

    const totalPrice =
      getOptionPrice('cpu', picked.cpu) +
      getOptionPrice('gpu', picked.gpu) +
      getOptionPrice('motherboard', picked.motherboard) +
      getOptionPrice('ram', picked.ram) +
      getOptionPrice('storage', picked.storage) +
      getOptionPrice('cooling', picked.cooling);

    const allNewPrice =
      picked.cpu.priceNew +
      picked.gpu.priceNew +
      picked.motherboard.priceNew +
      picked.ram.priceNew +
      picked.storage.priceNew +
      picked.cooling.priceNew;

    const totalWatts =
      picked.cpu.watts +
      picked.gpu.watts +
      picked.motherboard.watts +
      picked.ram.watts +
      picked.storage.watts +
      picked.cooling.watts;

    const recommendedPsu =
      totalWatts <= 420 ? '650W 80+' : totalWatts <= 540 ? '750W 80+ Gold' : '850W–1000W ATX 3.1';

    const perfIndex = Math.round(picked.cpu.score * 0.42 + picked.gpu.score * 0.58);
    const valorantFps = Math.round(240 + (picked.cpu.score * 3.1 + picked.gpu.score * 1.4));
    const cs2Fps = Math.round(170 + (picked.cpu.score * 1.9 + picked.gpu.score * 1.35));
    const cyberpunkFps = Math.round(32 + picked.gpu.score * 1.08);
    const renderScore = Math.min(100, Math.round(perfIndex * 0.8 + picked.ram.score * 0.2));

    const hasOutOfStock = Object.values(picked).some((item) => item.inStock === false);

    return {
      picked,
      hasOutOfStock,
      totalPrice,
      savings: Math.max(0, allNewPrice - totalPrice),
      totalWatts,
      recommendedPsu,
      perfIndex,
      valorantFps,
      cs2Fps,
      cyberpunkFps,
      renderScore,
    };
  }, [builderCatalog, selected, mode]);

  const modeLabel =
    mode === 'SIFIR' ? 'SIFIR TOPLAMA' : mode === 'HIBRIT' ? 'HİBRİT TOPLAMA' : 'TESTLİ 2. EL';

  const specLine = `${summary.picked.cpu.label} • ${summary.picked.gpu.label} • ${summary.picked.ram.label} • ${summary.picked.storage.label}`;

  const handleAddBuildToCart = () => {
    if (summary.hasOutOfStock) return;
    const customId = `custom-${mode}-${summary.picked.cpu.id}-${summary.picked.gpu.id}-${summary.picked.ram.id}-${summary.picked.storage.id}-${summary.picked.cooling.id}`;
    addItem({
      id: customId,
      code: 'TGX-OZEL',
      name: `Özel Toplama PC (${summary.picked.gpu.label.replace('GeForce ', '')})`,
      badge: modeLabel,
      specSummary: `${summary.picked.cpu.label} | ${summary.picked.gpu.label} | ${summary.picked.motherboard.label} | ${summary.picked.ram.label} | ${summary.picked.storage.label} | ${summary.picked.cooling.label}`,
      price: summary.totalPrice,
      image: '/images/custom-build.jpg',
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
    openDrawer();
  };

  const directWhatsAppUrl = buildWhatsAppUrl(
    [
      `Merhaba TUGON-X BİLGİSAYAR! PC Toplama Sihirbazından özel bir sistem hazırladım:`,
      '',
      `• Sistem Modu: ${modeLabel}`,
      `• İşlemci: ${summary.picked.cpu.label}`,
      `• Ekran Kartı: ${summary.picked.gpu.label}`,
      `• Anakart: ${summary.picked.motherboard.label}`,
      `• RAM: ${summary.picked.ram.label}`,
      `• SSD: ${summary.picked.storage.label}`,
      `• Soğutma / Kasa / PSU: ${summary.picked.cooling.label}`,
      '',
      `Tahmini Toplam: ${formatTRY(summary.totalPrice)}`,
      'Güncel net fiyat, stok ve Kayseri montaj/teslim süresi hakkında bilgi alabilir miyim?',
    ].join('\n')
  );

  const gaugeRadius = 42;
  const gaugeCirc = 2 * Math.PI * gaugeRadius;
  const gaugeOffset = gaugeCirc * (1 - summary.perfIndex / 100);

  return (
    <div className="min-h-screen pt-24 pb-20 sm:pt-28 lg:pt-36">
      {/* Header Banner */}
      <section className="relative border-b border-white/10 pb-12">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="font-[var(--font-mono)] text-[11px] font-semibold tracking-[0.26em] text-[var(--accent-soft)]">
                03 // İNTERAKTİF TUGON-X SİSTEM MİMARİ KONFİGÜRATÖRÜ
              </span>
              <h1 className="mt-2.5 font-[var(--font-display)] text-[26px] leading-[1.08] font-extrabold tracking-tight text-[#F4F2EC] sm:text-4xl lg:text-5xl">
                Sıfır, Hibrit veya 2. El <span className="text-molten">Sistemini Kur.</span>
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#F4F2EC]/60 sm:text-base">
                Parçalarını seç, güç tüketimini ve tahmini oyun FPS değerlerini canlı gör. Hazır
                olduğunda özel sistemini{' '}
                <strong className="text-[#F4F2EC]">tek tıkla sepete ekle</strong> veya direkt
                WhatsApp’tan Kayseri ekibimize gönder — BIOS güncel, 2 saat stres testli ve örgü
                kablolamalı teslim al.
              </p>

              {/* Quick Architecture Presets */}
              <div className="mt-6 flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p)}
                    className="border border-white/15 bg-black/55 px-3.5 py-2 text-left transition hover:border-[var(--accent)] hover:bg-[rgba(var(--accent-rgb),0.12)]"
                  >
                    <div className="font-[var(--font-display)] text-xs font-bold text-[#F4F2EC]">
                      {p.label}
                    </div>
                    <div className="font-[var(--font-mono)] text-[10px] text-[#F4F2EC]/45">
                      {p.tag}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden border border-white/12 bg-black">
                <img
                  src="/images/custom-build.jpg"
                  alt="TUGON-X Özel Kablolama ve PC Montaj"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050506] via-transparent to-transparent" />
                <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 border border-[var(--diag)]/45 bg-black/88 px-3 py-1.5 font-[var(--font-mono)] text-[9px] text-[var(--diag)] sm:right-auto sm:left-4 sm:text-[10px]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>ÜCRETSİZ MONTAJ + BIOS + XMP/EXPO + 2 SAAT OCCT</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Configurator Workbench */}
      <section className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6">
        {/* Mode Switcher */}
        <div className="mb-8 grid grid-cols-1 gap-px border border-white/12 bg-white/12 sm:grid-cols-3">
          {[
            {
              id: 'SIFIR' as BuildMode,
              code: 'MOD 01',
              title: 'Tamamen Sıfır Parçalar',
              desc: '24 Ay Resmi Distribütör Garantili Kapalı Kutu',
            },
            {
              id: 'HIBRIT' as BuildMode,
              code: 'MOD 02 // ÖNERİLEN',
              title: 'Akıllı Hibrit F/P',
              desc: 'Sıfır Kasa/SSD/RAM + 12-Nokta Testli GPU & CPU',
            },
            {
              id: '2EL' as BuildMode,
              code: 'MOD 03',
              title: 'Tamamı Testli 2. El',
              desc: 'Maksimum FPS / Minimum Bütçe • 6 Ay TUGON-X Garantili',
            },
          ].map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`p-5 text-left transition ${
                  active
                    ? 'bg-[rgba(var(--accent-rgb),0.16)]'
                    : 'bg-[#08080B]/95 hover:bg-[#0E0F14]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-[var(--accent-soft)]">
                    {m.code}
                  </span>
                  {active && <CheckCircle2 className="h-4.5 w-4.5 text-[var(--accent)]" />}
                </div>
                <div className="mt-1.5 font-[var(--font-display)] text-base font-bold text-[#F4F2EC]">
                  {m.title}
                </div>
                <p className="mt-1 text-xs text-[#F4F2EC]/55">{m.desc}</p>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Live Component Architecture Matrix */}
          <div className="space-y-6 lg:col-span-7 xl:col-span-8">
            {PART_SECTIONS.map(({ key, code, title, icon: Icon }) => {
              const list = builderCatalog[key] ?? [];
              const activeId = summary.picked[key].id;

              return (
                <div key={key} className="monolith-plate p-5 sm:p-6">
                  <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3.5">
                    <div className="flex items-center gap-3">
                      <span className="font-[var(--font-poster)] text-2xl font-bold text-[var(--accent)]">
                        {code}
                      </span>
                      <Icon className="h-4 w-4 text-[#F4F2EC]/60" />
                      <h2 className="font-[var(--font-display)] text-base font-bold text-[#F4F2EC]">
                        {title}
                      </h2>
                    </div>
                    <span className="font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/45">
                      {mode === 'HIBRIT' && (key === 'gpu' || key === 'cpu')
                        ? 'TESTLİ 2. EL'
                        : mode === '2EL'
                          ? 'TESTLİ 2. EL'
                          : 'SIFIR'}
                    </span>
                  </div>

                  {list.length === 0 ? (
                    <div className="border border-white/10 bg-black/45 px-4 py-6 text-center font-[var(--font-mono)] text-xs text-[#F4F2EC]/50">
                      Bu kategoride şu an listelenmiş parça yok — WhatsApp’tan özel tedarik
                      sorabilirsiniz.
                    </div>
                  ) : (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {list.map((opt) => {
                      const isOut = opt.inStock === false;
                      const isSelected = !isOut && activeId === opt.id;
                      const price = getOptionPrice(key, opt);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={isOut}
                          onClick={() => setSelected((prev) => ({ ...prev, [key]: opt.id }))}
                          className={`flex flex-col justify-between border p-3.5 text-left transition ${
                            isOut
                              ? 'cursor-not-allowed border-red-500/25 bg-red-950/15 opacity-60'
                              : isSelected
                                ? 'border-[var(--accent)] bg-[rgba(var(--accent-rgb),0.14)]'
                                : 'border-white/10 bg-black/55 hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className={`font-[var(--font-display)] text-sm font-bold ${
                                isOut ? 'text-[#F4F2EC]/55 line-through' : 'text-[#F4F2EC]'
                              }`}
                            >
                              {opt.label}
                            </span>
                            {isOut ? (
                              <span className="inline-flex shrink-0 items-center gap-1 border border-red-500/60 bg-red-500/15 px-1.5 py-0.5 font-[var(--font-mono)] text-[9px] font-bold text-red-300">
                                <Ban className="h-2.5 w-2.5" />
                                TÜKENDİ
                              </span>
                            ) : (
                              isSelected && (
                                <Check className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                              )
                            )}
                          </div>
                          <p className="mt-1 text-[11px] text-[#F4F2EC]/55">{opt.sublabel}</p>
                          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 font-[var(--font-mono)] text-xs">
                            <span className="text-[#F4F2EC]/40">{opt.watts}W</span>
                            <span
                              className={`font-semibold ${
                                isOut ? 'text-[#F4F2EC]/35 line-through' : 'text-[var(--accent-soft)]'
                              }`}
                            >
                              {formatTRY(price)}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right: Sticky Live Architectural Telemetry & Checkout Dossier */}
          <div className="lg:col-span-5 xl:col-span-4">
            <div className="monolith-surface sticky top-28 p-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-[var(--accent-soft)]">
                    CANLI MİMARİ ÖZETİ
                  </span>
                  <h3 className="mt-0.5 font-[var(--font-display)] text-xl font-bold text-white">
                    {modeLabel}
                  </h3>
                </div>
                {summary.hasOutOfStock ? (
                  <span className="border border-red-500/55 bg-red-500/15 px-2.5 py-1 font-[var(--font-mono)] text-[10px] font-semibold text-red-300">
                    STOK EKSİK
                  </span>
                ) : (
                  <span className="border border-[var(--diag)]/45 bg-[var(--diag)]/12 px-2.5 py-1 font-[var(--font-mono)] text-[10px] font-semibold text-[var(--diag)]">
                    UYUMLU ✓
                  </span>
                )}
              </div>

              {/* Radial Performance Index + Power Telemetry */}
              <div className="mt-5 flex items-center gap-5 border border-white/10 bg-black/55 p-4">
                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                  <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r={gaugeRadius}
                      fill="none"
                      stroke="rgba(244,242,236,0.1)"
                      strokeWidth="6"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r={gaugeRadius}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="6"
                      strokeDasharray={gaugeCirc}
                      strokeDashoffset={gaugeOffset}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <div className="font-[var(--font-poster)] text-2xl leading-none font-bold text-white">
                      {summary.perfIndex}
                    </div>
                    <div className="font-[var(--font-mono)] text-[8px] tracking-widest text-[#F4F2EC]/50">
                      GÜÇ SKORU
                    </div>
                  </div>
                </div>

                <div className="flex-1 space-y-2.5">
                  <div>
                    <div className="flex items-center gap-1 font-[var(--font-mono)] text-[9px] tracking-[0.18em] text-[#F4F2EC]/45">
                      <Zap className="h-3 w-3 text-[var(--accent)]" />
                      <span>TAHMİNİ TÜKETİM</span>
                    </div>
                    <div className="font-[var(--font-poster)] text-2xl leading-tight font-bold text-white">
                      ~{summary.totalWatts}W
                    </div>
                  </div>
                  <div>
                    <div className="font-[var(--font-mono)] text-[9px] tracking-[0.18em] text-[#F4F2EC]/45">
                      ÖNERİLEN PSU
                    </div>
                    <div className="font-[var(--font-mono)] text-xs font-semibold text-[var(--diag)]">
                      {summary.recommendedPsu}
                    </div>
                  </div>
                </div>
              </div>

              {/* Picked summary list */}
              <div className="mt-5 divide-y divide-white/[0.07] border border-white/10 bg-black/45 px-3.5 text-xs">
                {[
                  ['CPU', summary.picked.cpu.label],
                  ['GPU', summary.picked.gpu.label],
                  ['Anakart', summary.picked.motherboard.label],
                  ['RAM', summary.picked.ram.label],
                  ['SSD', summary.picked.storage.label],
                  ['Kasa/PSU', summary.picked.cooling.label],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-start justify-between gap-3 py-2">
                    <span className="shrink-0 font-[var(--font-mono)] text-[10px] text-[#F4F2EC]/45">
                      {k}
                    </span>
                    <span className="text-right font-medium text-[#F4F2EC]">{v}</span>
                  </div>
                ))}
              </div>

              {/* Dynamic FPS Gauges */}
              <div className="mt-5 space-y-3 border border-white/10 bg-black/55 p-4">
                <p className="font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-[#F4F2EC]/50">
                  TAHMİNİ OYUN &amp; RENDER TELEMETRİSİ
                </p>
                {[
                  {
                    name: 'Valorant (1080p)',
                    val: `${summary.valorantFps}+ FPS`,
                    pct: Math.min(100, summary.valorantFps / 7),
                  },
                  {
                    name: 'Counter-Strike 2',
                    val: `${summary.cs2Fps}+ FPS`,
                    pct: Math.min(100, summary.cs2Fps / 5.2),
                  },
                  {
                    name: 'Cyberpunk 2077 (High)',
                    val: `${summary.cyberpunkFps} FPS`,
                    pct: Math.min(100, summary.cyberpunkFps / 1.5),
                  },
                  {
                    name: 'Render / Kurgu Endeksi',
                    val: `${summary.renderScore} / 100`,
                    pct: summary.renderScore,
                  },
                ].map((bar) => (
                  <div key={bar.name}>
                    <div className="mb-1 flex justify-between text-[11px]">
                      <span className="text-[#F4F2EC]/60">{bar.name}</span>
                      <span className="font-[var(--font-mono)] font-semibold text-white">
                        {bar.val}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden bg-white/10">
                      <div
                        style={{ width: `${bar.pct}%` }}
                        className="h-full bg-gradient-to-r from-[var(--accent)] to-[var(--diag)] transition-all duration-500"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Pricing & Checkout */}
              <div className="mt-6 border-t border-white/10 pt-5">
                {summary.savings > 0 && (
                  <div className="mb-2.5 inline-flex items-center gap-1.5 border border-[var(--diag)]/35 bg-[var(--diag)]/10 px-3 py-1 font-[var(--font-mono)] text-[10px] font-semibold text-[var(--diag)]">
                    SIFIRA GÖRE TASARRUF: {formatTRY(summary.savings)}
                  </div>
                )}

                <div className="flex items-baseline justify-between">
                  <span className="font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/50">
                    TAHMİNİ TOPLAM
                  </span>
                  <span className="font-[var(--font-poster)] text-4xl font-bold text-white">
                    {formatTRY(summary.totalPrice)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#F4F2EC]/45">
                  Montaj, BIOS güncelleme, sürücü &amp; 2 saat OCCT stres testi dahildir.
                </p>

                <div className="mt-5 space-y-2.5">
                  <button
                    type="button"
                    disabled={summary.hasOutOfStock}
                    onClick={handleAddBuildToCart}
                    className="clip-notch-tr flex w-full items-center justify-center gap-2 bg-[var(--accent)] px-5 py-3.5 font-[var(--font-poster)] text-base font-bold tracking-[0.16em] text-[#050506] transition hover:bg-[#F4F2EC] disabled:cursor-not-allowed disabled:bg-white/15 disabled:text-[#F4F2EC]/45"
                  >
                    {summary.hasOutOfStock ? (
                      <>
                        <Ban className="h-4.5 w-4.5" />
                        <span>STOKTA OLMAYAN PARÇA VAR</span>
                      </>
                    ) : addedFeedback ? (
                      <>
                        <Check className="h-4.5 w-4.5" />
                        <span>SEPETE EKLENDİ!</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4.5 w-4.5" />
                        <span>ÖZEL SİSTEMİ SEPETE EKLE</span>
                      </>
                    )}
                  </button>

                  <a
                    href={directWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 border border-[#25D366]/45 bg-[#25D366]/10 px-5 py-3 font-[var(--font-poster)] text-sm font-bold tracking-[0.16em] text-[#4ADE80] transition hover:bg-[#25D366] hover:text-[#041A0D]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>DİREKT WHATSAPP’TAN FİYAT AL</span>
                  </a>
                </div>

                <p className="mt-4 flex items-center gap-1.5 text-[10px] text-[#F4F2EC]/45">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--diag)]" />
                  <span>{specLine}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
