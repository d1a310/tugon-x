import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Gauge,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  ShoppingBag,
  Wrench,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { ProductModal } from '../components/ProductModal';
import { ThermalSplitCompare } from '../components/ThermalSplitCompare';
import { LiveOscilloscope } from '../components/LiveOscilloscope';
import { ENGINE_META, ENGINE_ORDER, useEngineMode } from '../context/ThemeModeContext';
import {
  BRAND,
  buildWhatsAppUrl,
  StoreProduct,
  TEST_PROTOCOL_STEPS,
  TESTIMONIALS,
} from '../data/siteData';
import { useStore } from '../context/StoreContext';

const HERO_HOTSPOTS = [
  {
    id: 'gpu',
    x: '44%',
    y: '62%',
    tag: 'GPU CORE',
    title: 'RTX 5080 16GB GDDR7',
    metric: '61°C FULL LOAD',
  },
  {
    id: 'cpu',
    x: '46%',
    y: '41%',
    tag: '3D V-CACHE',
    title: 'RYZEN 7 9800X3D',
    metric: '5.20 GHz LOCKED',
  },
  {
    id: 'aio',
    x: '43%',
    y: '22%',
    tag: 'THERMAL LAB',
    title: '360MM STEALTH AIO',
    metric: 'PTM7950 • 34 dBA',
  },
  {
    id: 'chassis',
    x: '61%',
    y: '46%',
    tag: 'CHASSIS AIRFLOW',
    title: 'ANODİZE ÇELİK ŞASİ',
    metric: 'ÖRGÜ KABLOLAMA • 0 HATA',
  },
];

const FOUR_CHAMBERS = [
  {
    to: '/toplama-pc',
    code: '01',
    tag: 'ÖZEL MONTAJ',
    title: 'Sıfır & 2. El Toplama PC',
    desc: 'Bütçene ve oyunlarına göre darboğazsız, fabrika kablolamalı ve 2 saat OCCT stres testinden geçmiş özel sistemler.',
    image: '/images/custom-build.jpg',
    icon: Cpu,
    cta: 'SİHİRBAZI AÇ',
    stat: 'SIFIR • HİBRİT • TESTLİ 2. EL',
  },
  {
    to: '/alim-satim',
    code: '02',
    tag: 'NAKİT & TAKAS',
    title: 'Alım, Satım & Takas',
    desc: 'Mevcut bilgisayar, ekran kartı veya laptopunu gerçek piyasa değerinde anında nakit alıyor ya da üst modele takaslıyoruz.',
    image: '/images/hardware-trade.jpg',
    icon: RefreshCw,
    cta: 'DEĞERLEME AL',
    stat: '20 DK TEST • ANINDA FAST',
  },
  {
    to: '/test-bakim',
    code: '03',
    tag: 'TERMAL LAB',
    title: 'Stres Testi & Bakım',
    desc: 'Honeywell PTM7950 faz değişimli macun, GPU 15W/mK ped revizyonu ve 2. el alım öncesi tarafsız 12-nokta ekspertiz.',
    image: '/images/thermal-lab.jpg',
    icon: Gauge,
    cta: 'PAKETLERİ GÖR',
    stat: 'ORT. -18°C SERİNLİK',
  },
  {
    to: '/tamir',
    code: '04',
    tag: 'MİKRO-LEHİMLEME',
    title: 'Kart Seviyesi Tamir',
    desc: 'Stereo mikroskop, termal kamera ve BGA istasyonu ile görüntü yok, VRAM, kısa devre ve sıvı teması nokta atışı onarım.',
    image: '/images/repair-bench.jpg',
    icon: Wrench,
    cta: 'TEŞHİS ASİSTANI',
    stat: '6 AY SERVİS GARANTİSİ',
  },
];

const MARQUEE_TOKENS = [
  'NVIDIA RTX 5080 / 4070 SUPER',
  'AMD RYZEN 9000 X3D',
  'HONEYWELL PTM7950 LAB',
  'OCCT + FURMARK 0 HATA',
  'KAYSERİ ELDEN TESLİM',
  'ANINDA NAKİT & TAKAS',
  'STEREO MİKROSKOP TAMİR',
  '81 İLE KORUMALI KARGO',
];

