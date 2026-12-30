import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Instagram, Menu, MessageCircle, Phone, ShoppingBag, X } from 'lucide-react';
import { TugonLogo } from './TugonLogo';
import { useCart } from '../context/CartContext';
import {
  ENGINE_META,
  ENGINE_ORDER,
  useEngineMode,
} from '../context/ThemeModeContext';
import { BRAND, buildWhatsAppUrl } from '../data/siteData';

const NAV_LINKS = [
  { to: '/', code: '01', label: 'Ana Sayfa' },
  { to: '/magaza', code: '02', label: 'Mağaza' },
  { to: '/alim-satim', code: '03', label: 'Alım & Takas' },
  { to: '/test-bakim', code: '04', label: 'Termal Lab' },
  { to: '/tamir', code: '05', label: 'Tamir' },
  { to: '/iletisim', code: '06', label: 'İletişim' },
];

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [clockText, setClockText] = useState('');
  const { totalCount, openDrawer } = useCart();
  const { mode, setMode, cycleMode } = useEngineMode();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        now.toLocaleTimeString('tr-TR', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    updateClock();
    const id = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(id);
  }, []);

  const quickWhatsApp = buildWhatsAppUrl(
    'Merhaba TUGON-X BİLGİSAYAR, bilgi ve fiyat teklifi almak istiyorum.'
  );

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          scrolled
            ? 'border-b border-[var(--hairline)] bg-[var(--surface-0)]/94 lg:bg-[var(--surface-0)]/86 lg:backdrop-blur-xl'
            : 'border-b border-white/[0.06] bg-gradient-to-b from-[#050507]/95 via-[#050507]/60 to-transparent'
        }`}
      >
        {/* Ultra-thin Swiss Lab Telemetry Rail (Desktop) */}
        <div className="hidden border-b border-white/[0.06] bg-black/50 lg:block">
          <div className="mx-auto flex h-8 max-w-[1440px] items-center justify-between px-6 font-mono text-[10px] tracking-[0.2em] text-[#F4F2EC]/55">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-2 text-[#F4F2EC]/85">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-radar absolute inline-flex h-full w-full rounded-full bg-[var(--diag)]" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--diag)]" />
                </span>
                KAYSERİ LAB AKTİF
              </span>
              <span className="text-white/15">/</span>
              <span>38°43&apos;N 35°29&apos;E</span>
              <span className="text-white/15">/</span>
              <span className="text-[#F4F2EC]/75">KYS {clockText}</span>
            </div>

            <div className="flex items-center gap-4">
              {/* 4-Color Machined Hardware Engine Switcher */}
              <div className="flex items-center gap-1">
                <span className="mr-1 text-[#F4F2EC]/40">TEMA:</span>
                {ENGINE_ORDER.map((key) => {
                  const meta = ENGINE_META[key];
                  const active = mode === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setMode(key)}
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 transition ${
                        active
                          ? 'bg-[var(--accent)] font-semibold text-[#050506]'
                          : 'text-[#F4F2EC]/60 hover:text-white'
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

              <span className="text-white/15">/</span>
              <a
                href={BRAND.phoneHref}
                className="font-semibold text-[var(--accent-soft)] transition hover:text-white"
              >
                {BRAND.phoneDisplay}
              </a>
            </div>
          </div>
        </div>

        {/* Main Architectural Masthead */}
        <div className="mx-auto flex h-[66px] max-w-[1440px] items-center justify-between gap-2 px-3 sm:h-[70px] sm:gap-3 sm:px-6">
          <Link to="/" className="min-w-0 shrink" aria-label="TUGON-X BİLGİSAYAR Ana Sayfa">
            <TugonLogo />
          </Link>

          {/* Desktop Indexed Navigation */}
          <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Ana Menü">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `group relative flex items-baseline gap-1.5 px-3.5 py-2.5 transition ${
                    isActive ? 'text-white' : 'text-[#F4F2EC]/55 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`font-mono text-[9px] transition ${
                        isActive
                          ? 'text-[var(--accent)]'
                          : 'text-[#F4F2EC]/30 group-hover:text-[var(--accent)]'
                      }`}
                    >
                      {item.code}
                    </span>
                    <span className="font-sans text-[13px] font-medium tracking-wide">
                      {item.label}
                    </span>
                    {isActive && (
                      <motion.span
                        layoutId="tugon-active-nav"
                        className="absolute right-3.5 bottom-0.5 left-3.5 h-[1.5px] bg-[var(--accent)] shadow-[0_0_12px_var(--accent)]"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right Industrial Action Cluster */}
          <div className="flex items-center gap-2">
            {/* Quick One-Tap Theme Cycle Button on Mobile & Tablet */}
            <button
              type="button"
              onClick={cycleMode}
              title="Renk Temasını Değiştir"
              aria-label="Renk Temasını Değiştir"
              className="inline-flex h-10 items-center gap-1.5 border border-white/15 bg-white/[0.04] px-2.5 font-mono text-[10px] tracking-wider text-[#F4F2EC] transition active:scale-95 lg:hidden"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: ENGINE_META[mode].hex,
                  boxShadow: `0 0 10px ${ENGINE_META[mode].hex}`,
                }}
              />
              <span className="hidden sm:inline">{ENGINE_META[mode].short}</span>
            </button>

            <a
              href={BRAND.phoneHref}
              className="hidden items-center gap-2 border border-white/12 bg-white/[0.02] px-3 py-2 font-mono text-[11px] font-medium text-[#F4F2EC]/85 transition hover:border-[var(--accent)] hover:text-white md:inline-flex"
            >
              <Phone className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>{BRAND.phoneDisplay}</span>
            </a>

            {/* Cart Trigger */}
            <button
              type="button"
              onClick={openDrawer}
              data-cursor="SEPET"
              className="clip-notch-tr relative inline-flex h-10 items-center gap-2 border border-[var(--accent)]/65 bg-[rgba(var(--accent-rgb),0.14)] px-3.5 font-poster text-sm font-bold tracking-[0.14em] text-white transition hover:bg-[var(--accent)] hover:text-[#050506] sm:px-4"
              aria-label="Sepeti Aç"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">SEPET</span>
              <span
                className={`flex h-5 min-w-5 items-center justify-center px-1 font-mono text-[10px] font-semibold ${
                  totalCount > 0 ? 'bg-[#F4F2EC] text-[#050506]' : 'bg-white/15 text-white'
                }`}
              >
                {totalCount}
              </span>
            </button>

            {BRAND.instagramUrl && (
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TUGON-X Instagram"
                title={`Instagram (${BRAND.instagramHandle})`}
                className="hidden h-10 w-10 items-center justify-center border border-white/15 bg-white/[0.03] text-[#F4F2EC]/80 transition hover:border-[#E1306C]/70 hover:bg-[#E1306C]/15 hover:text-[#F472B6] sm:inline-flex"
              >
                <Instagram className="h-4 w-4" />
              </a>
            )}

            <a
              href={quickWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-10 items-center gap-1.5 border border-[#25D366]/40 bg-[#25D366]/10 px-3 font-poster text-sm font-bold tracking-[0.14em] text-[#4ADE80] transition hover:bg-[#25D366] hover:text-[#04180C] sm:inline-flex"
            >
              <MessageCircle className="h-4 w-4" />
              <span className="hidden 2xl:inline">WHATSAPP</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center border border-white/15 bg-white/[0.04] text-[#F4F2EC] transition hover:border-[var(--accent)] xl:hidden"
              aria-label="Menüyü Aç/Kapat"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-Height Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{ paddingBottom: 'max(2rem, env(safe-area-inset-bottom))' }}
            className="fixed inset-x-0 top-[66px] bottom-0 z-[55] overflow-y-auto border-t border-white/10 bg-[#050507]/98 px-5 py-6 sm:top-[70px] lg:top-[104px] xl:hidden"
          >
            {/* 4-Color Theme Grid for Mobile */}
            <div className="mb-6 border-b border-white/10 pb-5">
              <span className="mb-2.5 block font-mono text-[10px] tracking-[0.22em] text-[#F4F2EC]/50">
                RENK &amp; MOTOR TEMASI SEÇ
              </span>
              <div className="grid grid-cols-2 gap-2">
                {ENGINE_ORDER.map((key) => {
                  const meta = ENGINE_META[key];
                  const active = mode === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setMode(key)}
                      className={`flex items-center gap-2 border px-3 py-2.5 font-mono text-[11px] font-semibold transition ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[#050506]'
                          : 'border-white/15 bg-white/[0.03] text-[#F4F2EC]/80'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor: active ? '#050506' : meta.hex,
                          boxShadow: active ? 'none' : `0 0 10px ${meta.hex}`,
                        }}
                      />
                      <span>{meta.short}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="divide-y divide-white/[0.08]">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-baseline justify-between py-3.5 transition ${
                      isActive ? 'text-[var(--accent)]' : 'text-[#F4F2EC] hover:text-[var(--accent)]'
                    }`
                  }
                >
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-xs text-[#F4F2EC]/40">
                      {item.code}
                    </span>
                    <span className="font-display text-xl font-bold">
                      {item.label}
                    </span>
                  </div>
                  <span className="font-mono text-sm">↗</span>
                </NavLink>
              ))}
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3 pt-4">
              <a
                href={BRAND.phoneHref}
                className="flex items-center justify-center gap-2 border border-white/15 bg-white/[0.04] py-3.5 font-mono text-xs font-semibold text-white"
              >
                <Phone className="h-4 w-4 text-[var(--accent)]" />
                <span>{BRAND.phoneDisplay}</span>
              </a>
              <a
                href={quickWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-[#25D366] py-3.5 font-poster text-sm font-bold tracking-[0.14em] text-[#051B0E]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WHATSAPP YAZ</span>
              </a>
              {BRAND.instagramUrl && (
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="col-span-2 flex items-center justify-center gap-2 border border-[#E1306C]/45 bg-[#E1306C]/12 py-3 font-poster text-xs font-bold tracking-[0.16em] text-white transition hover:bg-[#E1306C]"
                >
                  <Instagram className="h-4 w-4 text-[#F472B6]" />
                  <span>INSTAGRAM ({BRAND.instagramHandle})</span>
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
