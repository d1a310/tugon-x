import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ENGINE_META, useEngineMode } from '../context/ThemeModeContext';

interface MonolithIntroProps {
  visible: boolean;
  onComplete: () => void;
}

interface TraceDef {
  d: string;
  delay: number;
  secondary: boolean;
  node: [number, number];
}

// Desktop / Tablet Landscape SVG (viewBox 1000 x 600 -> center 500, 300)
const LANDSCAPE_TRACES: TraceDef[] = [
  { d: 'M 0 90 L 180 90 L 250 160 L 395 160 L 445 210 L 478 243', delay: 0.02, secondary: false, node: [180, 90] },
  { d: 'M 90 0 L 90 130 L 150 190 L 360 190 L 420 250 L 468 250', delay: 0.1, secondary: true, node: [360, 190] },
  { d: 'M 1000 90 L 820 90 L 750 160 L 605 160 L 555 210 L 522 243', delay: 0.04, secondary: false, node: [820, 90] },
  { d: 'M 910 0 L 910 130 L 850 190 L 640 190 L 580 250 L 532 250', delay: 0.12, secondary: true, node: [640, 190] },
  { d: 'M 0 510 L 180 510 L 250 440 L 395 440 L 445 390 L 478 357', delay: 0.06, secondary: false, node: [180, 510] },
  { d: 'M 90 600 L 90 470 L 150 410 L 360 410 L 420 350 L 468 350', delay: 0.14, secondary: true, node: [360, 410] },
  { d: 'M 1000 510 L 820 510 L 750 440 L 605 440 L 555 390 L 522 357', delay: 0.08, secondary: false, node: [820, 510] },
  { d: 'M 910 600 L 910 470 L 850 410 L 640 410 L 580 350 L 532 350', delay: 0.16, secondary: true, node: [640, 410] },
];

// Mobile Portrait SVG (viewBox 400 x 800 -> center 200, 400, every trace starts from visible phone edges!)
const PORTRAIT_TRACES: TraceDef[] = [
  { d: 'M 55 0 L 55 150 L 115 210 L 115 305 L 165 355', delay: 0.02, secondary: false, node: [115, 210] },
  { d: 'M 0 180 L 75 180 L 145 250 L 145 335 L 178 368', delay: 0.1, secondary: true, node: [75, 180] },
  { d: 'M 345 0 L 345 150 L 285 210 L 285 305 L 235 355', delay: 0.04, secondary: false, node: [285, 210] },
  { d: 'M 400 180 L 325 180 L 255 250 L 255 335 L 222 368', delay: 0.12, secondary: true, node: [325, 180] },
  { d: 'M 55 800 L 55 650 L 115 590 L 115 495 L 165 445', delay: 0.06, secondary: false, node: [115, 590] },
  { d: 'M 0 620 L 75 620 L 145 550 L 145 465 L 178 432', delay: 0.14, secondary: true, node: [75, 620] },
  { d: 'M 345 800 L 345 650 L 285 590 L 285 495 L 235 445', delay: 0.08, secondary: false, node: [285, 590] },
  { d: 'M 400 620 L 325 620 L 255 550 L 255 465 L 222 432', delay: 0.16, secondary: true, node: [325, 620] },
];

