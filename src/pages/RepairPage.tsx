import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cpu,
  HardDrive,
  Laptop,
  MessageCircle,
  Microscope,
  Phone,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  BRAND,
  buildWhatsAppUrl,
  DiagnosticCase,
  REPAIR_DIAGNOSTICS,
} from '../data/siteData';

const DEVICES: ('Tümü' | DiagnosticCase['device'])[] = [
  'Tümü',
  'Masaüstü PC',
  'Laptop',
  'Ekran Kartı',
  'Anakart',
];

const REPAIR_CAPABILITIES = [
  {
    code: '01',
    icon: Microscope,
    title: 'Anakart & Güç Devresi Mikro-Lehimleme',
    items: [
      'Tetik almayan / kısa devreli masaüstü ve laptop anakartlar',
      'Sıvı teması sonrası ultrasonik temizlik & SMD yol çekimi',
      'Mosfet, şarj entegresi (BQ/ISL), Super I/O & Type-C PD değişimi',
    ],
  },
  {
    code: '02',
    icon: Cpu,
    title: 'Ekran Kartı (GPU) Onarım & BGA',
    items: [
      'Ekranda çizgi / artifact / Kod 43 veren GPU VRAM değişimi',
      'Görüntü vermeyen kartlarda VRM faz ve DrMOS onarımı',
      'Soğuk lehim / PCB pad kurtarma & tam yük stres testi',
    ],
  },
  {
    code: '03',
    icon: Laptop,
    title: 'Laptop Ekran, Menteşe, Kasa & Klavye',
    items: [
      '60Hz – 240Hz IPS / OLED orijinal kalite panel değişimi',
      'Kırık menteşe ve kopmuş kasa yuvalarında kalıcı çelik revizyon',
      'Klavye, batarya, hoparlör, DC Jack & şarj soketi yenileme',
    ],
  },
  {
    code: '04',
    icon: HardDrive,
    title: 'BIOS Programlama & Yazılım Kurtarma',
    items: [
      'Yarıda kalan BIOS güncellemesi sonrası EEPROM yeniden yazımı',
      'LGA işlemci soketinde eğilmiş pinlerin mikroskop altında düzeltilmesi',
      'Silinmiş / erişilemeyen disklerden veri kurtarma & temiz kurulum',
    ],
  },
];

