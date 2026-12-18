import React, { useState } from 'react';
import {
  Activity,
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  Fan,
  Flame,
  Gauge,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Thermometer,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  THERMAL_PACKAGES,
  ThermalPackage,
} from '../data/siteData';
import { useCart } from '../context/CartContext';

const DIAGNOSTIC_SUITE = [
  { name: 'FurMark 2', role: 'GPU Tam Yük & Hotspot Stresi' },
  { name: 'OCCT Pro', role: 'CPU, VRM, VRAM & Güç Kaynağı Kararlılığı' },
  { name: '3DMark Time Spy', role: 'Gerçek Oyun Motoru Grafik Skoru' },
  { name: 'MemTest86', role: 'RAM Bellek Bit-Hata Tarama' },
  { name: 'CrystalDiskInfo', role: 'NVMe / SSD SMART & Sağlık Raporu' },
  { name: 'HWInfo64', role: 'Milisaniyelik Sensör & Voltaj Loglama' },
  { name: 'Cinebench R24', role: 'Çok Çekirdek Termal Dayanıklılık' },
  { name: 'MATS / MODS', role: 'Ekran Kartı VRAM Kanal Teşhisi' },
];

export const TestCarePage: React.FC = () => {
  const { addItem, openDrawer } = useCart();
  const [slider, setSlider] = useState(100);
  const [addedId, setAddedId] = useState<string | null>(null);

  const ratio = slider / 100;
  const gpuTemp = Math.round(91 - ratio * 28);
  const hotspotTemp = Math.round(107 - ratio * 33);
  const fanRpm = Math.round(3450 - ratio * 1800);
  const noiseDb = Math.round(52 - ratio * 18);
  const fpsStability = Math.round(74 + ratio * 25);

  const handleAddPackage = (pkg: ThermalPackage) => {
    addItem({
      id: pkg.id,
      code: pkg.code,
      name: pkg.title,
      badge: 'SERVİS PAKETİ',
      specSummary: `${pkg.subtitle} (${pkg.duration})`,
      price: pkg.price,
      image: '/images/thermal-lab.jpg',
    });
    setAddedId(pkg.id);
    window.setTimeout(() => setAddedId(null), 1500);
    openDrawer();
  };

  return (
    <div className="min-h-screen pt-24 pb-20 sm:pt-28 lg:pt-36">
      {/* Header */}
      <section className="relative border-b border-white/10 pb-14">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="font-[var(--font-mono)] text-[11px] font-semibold tracking-[0.26em] text-[var(--accent-soft)]">
                05 // TUGON-X TERMAL &amp; EKSPERTİZ LABORATUVARI
              </span>
              <h1 className="mt-2.5 font-[var(--font-display)] text-[26px] leading-[1.08] font-extrabold tracking-tight text-[#F4F2EC] sm:text-4xl lg:text-5xl">
                Isıyı Düşür, <span className="text-molten">2. El Riskini Sıfırla.</span>
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#F4F2EC]/60 sm:text-base">
                Sıradan beyaz silikon macun değil — endüstriyel{' '}
                <strong className="text-white">Honeywell PTM7950</strong>, Arctic MX-6 ve doğru
                mikron ölçülü 15W/mK termal pedlerle GPU, kasa ve laptoplarınızı fabrika serinliğine
                döndürüyoruz. Ayrıca Kayseri’de 2. el sistem/ekran kartı almadan önce tarafsız{' '}
                <strong className="text-white">12-nokta ekspertiz</strong> hizmeti veriyoruz.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden border border-white/12 bg-black">
                <img
                  src="/images/thermal-lab.jpg"
                  alt="TUGON-X Termal Bakım ve Stres Testi Tezgahı"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050506] via-transparent to-transparent" />
                <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 border border-[var(--diag)]/45 bg-black/88 px-3 py-1.5 font-[var(--font-mono)] text-[9px] text-[var(--diag)] sm:right-auto sm:left-4 sm:text-[10px]">
                  <Activity className="h-3.5 w-3.5 shrink-0" />
                  <span>ÖNCESİ / SONRASI TEST RAPORU ZORUNLU</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Before / After Thermal Telemetry Bench */}
      <section className="mx-auto max-w-[1440px] px-4 pt-14 sm:px-6">
        <div className="monolith-surface p-6 sm:p-9">
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-center">
            <div>
              <span className="font-[var(--font-mono)] text-[10px] font-semibold tracking-[0.24em] text-[var(--accent-soft)]">
                İNTERAKTİF TERMAL SİMÜLATÖR // RTX 3080 &amp; GAMING LAPTOP VERİSİ
              </span>
              <h2 className="mt-1.5 font-[var(--font-display)] text-xl font-bold text-[#F4F2EC] sm:text-3xl">
                Bakım Öncesi vs. TUGON-X Bakım Sonrası Farkı Gör
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSlider(0)}
                className={`border px-3.5 py-2 font-[var(--font-mono)] text-[11px] font-semibold transition ${
                  slider < 30
                    ? 'border-[#FF3B00] bg-[#FF3B00] text-[#050506]'
                    : 'border-white/15 bg-black/60 text-[#F4F2EC]/60 hover:text-white'
                }`}
              >
                BAKIM ÖNCESİ (91°C)
              </button>
              <button
                type="button"
                onClick={() => setSlider(100)}
                className={`border px-3.5 py-2 font-[var(--font-mono)] text-[11px] font-semibold transition ${
                  slider > 70
                    ? 'border-[var(--diag)] bg-[var(--diag)] text-[#050506]'
                    : 'border-white/15 bg-black/60 text-[#F4F2EC]/60 hover:text-white'
                }`}
              >
                TUGON-X SONRASI (63°C)
              </button>
            </div>
          </div>

          <div className="mt-6 border border-white/10 bg-black/60 p-5">
            <div className="mb-3 flex justify-between font-[var(--font-mono)] text-[10px] tracking-wider">
              <span className="text-[#FF3B00]">KURUMUŞ MACUN • TIKANMIŞ BLOK</span>
              <span className="text-[var(--diag)]">PTM7950 + 15W/mK PED + TEMİZ HAVA AKIŞI</span>
            </div>
            <div className="relative flex h-6 items-center">
              <div className="h-2 w-full bg-gradient-to-r from-[#FF3B00] via-[#FF8A00] to-[#00E599]" />
              <input
                type="range"
                min={0}
                max={100}
                value={slider}
                onChange={(e) => setSlider(Number(e.target.value))}
                aria-label="Bakım Öncesi ve Sonrası Karşılaştırma"
                className="tugon-slider absolute inset-0 h-full w-full cursor-pointer"
              />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-px border border-white/10 bg-white/10 lg:grid-cols-5">
              {[
                {
                  icon: Thermometer,
                  label: 'GPU / CPU Çekirdek',
                  value: `${gpuTemp}°C`,
                  good: gpuTemp < 72,
                },
                {
                  icon: Flame,
                  label: 'Hotspot (En Sıcak Nokta)',
                  value: `${hotspotTemp}°C`,
                  good: hotspotTemp < 85,
                },
                {
                  icon: Fan,
                  label: 'Fan Devri (RPM)',
                  value: `${fanRpm} RPM`,
                  good: fanRpm < 2100,
                },
                {
                  icon: Gauge,
                  label: 'Akustik Gürültü',
                  value: `${noiseDb} dBA`,
                  good: noiseDb < 40,
                },
                {
                  icon: Activity,
                  label: 'FPS %1 Low Stabilite',
                  value: `%${fpsStability}`,
                  good: fpsStability > 90,
                },
              ].map(({ icon: Icon, label, value, good }) => (
                <div key={label} className="bg-[#08080B] p-4">
                  <Icon
                    className={`h-4 w-4 ${good ? 'text-[var(--diag)]' : 'text-[var(--accent)]'}`}
                  />
                  <div
                    className={`mt-2 font-[var(--font-poster)] text-3xl font-bold ${
                      good ? 'text-[var(--diag)]' : 'text-[#FF3B00]'
                    }`}
                  >
                    {value}
                  </div>
                  <div className="mt-1 font-[var(--font-mono)] text-[10px] text-[#F4F2EC]/50">
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Thermal & Expertise Service Packages */}
      <section className="mx-auto max-w-[1440px] px-4 pt-16 sm:px-6">
        <div className="mb-10">
          <span className="font-[var(--font-mono)] text-[11px] font-semibold tracking-[0.26em] text-[var(--accent-soft)]">
            // ŞEFFAF SERVİS PAKETLERİ
          </span>
          <h2 className="mt-2 font-[var(--font-display)] text-2xl font-extrabold text-[#F4F2EC] sm:text-3xl">
            Bakım &amp; Ekspertiz Paketlerimiz
          </h2>
          <p className="mt-2 text-sm text-[#F4F2EC]/55">
            İstediğin paketi sepete ekleyebilir veya doğrudan WhatsApp’tan aynı gün randevu
            alabilirsin.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {THERMAL_PACKAGES.map((pkg) => {
            const added = addedId === pkg.id;
            return (
              <div
                key={pkg.id}
                className="monolith-surface flex flex-col justify-between p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                    <span className="border border-[var(--accent)]/45 bg-[rgba(var(--accent-rgb),0.14)] px-2.5 py-1 font-[var(--font-mono)] text-[10px] font-semibold tracking-wider text-[var(--accent-soft)]">
                      {pkg.tag}
                    </span>
                    <span className="inline-flex items-center gap-1 font-[var(--font-mono)] text-[11px] text-[#F4F2EC]/55">
                      <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
                      {pkg.duration}
                    </span>
                  </div>

                  <h3 className="mt-4 font-[var(--font-display)] text-xl font-bold text-[#F4F2EC]">
                    {pkg.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#F4F2EC]/55">{pkg.subtitle}</p>

                  <div className="mt-5 border-y border-white/10 py-4">
                    <span className="font-[var(--font-poster)] text-4xl font-bold text-white">
                      {pkg.priceLabel}
                    </span>
                    <span className="ml-2 font-[var(--font-mono)] text-[10px] text-[#F4F2EC]/45">
                      BAŞLANGIÇ / TEK CİHAZ
                    </span>
                  </div>

                  <ul className="mt-5 space-y-3">
                    {pkg.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-xs text-[#F4F2EC]/75">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--diag)]" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => handleAddPackage(pkg)}
                    className={`clip-notch-tr flex w-full items-center justify-center gap-2 px-4 py-3 font-[var(--font-poster)] text-sm font-bold tracking-[0.16em] transition ${
                      added
                        ? 'bg-[#00E599] text-[#050506]'
                        : 'bg-[var(--accent)] text-[#050506] hover:bg-[#F4F2EC]'
                    }`}
                  >
                    {added ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>SEPETE EKLENDİ</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4" />
                        <span>SEPETE EKLE ({pkg.priceLabel})</span>
                      </>
                    )}
                  </button>

                  <a
                    href={buildWhatsAppUrl(
                      `Merhaba TUGON-X! "${pkg.title}" (${pkg.priceLabel}) hizmeti için Kayseri randevusu almak istiyorum.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 border border-[#25D366]/40 bg-[#25D366]/10 px-4 py-2.5 font-[var(--font-poster)] text-sm font-bold tracking-[0.14em] text-[#4ADE80] transition hover:bg-[#25D366] hover:text-[#041A0D]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WHATSAPP RANDEVU AL</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Diagnostic Software Matrix */}
      <section className="mx-auto max-w-[1440px] px-4 pt-20 sm:px-6">
        <div className="monolith-plate p-7 sm:p-9">
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 font-[var(--font-mono)] text-[11px] font-semibold tracking-[0.22em] text-[var(--diag)]">
                <ShieldCheck className="h-4 w-4" />
                <span>TEST ALTYAPIMIZ</span>
              </span>
              <h2 className="mt-2 font-[var(--font-display)] text-2xl font-bold text-[#F4F2EC] sm:text-3xl">
                Laboratuvarımızda Kullandığımız Test Yazılımları
              </h2>
            </div>
            <Cpu className="hidden h-7 w-7 text-[var(--accent)] sm:block" />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {DIAGNOSTIC_SUITE.map((tool) => (
              <div
                key={tool.name}
                className="bg-[#08080B] p-4 transition hover:bg-[#0F1016]"
              >
                <div className="font-[var(--font-mono)] text-sm font-semibold text-[var(--accent-soft)]">
                  {tool.name}
                </div>
                <div className="mt-1 text-xs text-[#F4F2EC]/55">{tool.role}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
