import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Clock,
  Instagram,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
} from 'lucide-react';
import { TugonLogo } from './TugonLogo';
import { BRAND, buildWhatsAppUrl } from '../data/siteData';

interface FooterProps {
  onReplayIntro: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onReplayIntro }) => {
  const waHref = buildWhatsAppUrl(
    'Merhaba TUGON-X BİLGİSAYAR! Hizmetleriniz hakkında bilgi almak istiyorum.'
  );

  return (
    <footer className="relative z-10 overflow-hidden border-t border-white/12 bg-[#040405] pt-20 pb-28 sm:pb-24">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent opacity-60" />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
        {/* Top Swiss Multi-Column Matrix */}
        <div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-14 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <TugonLogo />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#F4F2EC]/55">
              Kayseri’de 12-nokta test onaylı özel toplama bilgisayar, şeffaf donanım alım-satım
              &amp; takas, PTM7950 termal bakım, ekspertiz ve mikro-lehimleme kart tamiri
              laboratuvarı.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 border border-white/12 bg-white/[0.02] px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] text-[var(--diag)]">
              <span className="h-1.5 w-1.5 bg-[var(--diag)]" />
              <span>HER CİHAZ TEST RAPORU &amp; GARANTİ İLE TESLİM</span>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-mono text-[10px] font-semibold tracking-[0.26em] text-[#F4F2EC]/45">
              // İNDEKS
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F4F2EC]/70">
              {[
                { to: '/', label: '01 Ana Sayfa' },
                { to: '/magaza', label: '02 Mağaza' },
                { to: '/alim-satim', label: '03 Alım & Takas' },
                { to: '/test-bakim', label: '04 Termal Lab' },
                { to: '/tamir', label: '05 Tamir Servisi' },
                { to: '/iletisim', label: '06 İletişim' },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-1.5 font-mono text-xs transition hover:text-[var(--accent-soft)]"
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-mono text-[10px] font-semibold tracking-[0.26em] text-[#F4F2EC]/45">
              // DİSİPLİNLER
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#F4F2EC]/60">
              <li>Özel Toplama &amp; Hazır Gaming / Render PC</li>
              <li>Anında Nakit PC, Laptop &amp; Ekran Kartı Alımı</li>
              <li>Alım Öncesi Donanım Ekspertiz &amp; Stres Testi</li>
              <li>GPU Termal Ped &amp; Honeywell PTM7950 Revizyonu</li>
              <li>Anakart, GPU &amp; Laptop Mikro-Lehimleme Tamiri</li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-mono text-[10px] font-semibold tracking-[0.26em] text-[#F4F2EC]/45">
              // KAYSERİ DİREKT HAT
            </h3>
            <div className="mt-4 space-y-3 text-xs text-[#F4F2EC]/65">
              <a
                href={BRAND.phoneHref}
                className="flex items-center gap-2.5 font-poster text-2xl font-bold tracking-wider text-white transition hover:text-[var(--accent)]"
              >
                <Phone className="h-4 w-4 text-[var(--accent)]" />
                <span>{BRAND.phoneDisplay}</span>
              </a>

              <a
                href={BRAND.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group/addr flex items-start gap-2.5 leading-relaxed transition hover:text-white"
              >
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <span>
                  {BRAND.fullAddress}
                  <span className="mt-0.5 block font-mono text-[10px] tracking-[0.14em] text-[var(--accent-soft)] group-hover/addr:underline">
                    HARİTADA YOL TARİFİ →
                  </span>
                </span>
              </a>

              <div className="flex items-start gap-2.5 leading-relaxed">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <div>
                  <p>{BRAND.workingHours}</p>
                  <p className="text-[#F4F2EC]/45">{BRAND.sundayHours}</p>
                </div>
              </div>

              <div className="mt-3 flex flex-col gap-2">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="clip-notch-tr inline-flex w-full items-center justify-center gap-2 bg-[#25D366] px-4 py-3 font-poster text-sm font-bold tracking-[0.16em] text-[#04180C] transition hover:bg-[#2EE372]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WHATSAPP DİREKT HAT</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                {BRAND.instagramUrl && (
                  <a
                    href={BRAND.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 border border-white/15 bg-white/[0.03] px-4 py-2.5 font-poster text-xs font-bold tracking-[0.16em] text-[#F4F2EC] transition hover:border-[#E1306C]/70 hover:bg-[#E1306C]/15 hover:text-white"
                  >
                    <Instagram className="h-4 w-4 text-[#E1306C]" />
                    <span>{BRAND.instagramHandle ? `INSTAGRAM // ${BRAND.instagramHandle}` : 'INSTAGRAM'}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Monumental Edge-to-Edge Kinetic Footer Signature */}
        <div className="group relative my-6 overflow-hidden py-3 select-none sm:my-8 sm:py-4">
          <div className="text-center font-display text-[clamp(2.6rem,11.5vw,10.5rem)] leading-[0.88] font-extrabold tracking-[-0.04em] text-[#F4F2EC]/[0.06] transition-all duration-700 group-hover:text-[rgba(var(--accent-rgb),0.16)]">
            TUGON—X
          </div>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="border border-white/12 bg-[#040405]/92 px-3 py-1 font-mono text-[9px] tracking-[0.26em] text-[#F4F2EC]/70 sm:px-4 sm:py-1.5 sm:text-[10px] sm:tracking-[0.34em]">
              ATELIER OF SILICON // KAYSERİ
            </span>
          </div>
        </div>

        {/* Bottom Copyright + Intro Replay */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono text-[11px] text-[#F4F2EC]/45 sm:flex-row">
          <div className="flex flex-col items-center gap-1.5 text-center sm:items-start sm:text-left">
            <p>
              © {new Date().getFullYear()} <strong className="text-[#F4F2EC]">TUGON-X BİLGİSAYAR</strong>{' '}
              — KAYSERİ. TÜM HAKLARI SAKLIDIR.
            </p>
            <a
              href="https://www.esmora.com.tr/"
              target="_blank"
              rel="noopener"
              title="ESMORA Yazılım — Kayseri Web Tasarım ve Yazılım"
              className="group/esmora mt-1 inline-flex items-center gap-2 rounded-full border border-[#ff2a7a]/35 bg-[#ff2a7a]/[0.07] px-3 py-1 text-[10px] tracking-[0.12em] text-[#F4F2EC]/75 shadow-[0_0_20px_-6px_rgba(255,42,122,0.45)] transition duration-300 hover:border-[#ff2a7a]/80 hover:bg-[#ff2a7a]/[0.14] hover:shadow-[0_0_28px_-4px_rgba(255,42,122,0.75)]"
            >
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff2a7a] shadow-[0_0_8px_#ff2a7a]"
                aria-hidden="true"
              />
              <span className="text-[#F4F2EC]/65">Designed by</span>
              <span className="bg-gradient-to-r from-[#ff2a7a] via-[#ffd1e6] to-[#c084fc] bg-clip-text font-bold text-transparent drop-shadow-[0_0_10px_rgba(255,42,122,0.55)]">
                ESMORA Yazılım
              </span>
              <ArrowUpRight className="h-3 w-3 text-[#ff2a7a] transition duration-300 group-hover/esmora:translate-x-0.5 group-hover/esmora:-translate-y-0.5 group-hover/esmora:text-[#ffd1e6]" />
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/yonetim"
              className="inline-flex items-center gap-1.5 border border-white/12 bg-white/[0.02] px-3 py-1.5 text-[10px] tracking-[0.16em] text-[#F4F2EC]/55 transition hover:border-[var(--accent)] hover:text-white"
            >
              <Lock className="h-3 w-3" />
              <span>MAĞAZA YÖNETİMİ</span>
            </Link>

            <button
              type="button"
              onClick={onReplayIntro}
              className="inline-flex items-center gap-2 border border-white/15 bg-white/[0.03] px-3.5 py-1.5 text-[10px] tracking-[0.18em] text-[#F4F2EC]/75 transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#050506]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>AÇILIŞ SEKANSI TEKRAR İZLE</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