export const RepairPage: React.FC = () => {
  const [deviceFilter, setDeviceFilter] = useState<'Tümü' | DiagnosticCase['device']>('Tümü');
  const [activeCase, setActiveCase] = useState<DiagnosticCase>(REPAIR_DIAGNOSTICS[0]);

  const filteredCases =
    deviceFilter === 'Tümü'
      ? REPAIR_DIAGNOSTICS
      : REPAIR_DIAGNOSTICS.filter((c) => c.device === deviceFilter);

  return (
    <div className="min-h-screen pt-24 pb-20 sm:pt-28 lg:pt-36">
      {/* Header */}
      <section className="relative border-b border-white/10 pb-14">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="font-[var(--font-mono)] text-[11px] font-semibold tracking-[0.26em] text-[var(--accent-soft)]">
                06 // KAYSERİ MİKRO-LEHİMLEME &amp; DONANIM TAMİR SERVİSİ
              </span>
              <h1 className="mt-2.5 font-[var(--font-display)] text-[26px] leading-[1.08] font-extrabold tracking-tight text-[#F4F2EC] sm:text-4xl lg:text-5xl">
                “Değişecek” Denileni{' '}
                <span className="text-molten">Kart Seviyesinde Kurtarırız.</span>
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#F4F2EC]/60 sm:text-base">
                Stereo mikroskop, termal kamera ve hassas rework ekipmanlarıyla anakart, ekran kartı
                ve laptop arızalarına ezbere parça değiştirmeden nokta atışı müdahale ediyoruz.{' '}
                <strong className="text-white">
                  Ön tespit şeffaftır, onayınız olmadan işlem yapılmaz.
                </strong>
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={buildWhatsAppUrl(
                    'Merhaba TUGON-X! Bilgisayar / ekran kartı / laptop tamiri için arıza kaydı oluşturmak istiyorum.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="clip-notch-tr inline-flex items-center gap-2 bg-[#25D366] px-6 py-3.5 font-[var(--font-poster)] text-sm font-bold tracking-[0.16em] text-[#041A0D] transition hover:bg-[#2EE372]"
                >
                  <MessageCircle className="h-4.5 w-4.5" />
                  <span>ACİL TAMİR WHATSAPP HATTI</span>
                </a>
                <a
                  href={BRAND.phoneHref}
                  className="inline-flex items-center gap-2 border border-white/18 bg-black/55 px-6 py-3.5 font-[var(--font-mono)] text-xs font-semibold text-white transition hover:border-[var(--accent)]"
                >
                  <Phone className="h-4 w-4 text-[var(--accent)]" />
                  <span>{BRAND.phoneDisplay}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden border border-white/12 bg-black">
                <img
                  src="/images/repair-bench.jpg"
                  alt="TUGON-X Mikro-Lehimleme ve Stereo Mikroskop Tamir Laboratuvarı"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050506] via-transparent to-transparent" />
                <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 border border-[var(--accent)]/55 bg-black/88 px-3 py-1.5 font-[var(--font-mono)] text-[9px] text-[var(--accent-soft)] sm:right-auto sm:left-4 sm:text-[10px]">
                  <Wrench className="h-3.5 w-3.5 shrink-0" />
                  <span>YAPILAN ONARIMLARA 6 AY SERVİS GARANTİSİ</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Fault Diagnostic Console */}
      <section className="mx-auto max-w-[1440px] px-4 pt-14 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <span className="font-[var(--font-mono)] text-[11px] font-semibold tracking-[0.26em] text-[var(--accent-soft)]">
              // İNTERAKTİF ARIZA TEŞHİS ASİSTANI
            </span>
            <h2 className="mt-2 font-[var(--font-display)] text-2xl font-extrabold text-[#F4F2EC] sm:text-3xl">
              Cihazındaki Sorunu Seç, Çözüm Yolunu Gör
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {DEVICES.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setDeviceFilter(d);
                  const next =
                    d === 'Tümü'
                      ? REPAIR_DIAGNOSTICS[0]
                      : REPAIR_DIAGNOSTICS.find((x) => x.device === d) ?? REPAIR_DIAGNOSTICS[0];
                  setActiveCase(next);
                }}
                className={`border px-3.5 py-2 font-[var(--font-mono)] text-[11px] font-semibold tracking-wider transition ${
                  deviceFilter === d
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[#050506]'
                    : 'border-white/12 bg-black/60 text-[#F4F2EC]/60 hover:text-white'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Symptom List */}
          <div className="divide-y divide-white/10 border border-white/12 bg-black/55 lg:col-span-5">
            {filteredCases.map((item) => {
              const selected = activeCase.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveCase(item)}
                  className={`w-full p-4 text-left transition sm:p-5 ${
                    selected
                      ? 'bg-[rgba(var(--accent-rgb),0.15)]'
                      : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <span className="font-[var(--font-mono)] text-[10px] font-semibold tracking-[0.2em] text-[var(--accent-soft)]">
                    {item.device.toUpperCase()}
                  </span>
                  <div className="mt-1 font-[var(--font-display)] text-sm font-bold text-[#F4F2EC]">
                    {item.symptom}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Live Diagnosis Readout */}
          <div className="monolith-surface p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
              <span className="border border-[var(--accent)]/45 bg-[rgba(var(--accent-rgb),0.14)] px-3 py-1 font-[var(--font-mono)] text-[11px] font-semibold text-[var(--accent-soft)]">
                {activeCase.device}
              </span>
              <span className="inline-flex items-center gap-1.5 font-[var(--font-mono)] text-xs text-[var(--diag)]">
                <Clock className="h-3.5 w-3.5" />
                <span>{activeCase.eta}</span>
              </span>
            </div>

            <h3 className="mt-4 font-[var(--font-display)] text-2xl font-bold text-[#F4F2EC]">
              {activeCase.symptom}
            </h3>

            <div className="mt-6">
              <h4 className="flex items-center gap-2 font-[var(--font-mono)] text-[10px] font-semibold tracking-[0.22em] text-[#F4F2EC]/55">
                <AlertTriangle className="h-4 w-4 text-[#D9A066]" />
                <span>OLASI TEKNİK NEDENLER</span>
              </h4>
              <ul className="mt-3 space-y-2">
                {activeCase.causes.map((c) => (
                  <li
                    key={c}
                    className="flex items-start gap-2.5 border border-white/10 bg-black/60 px-3.5 py-2.5 text-xs text-[#F4F2EC]/80"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[var(--accent)]" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border border-[var(--diag)]/30 bg-[var(--diag)]/[0.06] p-4">
              <h4 className="flex items-center gap-2 font-[var(--font-mono)] text-[10px] font-semibold tracking-[0.22em] text-[var(--diag)]">
                <CheckCircle2 className="h-4 w-4" />
                <span>TUGON-X LABORATUVAR ÇÖZÜM PROSEDÜRÜ</span>
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-[#F4F2EC]/85">{activeCase.solution}</p>
            </div>

            <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 font-[var(--font-mono)] text-xs text-[#F4F2EC]/75">
                <ShieldCheck className="h-4 w-4 text-[var(--accent)]" />
                <span>{activeCase.warranty}</span>
              </div>

              <a
                href={buildWhatsAppUrl(
                  `Merhaba TUGON-X Tamir Servisi! Cihazım (${activeCase.device}) için şu arızayı yaşıyorum: "${activeCase.symptom}". Kayseri’de ön arıza tespiti ve tahmini fiyat bilgisi alabilir miyim?`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="clip-notch-tr inline-flex w-full items-center justify-center gap-2 bg-[#25D366] px-5 py-3 font-[var(--font-poster)] text-sm font-bold tracking-[0.16em] text-[#041A0D] transition hover:bg-[#2EE372] sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" />
                <span>BU ARIZA İÇİN SERVİS KAYDI AÇ</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Lab Capabilities Architectural Matrix */}
      <section className="mx-auto max-w-[1440px] px-4 pt-20 sm:px-6">
        <div className="mb-10">
          <span className="font-[var(--font-mono)] text-[11px] font-semibold tracking-[0.26em] text-[var(--accent-soft)]">
            // TAMİR UZMANLIK ALANLARIMIZ
          </span>
          <h2 className="mt-2 font-[var(--font-display)] text-2xl font-extrabold text-[#F4F2EC] sm:text-3xl">
            Her Seviyede Profesyonel Onarım
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-px border border-white/12 bg-white/12 md:grid-cols-2">
          {REPAIR_CAPABILITIES.map(({ code, icon: Icon, title, items }) => (
            <div key={title} className="bg-[#070709]/95 p-7">
              <div className="flex items-center gap-3.5 border-b border-white/10 pb-4">
                <span className="font-[var(--font-poster)] text-3xl font-extrabold text-[var(--accent)]">
                  {code}
                </span>
                <Icon className="h-5 w-5 text-[#F4F2EC]/65" />
                <h3 className="font-[var(--font-display)] text-lg font-bold text-[#F4F2EC]">
                  {title}
                </h3>
              </div>
              <ul className="mt-5 space-y-2.5">
                {items.map((it) => (
                  <li key={it} className="flex items-start gap-2.5 text-xs text-[#F4F2EC]/75">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--diag)]" />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