const TRUST_METRICS = [
  { value: '1.400+', label: 'TESLİM EDİLEN & TESTLİ SİSTEM' },
  { value: '12-NOKTA', label: 'ZORUNLU EKSPERTİZ PROTOKOLÜ' },
  { value: '-18°C', label: 'ORTALAMA TERMAL DÜŞÜŞ' },
  { value: '%100', label: 'ŞEFFAF RAPOR & KAYSERİ GÜVENİ' },
];

export const HomePage: React.FC = () => {
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);
  const [vitrinFilter, setVitrinFilter] = useState<'ALL' | 'SIFIR' | '2EL'>('ALL');
  const [activeHotspot, setActiveHotspot] = useState<string>('gpu');
  const [activeChamber, setActiveChamber] = useState<number>(0);
  const [activeStage, setActiveStage] = useState<number>(1);
  const { mode: engineMode, setMode: setEngineMode } = useEngineMode();
  const { products, loading } = useStore();

  // 3D magnetic tilt physics for Hero Sculptural Rig
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const smoothTiltX = useSpring(tiltX, { stiffness: 160, damping: 22 });
  const smoothTiltY = useSpring(tiltY, { stiffness: 160, damping: 22 });
  const rotateY = useTransform(smoothTiltX, [-0.5, 0.5], [-8, 8]);
  const rotateX = useTransform(smoothTiltY, [-0.5, 0.5], [6, -6]);

  const handleRigMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.innerWidth < 1024) return;
    const rect = e.currentTarget.getBoundingClientRect();
    tiltX.set((e.clientX - rect.left) / rect.width - 0.5);
    tiltY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleRigLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const featuredList = (() => {
    if (vitrinFilter === 'SIFIR') {
      return products.filter((p) => p.condition === 'SIFIR').slice(0, 5);
    }
    if (vitrinFilter === '2EL') {
      return products.filter((p) => p.condition !== 'SIFIR').slice(0, 5);
    }
    const flagged = products.filter((p) => p.featured);
    return (flagged.length > 0 ? flagged : products).slice(0, 5);
  })();

  const currentStage = TEST_PROTOCOL_STEPS[activeStage];

  return (
    <div className="relative">
      {/* =================================================================== */}
      {/* MOVEMENT I — MONUMENTAL SPATIAL HERO (3D SCULPTURAL RIG + HOTSPOTS) */}
      {/* =================================================================== */}
      <section className="relative flex min-h-[clamp(640px,100svh,980px)] flex-col justify-between overflow-hidden pt-24 pb-0 sm:pt-28 lg:pt-32">
        {/* Giant Background Architectural Ghost Wordmark */}
        <div
          className="pointer-events-none absolute inset-x-0 top-[22%] z-0 overflow-hidden text-center select-none"
          aria-hidden="true"
        >
          <div className="text-stroke-ghost font-display text-[clamp(4rem,15vw,14rem)] leading-[0.84] font-extrabold tracking-[-0.04em] whitespace-nowrap">
            TUGON—X
          </div>
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-4 py-8 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Monumental Swiss Editorial Stack */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-2.5 border border-white/15 bg-black/70 px-3 py-1.5 font-mono text-[10px] tracking-[0.2em] text-[#F4F2EC]/85">
                  <span className="h-1.5 w-1.5 bg-[var(--accent)]" />
                  <span>FIG. 01 // KAYSERİ LAB</span>
                </div>

                {/* Live 4-Color Hardware Theme Switcher (Desktop & Mobile Instant Access) */}
                <div className="inline-flex flex-wrap items-center gap-1 border border-white/15 bg-black/75 p-1 font-mono text-[9px] tracking-[0.14em]">
                  {ENGINE_ORDER.map((k) => {
                    const meta = ENGINE_META[k];
                    const active = engineMode === k;
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setEngineMode(k)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 transition ${
                          active
                            ? 'bg-[var(--accent)] font-semibold text-[#050506]'
                            : 'text-[#F4F2EC]/65 hover:text-white'
                        }`}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{
                            backgroundColor: active ? '#050506' : meta.hex,
                            boxShadow: active ? 'none' : `0 0 8px ${meta.hex}`,
                          }}
                        />
                        <span>{meta.short}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <h1 className="mt-5 font-display text-[clamp(1.8rem,8vw,3.75rem)] leading-[1.03] font-bold tracking-[-0.025em]">
                <span className="text-titanium block">DONANIMDA</span>
                <span className="text-molten block">MÜHENDİSLİK</span>
                <span className="text-titanium block">ANITI.</span>
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#F4F2EC]/65 sm:mt-5 sm:text-[15px]">
                Sıfır ve 12-nokta testli 2. el toplama bilgisayar, şeffaf alım-satım &amp; takas,
                PTM7950 termal bakım ve kart seviyesi tamir. Beğendiğin donanımı{' '}
                <strong className="font-semibold text-[#F4F2EC]">sepete ekle</strong>, tek tıkla
                WhatsApp’tan Kayseri ekibimize ilet.
              </p>

              {/* Razor Architectural CTA Strip */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-8 sm:gap-3">
                <Link
                  to="/magaza"
                  data-cursor="KEŞFET"
                  className="clip-blade accent-glow group inline-flex items-center gap-2 bg-[var(--accent)] px-4 py-3 font-poster text-xs font-bold tracking-[0.08em] text-[#050506] transition hover:bg-[#F4F2EC] sm:gap-2.5 sm:px-6 sm:py-3.5 sm:text-sm sm:tracking-[0.12em]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>MAĞAZAYA GİR</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  to="/toplama-pc"
                  data-cursor="TOPLA"
                  className="clip-notch-tr inline-flex items-center gap-2 border border-white/20 bg-black/55 px-4 py-3 font-poster text-xs font-bold tracking-[0.08em] text-[#F4F2EC] transition hover:border-[var(--accent)] hover:bg-[rgba(var(--accent-rgb),0.14)] sm:px-5 sm:py-3.5 sm:text-sm sm:tracking-[0.12em]"
                >
                  <Cpu className="h-4 w-4 text-[var(--accent)]" />
                  <span>PC SİHİRBAZI</span>
                </Link>

                <a
                  href={buildWhatsAppUrl(
                    'Merhaba TUGON-X BİLGİSAYAR! Sistem toplama / alım-satım / servis için bilgi almak istiyorum.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-[#25D366]/40 bg-[#25D366]/10 px-4 py-3 font-poster text-xs font-bold tracking-[0.08em] text-[#4ADE80] transition hover:bg-[#25D366] hover:text-[#04180C] sm:px-5 sm:py-3.5 sm:text-sm sm:tracking-[0.12em]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WHATSAPP</span>
                </a>
              </div>
            </motion.div>

            {/* Right Sculptural 3D Magnetic Parallax Rig + Interactive Hardware Pins */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              onMouseMove={handleRigMove}
              onMouseLeave={handleRigLeave}
              style={{ perspective: 1200 }}
              className="relative lg:col-span-6"
            >
              <motion.div
                style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
                className="relative"
              >
                {/* Floating Studio Rig fused seamlessly into the WebGL Void */}
                <div className="overflow-hidden border border-white/12 bg-[#060608] shadow-[0_40px_110px_rgba(0,0,0,0.92)]">
                  <div className="relative">
                    <img
                      src="/images/hero-rig.jpg"
                      alt="TUGON-X APEX RTX 5080 Özel Toplama Sistem"
                      className="aspect-[16/11] w-full object-cover"
                    />
                    {/* Atmospheric Edge Fusion */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050506]/85 via-transparent to-[#050506]/35" />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050506]/45 via-transparent to-[#050506]/35" />

                    {/* Precision Corner Hairlines */}
                    <span className="pointer-events-none absolute top-3 left-3 h-5 w-5 border-t-2 border-l-2 border-[var(--accent)]" />
                    <span className="pointer-events-none absolute top-3 right-3 h-5 w-5 border-t-2 border-r-2 border-[var(--accent)]" />
                    <span className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b-2 border-l-2 border-[var(--accent)]" />
                    <span className="pointer-events-none absolute right-3 bottom-3 h-5 w-5 border-r-2 border-b-2 border-[var(--accent)]" />

                    {/* Interactive Hardware Hotspots directly on the PC */}
                    {HERO_HOTSPOTS.map((spot) => {
                      const active = activeHotspot === spot.id;
                      return (
                        <button
                          key={spot.id}
                          type="button"
                          onMouseEnter={() => setActiveHotspot(spot.id)}
                          onClick={() => setActiveHotspot(spot.id)}
                          style={{ left: spot.x, top: spot.y }}
                          className="group absolute z-20 -translate-x-1/2 -translate-y-1/2"
                          aria-label={spot.title}
                        >
                          <span className="relative flex h-6 w-6 items-center justify-center">
                            <span
                              className={`absolute inline-flex h-full w-full rounded-full ${
                                active ? 'animate-radar bg-[var(--accent)]' : 'bg-white/25'
                              }`}
                            />
                            <span
                              className={`relative h-2.5 w-2.5 border ${
                                active
                                  ? 'border-[#050506] bg-[var(--accent)]'
                                  : 'border-white bg-black/80'
                              }`}
                            />
                          </span>
                        </button>
                      );
                    })}

                    {/* Active Hotspot Architectural Readout Box */}
                    {HERO_HOTSPOTS.filter((s) => s.id === activeHotspot).map((spot) => (
                      <motion.div
                        key={spot.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute top-3 right-3 z-20 max-w-[60%] border border-[var(--accent)]/60 bg-black/88 px-2.5 py-2 sm:top-5 sm:right-5 sm:max-w-none sm:px-3.5 sm:py-2.5"
                      >
                        <div className="truncate font-mono text-[8px] tracking-[0.18em] text-[var(--accent-soft)] sm:text-[9px]">
                          {spot.tag} // CANLI NOKTA
                        </div>
                        <div className="mt-0.5 truncate font-display text-[11px] font-bold text-white sm:text-sm">
                          {spot.title}
                        </div>
                        <div className="mt-0.5 truncate font-mono text-[9px] text-[var(--diag)] sm:text-[10px]">
                          {spot.metric}
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Dedicated Non-Overlapping Bottom Rig Identification Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/12 bg-[#08080B] px-4 py-3 sm:px-5 sm:py-3.5">
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-[8px] tracking-[0.22em] text-[var(--accent-soft)] sm:text-[9px]">
                        AMİRAL GEMİSİ // TGX-PC01
                      </div>
                      <div className="truncate font-display text-xs font-bold text-white sm:text-sm">
                        TUGON-X APEX RTX 5080 • 9800X3D
                      </div>
                    </div>
                    <Link
                      to="/magaza"
                      className="inline-flex shrink-0 items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-3 py-1.5 font-poster text-xs font-bold tracking-[0.14em] text-[#050506] transition hover:bg-[#F4F2EC] sm:px-3.5"
                    >
                      <span>STOKLARI GÖR</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Full-Width Architectural Telemetry Strip */}
        <div className="relative z-10 border-y border-white/10 bg-black/75 backdrop-blur-md">
          <div className="overflow-hidden py-3.5">
            <div className="animate-marquee-slow flex items-center gap-10">
              {[...MARQUEE_TOKENS, ...MARQUEE_TOKENS].map((tok, idx) => (
                <div
                  key={`${tok}-${idx}`}
                  className="flex items-center gap-10 font-mono text-[11px] tracking-[0.24em] text-[#F4F2EC]/65"
                >
                  <span className="whitespace-nowrap">{tok}</span>
                  <span className="h-1.5 w-1.5 bg-[var(--accent)]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* MOVEMENT II — ARCHITECTURAL BONE-WHITE LAB MANIFESTO & SPLIT CURTAIN */}
      {/* =================================================================== */}
      <section className="bone-sheet bg-bone-grid relative z-10 border-b border-[#0A0A0D]/15 py-16 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          {/* Editorial Manifesto Header */}
          <div className="grid grid-cols-1 gap-6 border-b border-[#0A0A0D]/15 pb-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.22em] text-[var(--accent-on-light)] sm:text-[11px]">
                <span>FIG. 02</span>
                <span>//</span>
                <span>MÜHENDİSLİK MANİFESTOSU</span>
              </div>
              <h2 className="mt-3 font-display text-[26px] leading-[1.06] font-extrabold tracking-[-0.025em] text-[#0A0A0D] sm:text-4xl lg:text-[46px]">
                “ÇALIŞIYOR” DEMEYİZ.
                <span className="block text-[var(--accent-on-light)]">ÖLÇER, KANITLARIZ.</span>
              </h2>
            </div>

            <div className="lg:col-span-4">
              <p className="text-sm leading-relaxed text-[#0A0A0D]/75">
                Kayseri’de ister sıfır amiral gemisi kasa topla, ister 2. el ekran kartı al, ister
                ısınan laptopunu getir — TUGON-X tezgahından çıkan her donanım{' '}
                <strong className="font-bold text-[#0A0A0D]">
                  mikroskobik denetim, PTM7950 termal optimizasyon ve dijital stres raporu
                </strong>{' '}
                ile teslim edilir.
              </p>
            </div>
          </div>

          {/* 4 Towering Swiss Typographic Metrics */}
          <div className="grid grid-cols-2 divide-x divide-y divide-[#0A0A0D]/15 border-b border-[#0A0A0D]/15 lg:grid-cols-4 lg:divide-y-0">
            {TRUST_METRICS.map((m, i) => (
              <motion.div
                key={m.label}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.06 }}
                className="px-4 py-6 sm:px-7 sm:py-8"
              >
                <div className="font-poster text-2xl leading-none font-bold tracking-tight text-[#0A0A0D] sm:text-4xl lg:text-5xl">
                  {m.value}
                </div>
                <div className="mt-2 font-mono text-[9px] font-semibold tracking-[0.14em] text-[#0A0A0D]/60 sm:text-[10px]">
                  {m.label}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Interactive Drag-to-Compare Thermal Curtain */}
          <div className="mt-14">
            <ThermalSplitCompare />
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* MOVEMENT III — THE FOUR CHAMBERS (KINETIC EXPANDING BLADES)          */}
      {/* =================================================================== */}
      <section className="relative z-10 border-b border-white/10 bg-[#050507]/82 py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="font-mono text-[11px] font-semibold tracking-[0.26em] text-[var(--accent-soft)]">
                FIG. 03 // DÖRT DİSİPLİN — TEK LABORATUVAR
              </span>
              <h2 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-[#F4F2EC] sm:text-4xl lg:text-[42px]">
                Hizmet <span className="text-molten">Odalarını Keşfet.</span>
              </h2>
            </div>
            <p className="max-w-md font-mono text-xs leading-relaxed text-[#F4F2EC]/55">
              Üzerine gelerek her donanım disiplinini genişlet — sistem toplama, anında nakit alım,
              termal revizyon veya mikro-lehimleme tamirine doğrudan geç.
            </p>
          </div>

          {/* Interactive Kinetic Expanding Blades */}
          <div className="flex flex-col gap-3 lg:h-[500px] lg:flex-row">
            {FOUR_CHAMBERS.map((chamber, idx) => {
              const Icon = chamber.icon;
              const isOpen = activeChamber === idx;
              return (
                <div
                  key={chamber.to}
                  onMouseEnter={() => setActiveChamber(idx)}
                  onClick={() => setActiveChamber(idx)}
                  className={`group relative overflow-hidden border transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isOpen
                      ? 'border-[var(--accent)]/70 lg:flex-[2.4]'
                      : 'border-white/12 lg:flex-[0.85] lg:hover:border-white/30'
                  } min-h-[250px] sm:min-h-[280px] lg:min-h-0`}
                >
                  {/* Full-bleed Studio Photo */}
                  <img
                    src={chamber.image}
                    alt={chamber.title}
                    loading="lazy"
                    className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${
                      isOpen ? 'scale-105 brightness-75' : 'scale-100 brightness-[0.38] grayscale-[40%]'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050506] via-[#050506]/55 to-black/30" />

                  {/* Blade Content */}
                  <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-7">
                    {/* Top Row: Index Number + Icon */}
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-poster text-4xl leading-none font-extrabold text-[var(--accent)]">
                          {chamber.code}
                        </span>
                        <div className="mt-1 font-mono text-[10px] tracking-[0.22em] text-[#F4F2EC]/70">
                          {chamber.tag}
                        </div>
                      </div>
                      <div
                        className={`flex h-10 w-10 items-center justify-center border transition ${
                          isOpen
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[#050506]'
                            : 'border-white/20 bg-black/60 text-[#F4F2EC]'
                        }`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                    </div>

                    {/* Bottom Copy + Action */}
                    <div>
                      <div className="mb-2 inline-block border border-white/15 bg-black/75 px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-[var(--diag)]">
                        {chamber.stat}
                      </div>

                      <h3 className="font-display text-xl font-extrabold text-[#F4F2EC] sm:text-2xl">
                        {chamber.title}
                      </h3>

                      <p
                        className={`mt-2.5 max-w-md text-xs leading-relaxed text-[#F4F2EC]/75 transition-all duration-500 sm:text-sm ${
                          isOpen
                            ? 'max-h-32 opacity-100'
                            : 'max-h-24 opacity-80 lg:max-h-0 lg:overflow-hidden lg:opacity-0'
                        }`}
                      >
                        {chamber.desc}
                      </p>

                      <Link
                        to={chamber.to}
                        data-cursor="AÇ"
                        className="clip-notch-tr mt-5 inline-flex items-center gap-2.5 bg-[var(--accent)] px-5 py-2.5 font-poster text-sm font-bold tracking-[0.16em] text-[#050506] transition hover:bg-[#F4F2EC]"
                      >
                        <span>{chamber.cta}</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* MOVEMENT IV — ASYMMETRIC SHOWROOM EXHIBITION (CART -> WHATSAPP)      */}
      {/* =================================================================== */}
      <section className="relative z-10 border-b border-white/10 py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
            <div>
              <span className="font-mono text-[11px] font-semibold tracking-[0.26em] text-[var(--accent-soft)]">
                FIG. 04 // CANLI ENVANTER &amp; SERGİ
              </span>
              <h2 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-[#F4F2EC] sm:text-4xl lg:text-[42px]">
                Sepete Ekle, <span className="text-molten">WhatsApp’tan Teslim Al.</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'ALL', label: 'AMİRAL VİTRİN' },
                { id: 'SIFIR', label: 'SIFIR STOK' },
                { id: '2EL', label: 'TESTLİ 2. EL & HİBRİT' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setVitrinFilter(tab.id as 'ALL' | 'SIFIR' | '2EL')}
                  className={`border px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.16em] transition ${
                    vitrinFilter === tab.id
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[#050506]'
                      : 'border-white/15 bg-black/50 text-[#F4F2EC]/65 hover:border-white/35 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Asymmetric Editorial Grid: Item #0 spans 2 columns as Wide Specimen */}
          {loading && products.length === 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((n) => (
                <div
                  key={n}
                  className="monolith-plate h-[400px] animate-pulse p-5"
                  aria-hidden="true"
                >
                  <div className="h-48 w-full bg-white/[0.04]" />
                  <div className="mt-5 h-4 w-1/3 bg-white/[0.06]" />
                  <div className="mt-3 h-6 w-2/3 bg-white/[0.08]" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="monolith-plate mt-10 p-8 text-center sm:p-10">
              <p className="font-mono text-[10px] tracking-[0.22em] text-[var(--accent-soft)]">
                KAYSERİ CANLI STOK // GÜNCELLENİYOR
              </p>
              <p className="mt-2 font-display text-xl font-bold text-[#F4F2EC]">
                Yeni Vitrin Sistemleri &amp; Donanımlar Ekleniyor
              </p>
              <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-[#F4F2EC]/60 sm:text-sm">
                Bütçene göre özel sistem toplamak için PC Sihirbazı’nı kullanabilir veya anlık
                Kayseri mağaza stokları için WhatsApp’tan hemen sorabilirsin.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  to="/toplama-pc"
                  className="clip-notch-tr inline-flex items-center gap-2 bg-[var(--accent)] px-5 py-3 font-poster text-xs font-bold tracking-[0.12em] text-[#050506] transition hover:bg-[#F4F2EC] sm:text-sm"
                >
                  <Cpu className="h-4 w-4" />
                  <span>PC SİHİRBAZI İLE TOPLA</span>
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    'Merhaba TUGON-X BİLGİSAYAR! Kayseri mağazanızdaki güncel hazır sistem ve donanım stokları hakkında bilgi alabilir miyim?'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#25D366] px-5 py-3 font-poster text-xs font-bold tracking-[0.12em] text-[#041A0D] transition hover:bg-[#2EE372] sm:text-sm"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WHATSAPP’TAN STOK SOR</span>
                </a>
              </div>
            </div>
          ) : featuredList.length === 0 ? (
            <div className="monolith-plate mt-10 p-10 text-center">
              <p className="font-display text-lg font-bold text-[#F4F2EC]">
                Bu vitrin filtresinde şu an listelenen ürün yok
              </p>
              <button
                type="button"
                onClick={() => setVitrinFilter('ALL')}
                className="mt-4 bg-[var(--accent)] px-5 py-2.5 font-poster text-sm font-bold tracking-[0.16em] text-[#050506] transition hover:bg-[#F4F2EC]"
              >
                TÜM VİTRİNİ GÖSTER
              </button>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featuredList.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  featuredWide={idx === 0}
                  onInspect={(p) => setSelectedProduct(p)}
                />
              ))}
            </div>
          )}

          {/* Full Catalog Architectural Strip */}
          <div className="monolith-plate mt-8 flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <div className="font-mono text-[10px] tracking-[0.22em] text-[var(--accent-soft)]">
                {products.length > 0
                  ? `KAYSERİ GÜNCEL ENVANTER // ${products.length} SEÇKİN DONANIM`
                  : 'KAYSERİ GÜNCEL ENVANTER // SIFIR & 2. EL DONANIM'}
              </div>
              <p className="mt-1 font-display text-lg font-bold text-[#F4F2EC]">
                Hazır sistemler, revizyonlu ekran kartları, oyuncu laptopları ve upgrade setleri.
              </p>
            </div>
            <Link
              to="/magaza"
              data-cursor="MAĞAZA"
              className="clip-notch-tr inline-flex shrink-0 items-center gap-2.5 bg-[#F4F2EC] px-6 py-3.5 font-poster text-sm font-bold tracking-[0.16em] text-[#050506] transition hover:bg-[var(--accent)]"
            >
              <span>
                {products.length > 0 ? `TÜM MAĞAZAYI AÇ (${products.length})` : 'MAĞAZAYA GİT'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* MOVEMENT V — INTERACTIVE 12-NOKTA LAB OSCILLOSCOPE CONSOLE           */}
      {/* =================================================================== */}
      <section className="relative z-10 border-b border-white/10 bg-[#050507]/84 py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="mb-12 max-w-2xl">
            <span className="font-mono text-[11px] font-semibold tracking-[0.26em] text-[var(--diag)]">
              FIG. 05 // CANLI LABORATUVAR OSİLOSKOBU
            </span>
            <h2 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-[#F4F2EC] sm:text-4xl lg:text-[42px]">
              6 Aşamalı <span className="text-molten">Mühendislik Protokolü.</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#F4F2EC]/60">
              Aşağıdaki test aşamalarından birini seç ve tezgahımızda uyguladığımız canlı sinyal
              analizini osiloskop monitöründe izle.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Interactive 6-Stage Selector */}
            <div className="divide-y divide-white/10 border border-white/12 bg-black/55 lg:col-span-6">
              {TEST_PROTOCOL_STEPS.map((step, idx) => {
                const active = activeStage === idx;
                return (
                  <button
                    key={step.code}
                    type="button"
                    onClick={() => setActiveStage(idx)}
                    data-cursor="TEST ET"
                    className={`group flex w-full items-start gap-4 p-4 text-left transition sm:p-5 ${
                      active
                        ? 'bg-[rgba(var(--accent-rgb),0.14)]'
                        : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <span
                      className={`font-poster text-3xl leading-none font-extrabold transition ${
                        active ? 'text-[var(--accent)]' : 'text-[#F4F2EC]/30 group-hover:text-white'
                      }`}
                    >
                      {step.code}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-[#F4F2EC] sm:text-base">
                          {step.title}
                        </h3>
                        <span
                          className={`border px-2 py-0.5 font-mono text-[9px] font-semibold tracking-wider ${
                            active
                              ? 'border-[var(--diag)]/50 bg-[var(--diag)]/12 text-[var(--diag)]'
                              : 'border-white/12 text-[#F4F2EC]/45'
                          }`}
                        >
                          {step.metric}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#F4F2EC]/55">
                        {step.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Real-Time 60FPS Canvas Oscilloscope */}
            <div className="lg:col-span-6">
              <LiveOscilloscope
                stageIndex={activeStage}
                stageCode={currentStage.code}
                stageTitle={currentStage.title}
                stageTool={currentStage.tool}
                stageMetric={currentStage.metric}
              />
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* MOVEMENT VI — KAYSERİ FIELD DELIVERY CERTIFICATES (REVIEWS)          */}
      {/* =================================================================== */}
      <section className="relative z-10 border-b border-white/10 py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-[11px] font-semibold tracking-[0.26em] text-[var(--accent-soft)]">
                FIG. 06 // SAHA TESLİMAT SERTİFİKALARI
              </span>
              <h2 className="mt-2.5 font-display text-2xl font-extrabold text-[#F4F2EC] sm:text-4xl lg:text-[42px]">
                Kayseri’de Güvenenler.
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 border border-white/12 bg-black/55 px-3.5 py-2 font-mono text-[11px] text-[#F4F2EC]/70">
              <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>TALAS • MELİKGAZİ • KOCASİNAN</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-px border border-white/12 bg-white/12 md:grid-cols-2">
            {TESTIMONIALS.map((t, i) => (
              <div
                key={t.name}
                className="flex flex-col justify-between bg-[#070709]/95 p-7 transition hover:bg-[#0D0D11]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5 font-mono text-[10px]">
                    <span className="text-[var(--accent-soft)]">
                      CERT // KYS-0{i + 1} — {t.tag}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[var(--diag)]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      ONAYLI TESLİMAT
                    </span>
                  </div>
                  <p className="mt-5 text-sm leading-relaxed text-[#F4F2EC]/80">“{t.quote}”</p>
                </div>

                <div className="mt-6 flex items-baseline justify-between pt-4">
                  <div className="font-display text-base font-bold text-white">
                    {t.name}
                  </div>
                  <div className="font-mono text-[10px] text-[#F4F2EC]/45">
                    {t.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* MOVEMENT VII — MONUMENTAL FINAL CONVERSION PORTAL                    */}
      {/* =================================================================== */}
      <section className="relative z-10 py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="relative overflow-hidden border border-[var(--accent)]/45 bg-gradient-to-br from-[rgba(var(--accent-rgb),0.14)] via-[#09090C]/95 to-[#050506]/95 p-8 sm:p-14">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="font-mono text-[11px] tracking-[0.28em] text-[var(--accent-soft)]">
                  FIG. 07 // KAYSERİ AYNI GÜN DESTEK &amp; DÜRÜST FİYAT
                </div>
                <h2 className="mt-3 font-display text-2xl leading-[1.08] font-extrabold text-[#F4F2EC] sm:text-4xl lg:text-[42px]">
                  Hayalindeki Sistemi Kurmaya veya Cihazını Kurtarmaya Hazır mısın?
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#F4F2EC]/65 sm:text-base">
                  Bütçeni, elindeki eski parçayı veya cihazındaki arızayı yaz — aynı dakika net
                  mühendislik yol haritası ve şeffaf fiyat çıkaralım.
                </p>
              </div>

              <div className="flex flex-col gap-3 lg:col-span-4">
                <a
                  href={buildWhatsAppUrl(
                    'Merhaba TUGON-X BİLGİSAYAR! Sistem toplama / alım-satım / teknik servis için yazıyorum.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="clip-blade flex items-center justify-center gap-2.5 bg-[#25D366] px-7 py-4 font-poster text-lg font-bold tracking-[0.16em] text-[#041A0D] transition hover:bg-[#2EE372]"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>WHATSAPP’TAN YAZ</span>
                </a>
                <a
                  href={BRAND.phoneHref}
                  className="clip-notch-tr flex items-center justify-center gap-2.5 border border-white/20 bg-black/60 px-7 py-4 font-mono text-sm font-semibold text-white transition hover:border-[var(--accent)] hover:bg-[rgba(var(--accent-rgb),0.16)]"
                >
                  <Phone className="h-4 w-4 text-[var(--accent)]" />
                  <span>{BRAND.phoneDisplay}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
};