export const MonolithIntro: React.FC<MonolithIntroProps> = ({ visible, onComplete }) => {
  const { mode } = useEngineMode();
  const palette = ENGINE_META[mode];

  // Keep latest callback in a ref so parent re-renders (e.g. API fetches) NEVER restart the intro!
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [isPortrait, setIsPortrait] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerHeight > window.innerWidth : false
  );
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'charge' | 'ignite' | 'open'>('charge');

  useEffect(() => {
    const syncOrientation = () => {
      setIsPortrait(window.innerHeight > window.innerWidth);
    };
    syncOrientation();
    window.addEventListener('resize', syncOrientation, { passive: true });
    return () => window.removeEventListener('resize', syncOrientation);
  }, []);

  // Lock page scroll while intro covers viewport
  useEffect(() => {
    if (!visible) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [visible]);

  // Keyboard instant skip
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        onCompleteRef.current();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible]);

  // Rock-solid single-run intro sequence (depends ONLY on `visible` so nothing resets it mid-flight)
  useEffect(() => {
    if (!visible) return;
    setPhase('charge');
    setProgress(0);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setProgress(100);
      setPhase('ignite');
      const quick = window.setTimeout(() => onCompleteRef.current(), 520);
      return () => clearTimeout(quick);
    }

    const start = performance.now();
    const chargeDuration = 1380;
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const raw = Math.min(1, elapsed / chargeDuration);
      const eased = 1 - Math.pow(1 - raw, 3);
      setProgress(Math.round(eased * 100));
      if (elapsed < chargeDuration + 32) {
        raf = window.requestAnimationFrame(tick);
      } else {
        setProgress(100);
      }
    };
    raf = window.requestAnimationFrame(tick);

    const tIgnite = window.setTimeout(() => setPhase('ignite'), 560);
    const tOpen = window.setTimeout(() => setPhase('open'), 1560);
    const tDone = window.setTimeout(() => onCompleteRef.current(), 2280);

    return () => {
      window.cancelAnimationFrame(raf);
      [tIgnite, tOpen, tDone].forEach(clearTimeout);
    };
  }, [visible]);

  const isOpening = phase === 'open';
  const isIgnited = phase !== 'charge';
  const liveTemp = (88.5 - (progress / 100) * 27.5).toFixed(1);
  const activeTraces = isPortrait ? PORTRAIT_TRACES : LANDSCAPE_TRACES;

  const gridBgStyle: React.CSSProperties = {
    backgroundImage: `linear-gradient(to right, rgba(${palette.rgb.join(',')}, 0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(${palette.rgb.join(',')}, 0.065) 1px, transparent 1px)`,
    backgroundSize: isPortrait ? '48px 48px' : '64px 64px',
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="circuit-shutter-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={() => onCompleteRef.current()}
          className="fixed inset-0 z-[160] flex h-[100dvh] w-full cursor-pointer items-center justify-center overflow-hidden select-none touch-none"
          aria-label="TUGON-X Silikon Devre Açılış Sekansı"
        >
          {/* UPPER MACHINED STEEL CHASSIS SHUTTER (+1px overlap prevents 3x Retina hairline gap) */}
          <motion.div
            initial={{ y: '0%' }}
            animate={isOpening ? { y: '-104%' } : { y: '0%' }}
            transition={{ duration: 0.68, ease: [0.76, 0, 0.24, 1] }}
            style={{
              backgroundColor: palette.bgHex,
              ...gridBgStyle,
              willChange: 'transform',
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[calc(50%+1px)] overflow-hidden border-b border-white/12"
          >
            <div
              className="absolute inset-0"
              style={{
                background: `radial-gradient(ellipse 70% 85% at 50% 100%, rgba(${palette.rgb.join(',')}, 0.16), transparent 72%)`,
              }}
            />

            {/* Top Safe-Area Telemetry Bar */}
            <div
              style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
              className="relative z-10 flex items-center justify-between px-4 font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/65 sm:px-8 sm:tracking-[0.22em]"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: palette.hex,
                    boxShadow: `0 0 10px ${palette.hex}`,
                  }}
                />
                <span className="truncate text-[#F4F2EC]/90">TUGON-X // KAYSERİ</span>
                <span className="hidden text-white/20 sm:inline">/</span>
                <span className="hidden sm:inline">{palette.label}</span>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span className="hidden md:inline">
                  THERMAL:{' '}
                  <strong
                    style={{ color: progress >= 95 ? '#00E599' : palette.hex }}
                    className="font-semibold"
                  >
                    {liveTemp}°C
                  </strong>
                </span>
                <span className="font-semibold text-[#F4F2EC]">
                  {String(progress).padStart(2, '0')}%
                </span>
              </div>
            </div>
          </motion.div>

          {/* LOWER MACHINED STEEL CHASSIS SHUTTER */}
          <motion.div
            initial={{ y: '0%' }}
            animate={isOpening ? { y: '104%' } : { y: '0%' }}
            transition={{ duration: 0.68, ease: [0.76, 0, 0.24, 1] }}
            style={{
              backgroundColor: palette.bgHex,
              ...gridBgStyle,
              willChange: 'transform',
            }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[calc(50%+1px)] overflow-hidden border-t border-white/12"
          >
            <div
              className="absolute inset-0"
              style={{
                background: `radial-gradient(ellipse 70% 85% at 50% 0%, rgba(${palette.rgb.join(',')}, 0.16), transparent 72%)`,
              }}
            />

            {/* Bottom Safe-Area Registration + Integrated Skip Trigger (Zero Mobile Overlap) */}
            <div
              style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
              className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between border-t border-white/[0.08] px-4 pt-3.5 font-[var(--font-mono)] text-[10px] tracking-[0.16em] text-[#F4F2EC]/55 sm:px-8 sm:pt-4 sm:tracking-[0.2em]"
            >
              <span>38°43&apos;N 35°29&apos;E</span>
              <span className="hidden sm:inline">
                {progress >= 96
                  ? 'DEVRE ATEŞLENDİ • SİSTEM HAZIR'
                  : 'SİLİKON DEVRE KALİBRASYONU'}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCompleteRef.current();
                }}
                className="pointer-events-auto border border-white/25 bg-black/75 px-3 py-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#F4F2EC] transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#050506]"
              >
                ATLA
              </button>
            </div>
          </motion.div>

          {/* PORTRAIT & LANDSCAPE ADAPTIVE PCB LASER PATHWAYS (ZERO SVG FILTER — 100% iOS SAFARI SAFE) */}
          <motion.svg
            key={isPortrait ? 'pcb-portrait' : 'pcb-landscape'}
            viewBox={isPortrait ? '0 0 400 800' : '0 0 1000 600'}
            preserveAspectRatio="none"
            animate={isOpening ? { opacity: 0, scale: 1.05 } : { opacity: 1, scale: 1 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
            aria-hidden="true"
          >
            {activeTraces.map((tr, i) => {
              const strokeCol = tr.secondary ? palette.secondaryHex : palette.hex;
              return (
                <g key={i}>
                  {/* Permanent faint etched track */}
                  <path
                    d={tr.d}
                    fill="none"
                    stroke={strokeCol}
                    strokeOpacity={0.18}
                    strokeWidth="1.2"
                    vectorEffect="non-scaling-stroke"
                  />

                  {/* Soft wide dual-stroke halo (replaces buggy mobile feGaussianBlur filter!) */}
                  <motion.path
                    d={tr.d}
                    fill="none"
                    stroke={strokeCol}
                    strokeOpacity={0.35}
                    strokeWidth="5"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    initial={{ pathLength: 0, pathOffset: 0, opacity: 0 }}
                    animate={{
                      pathLength: [0, 0.34, 0.14],
                      pathOffset: [0, 0.66, 1],
                      opacity: [0, 1, 0.85],
                    }}
                    transition={{
                      duration: 0.9,
                      delay: tr.delay,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />

                  {/* Razor pure-white/accent laser core */}
                  <motion.path
                    d={tr.d}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    initial={{ pathLength: 0, pathOffset: 0, opacity: 0 }}
                    animate={{
                      pathLength: [0, 0.24, 0.1],
                      pathOffset: [0, 0.76, 1],
                      opacity: [0, 0.95, 0.7],
                    }}
                    transition={{
                      duration: 0.9,
                      delay: tr.delay,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />

                  {/* Solder via node flash */}
                  <motion.circle
                    cx={tr.node[0]}
                    cy={tr.node[1]}
                    r={isPortrait ? '3.5' : '3.5'}
                    fill={strokeCol}
                    initial={{ opacity: 0.2 }}
                    animate={{ opacity: [0.2, 1, 0.45] }}
                    transition={{ duration: 0.7, delay: 0.16 + i * 0.04 }}
                  />
                </g>
              );
            })}
          </motion.svg>

          {/* RAZOR HORIZONTAL IGNITION SEAM BEAM BETWEEN SHUTTERS */}
          <motion.div
            initial={{ scaleX: 0, opacity: 0.4 }}
            animate={
              isOpening
                ? { scaleX: 1.04, opacity: [1, 1, 0] }
                : { scaleX: Math.max(0.08, progress / 100), opacity: 0.95 }
            }
            transition={{ duration: isOpening ? 0.48 : 0.18, ease: 'easeOut' }}
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${palette.hex} 20%, #FFFFFF 50%, ${palette.hex} 80%, transparent 100%)`,
              boxShadow: `0 0 24px 2px rgba(${palette.rgb.join(',')}, 0.7)`,
              willChange: 'transform, opacity',
            }}
            className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-[2px] -translate-y-1/2"
          />

          {/* CENTER SILICON DIE CORE & BRAND LOCK (PURE GPU TRANSFORM — ZERO MOBILE REFLOW) */}
          <motion.div
            animate={isOpening ? { scale: 1.1, opacity: 0 } : { scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            style={{ willChange: 'transform, opacity' }}
            className="relative z-30 flex max-w-full flex-col items-center px-5 text-center"
          >
            {/* Machined Chamfered Core Emblem Socket */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              style={{
                borderColor: isIgnited ? palette.hex : 'rgba(255,255,255,0.22)',
                boxShadow: isIgnited
                  ? `0 0 46px rgba(${palette.rgb.join(',')}, 0.48), inset 0 0 20px rgba(${palette.rgb.join(',')}, 0.22)`
                  : 'none',
              }}
              className="clip-notch-tr relative mb-5 flex h-18 w-18 items-center justify-center border bg-[#06070A] transition-shadow duration-300 sm:mb-6 sm:h-24 sm:w-24"
            >
              {isIgnited && (
                <motion.span
                  initial={{ scale: 1, opacity: 0.85 }}
                  animate={{ scale: 1.75, opacity: 0 }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  style={{ borderColor: palette.hex }}
                  className="pointer-events-none absolute inset-0 border"
                />
              )}

              <svg viewBox="0 0 48 48" className="h-10 w-10 sm:h-12 sm:w-12" fill="none">
                <path d="M6 10H38L34.5 16.5H24.5V38H18V16.5H9.5L6 10Z" fill="#F4F2EC" />
                <path d="M29 22L40 38H33.5L26 27.2L29 22Z" fill={palette.hex} />
                <path d="M36.5 22L31 30.2L34 34.8L42 22H36.5Z" fill={palette.secondaryHex} />
              </svg>
            </motion.div>

            {/* Brand Wordmark (pure transform animation, crisp on 320px–4K) */}
            <div className="overflow-hidden py-1">
              <motion.h1
                initial={{ y: '110%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.58, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="font-[var(--font-display)] text-3xl font-extrabold tracking-[0.14em] text-[#F4F2EC] sm:text-5xl sm:tracking-[0.18em] md:text-6xl"
                style={{
                  textShadow: isIgnited
                    ? `0 0 32px rgba(${palette.rgb.join(',')}, 0.42)`
                    : 'none',
                }}
              >
                TUGON<span style={{ color: palette.hex }}>—X</span>
              </motion.h1>
            </div>

            {/* Precision Status Micro-Tag */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.28 }}
              className="mt-3.5 inline-flex items-center gap-2 border border-white/15 bg-black/85 px-3 py-1.5 font-[var(--font-mono)] text-[9px] tracking-[0.14em] text-[#F4F2EC]/85 sm:mt-4 sm:px-4 sm:text-[10px] sm:tracking-[0.22em]"
            >
              <span
                className="h-1.5 w-1.5 shrink-0"
                style={{ backgroundColor: progress >= 95 ? '#00E599' : palette.hex }}
              />
              <span>
                {progress >= 95
                  ? 'ATELIER OF SILICON // 61.0°C'
                  : `DEVRE ATEŞLEMESİ // ${String(progress).padStart(2, '0')}%`}
              </span>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
