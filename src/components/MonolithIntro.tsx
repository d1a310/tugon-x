import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ENGINE_META, useEngineMode } from '../context/ThemeModeContext';

interface MonolithIntroProps {
  visible: boolean;
  onComplete: () => void;
}

// 8 symmetrical 90°/45° Silicon PCB laser buses converging from all 4 outer edges to center (500, 300)
const PCB_PATHS = [
  // Top-left bus pair
  { d: 'M 0 90 L 180 90 L 250 160 L 395 160 L 445 210 L 478 243', delay: 0.02, secondary: false },
  { d: 'M 90 0 L 90 130 L 150 190 L 360 190 L 420 250 L 468 250', delay: 0.12, secondary: true },
  // Top-right bus pair
  { d: 'M 1000 90 L 820 90 L 750 160 L 605 160 L 555 210 L 522 243', delay: 0.05, secondary: false },
  { d: 'M 910 0 L 910 130 L 850 190 L 640 190 L 580 250 L 532 250', delay: 0.15, secondary: true },
  // Bottom-left bus pair
  { d: 'M 0 510 L 180 510 L 250 440 L 395 440 L 445 390 L 478 357', delay: 0.06, secondary: false },
  { d: 'M 90 600 L 90 470 L 150 410 L 360 410 L 420 350 L 468 350', delay: 0.16, secondary: true },
  // Bottom-right bus pair
  { d: 'M 1000 510 L 820 510 L 750 440 L 605 440 L 555 390 L 522 357', delay: 0.08, secondary: false },
  { d: 'M 910 600 L 910 470 L 850 410 L 640 410 L 580 350 L 532 350', delay: 0.18, secondary: true },
];

const PCB_NODES: [number, number][] = [
  [180, 90],
  [395, 160],
  [820, 90],
  [605, 160],
  [180, 510],
  [395, 440],
  [820, 510],
  [605, 440],
];

export const MonolithIntro: React.FC<MonolithIntroProps> = ({ visible, onComplete }) => {
  const { mode } = useEngineMode();
  const palette = ENGINE_META[mode];

  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'charge' | 'ignite' | 'open'>('charge');

  // Lock page scroll while intro covers viewport
  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [visible]);

  // Keyboard instant skip
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        onComplete();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, onComplete]);

  // Choreographed Circuit Charge -> Core Ignition -> Steel Shutter Opening (2.45s total)
  useEffect(() => {
    if (!visible) return;
    setPhase('charge');
    setProgress(0);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setProgress(100);
      setPhase('ignite');
      const quick = window.setTimeout(() => onComplete(), 550);
      return () => clearTimeout(quick);
    }

    const start = performance.now();
    const chargeDuration = 1480;
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const raw = Math.min(1, elapsed / chargeDuration);
      // Smooth architectural ease-out-quart
      const eased = 1 - Math.pow(1 - raw, 3.2);
      setProgress(Math.round(eased * 100));
      if (elapsed < chargeDuration + 40) {
        raf = window.requestAnimationFrame(tick);
      }
    };
    raf = window.requestAnimationFrame(tick);

    const tIgnite = window.setTimeout(() => setPhase('ignite'), 620);
    const tOpen = window.setTimeout(() => setPhase('open'), 1660);
    const tDone = window.setTimeout(() => onComplete(), 2420);

    return () => {
      window.cancelAnimationFrame(raf);
      [tIgnite, tOpen, tDone].forEach(clearTimeout);
    };
  }, [visible, onComplete]);

  const isOpening = phase === 'open';
  const isIgnited = phase !== 'charge';
  const liveTemp = (88.5 - (progress / 100) * 27.5).toFixed(1); // 88.5°C -> 61.0°C

  const gridBgStyle: React.CSSProperties = {
    backgroundImage: `linear-gradient(to right, rgba(${palette.rgb.join(',')}, 0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(${palette.rgb.join(',')}, 0.065) 1px, transparent 1px)`,
    backgroundSize: '64px 64px',
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="circuit-shutter-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onComplete}
          className="fixed inset-0 z-[160] flex cursor-pointer items-center justify-center overflow-hidden select-none"
          aria-label="TUGON-X Silikon Devre Açılış Sekansı"
        >
          {/* UPPER MACHINED STEEL CHASSIS SHUTTER */}
          <motion.div
            initial={{ y: '0%' }}
            animate={isOpening ? { y: '-104%' } : { y: '0%' }}
            transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
            style={{
              backgroundColor: palette.bgHex,
              ...gridBgStyle,
              willChange: 'transform',
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-1/2 overflow-hidden border-b border-white/12"
          >
            {/* Subtle brushed steel gradient sheen */}
            <div
              className="absolute inset-0"
              style={{
                background: `radial-gradient(ellipse 65% 85% at 50% 100%, rgba(${palette.rgb.join(',')}, 0.15), transparent 72%)`,
              }}
            />

            {/* Top Swiss Telemetry Bar riding on Upper Shutter */}
            <div className="relative z-10 flex items-center justify-between px-4 pt-5 font-[var(--font-mono)] text-[10px] tracking-[0.22em] text-[#F4F2EC]/60 sm:px-8 sm:pt-6">
              <div className="flex items-center gap-2.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: palette.hex,
                    boxShadow: `0 0 10px ${palette.hex}`,
                  }}
                />
                <span className="text-[#F4F2EC]/90">TUGON-X // KAYSERİ LAB</span>
                <span className="hidden text-white/20 sm:inline">/</span>
                <span className="hidden sm:inline">{palette.label}</span>
              </div>

              <div className="flex items-center gap-4">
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
            transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
            style={{
              backgroundColor: palette.bgHex,
              ...gridBgStyle,
              willChange: 'transform',
            }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 overflow-hidden border-t border-white/12"
          >
            <div
              className="absolute inset-0"
              style={{
                background: `radial-gradient(ellipse 65% 85% at 50% 0%, rgba(${palette.rgb.join(',')}, 0.15), transparent 72%)`,
              }}
            />

            {/* Bottom Registration Bar riding on Lower Shutter */}
            <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between border-t border-white/[0.08] px-4 py-4 font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-[#F4F2EC]/50 sm:px-8 sm:py-5">
              <span>38°43&apos;N 35°29&apos;E</span>
              <span className="hidden sm:inline">
                {progress >= 96
                  ? 'DEVRE ATEŞLENDİ • SİSTEM HAZIR'
                  : 'SİLİKON DEVRE KALİBRASYONU'}
              </span>
              <span className="hidden opacity-100 sm:inline">FIG. 00 // IGNITION</span>
            </div>
          </motion.div>

          {/* PRECISION 90°/45° SVG SILICON PCB LASER PATHWAYS (PURE GPU VECTOR) */}
          <motion.svg
            viewBox="0 0 1000 600"
            preserveAspectRatio="xMidYMid slice"
            animate={isOpening ? { opacity: 0, scale: 1.06 } : { opacity: 1, scale: 1 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <filter id="pcb-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {PCB_PATHS.map((tr, i) => {
              const strokeCol = tr.secondary ? palette.secondaryHex : palette.hex;
              return (
                <g key={i}>
                  {/* Etched permanent copper/silicon track */}
                  <path
                    d={tr.d}
                    fill="none"
                    stroke={strokeCol}
                    strokeOpacity={0.14}
                    strokeWidth="1.2"
                    vectorEffect="non-scaling-stroke"
                  />

                  {/* High-speed laser current racing from outer corners into the TUGON-X core */}
                  <motion.path
                    d={tr.d}
                    fill="none"
                    stroke={strokeCol}
                    strokeWidth="2.2"
                    strokeLinecap="square"
                    vectorEffect="non-scaling-stroke"
                    filter="url(#pcb-glow)"
                    initial={{ pathLength: 0, pathOffset: 0, opacity: 0 }}
                    animate={{
                      pathLength: [0, 0.32, 0.14],
                      pathOffset: [0, 0.68, 1],
                      opacity: [0, 1, 0.9],
                    }}
                    transition={{
                      duration: 0.95,
                      delay: tr.delay,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                </g>
              );
            })}

            {/* Micro-pad solder via nodes lighting up */}
            {PCB_NODES.map(([nx, ny], idx) => (
              <motion.circle
                key={idx}
                cx={nx}
                cy={ny}
                r="3.2"
                fill={palette.hex}
                initial={{ opacity: 0.15, scale: 0.8 }}
                animate={{ opacity: [0.15, 1, 0.45], scale: [0.8, 1.35, 1] }}
                transition={{ duration: 0.75, delay: 0.18 + (idx % 4) * 0.08 }}
              />
            ))}
          </motion.svg>

          {/* RAZOR HORIZONTAL IGNITION SEAM BEAM BETWEEN STEEL SHUTTERS */}
          <motion.div
            initial={{ scaleX: 0, opacity: 0.4 }}
            animate={
              isOpening
                ? { scaleX: 1.05, opacity: [1, 1, 0] }
                : { scaleX: Math.max(0.06, progress / 100), opacity: 0.95 }
            }
            transition={{ duration: isOpening ? 0.52 : 0.2, ease: 'easeOut' }}
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${palette.hex} 22%, #FFFFFF 50%, ${palette.hex} 78%, transparent 100%)`,
              boxShadow: `0 0 28px 3px rgba(${palette.rgb.join(',')}, 0.72)`,
              willChange: 'transform, opacity',
            }}
            className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-[2px] -translate-y-1/2"
          />

          {/* CENTER SILICON DIE CORE & MONUMENTAL BRAND LOCK */}
          <motion.div
            animate={
              isOpening
                ? { scale: 1.12, opacity: 0 }
                : { scale: 1, opacity: 1 }
            }
            transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-30 flex flex-col items-center px-6 text-center"
          >
            {/* Machined Chamfered Core Emblem Socket */}
            <motion.div
              initial={{ scale: 0.78, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              style={{
                borderColor: isIgnited ? palette.hex : 'rgba(255,255,255,0.2)',
                boxShadow: isIgnited
                  ? `0 0 55px rgba(${palette.rgb.join(',')}, 0.48), inset 0 0 24px rgba(${palette.rgb.join(',')}, 0.22)`
                  : 'none',
              }}
              className="clip-notch-tr relative mb-6 flex h-20 w-20 items-center justify-center border bg-[#06070A] transition-all duration-300 sm:h-24 sm:w-24"
            >
              {/* Expanding Ignition Pulse Frame */}
              {isIgnited && (
                <motion.span
                  initial={{ scale: 1, opacity: 0.9 }}
                  animate={{ scale: 1.85, opacity: 0 }}
                  transition={{ duration: 0.85, ease: 'easeOut' }}
                  style={{ borderColor: palette.hex }}
                  className="pointer-events-none absolute inset-0 border"
                />
              )}

              <svg viewBox="0 0 48 48" className="h-11 w-11 sm:h-12 sm:w-12" fill="none">
                <path d="M6 10H38L34.5 16.5H24.5V38H18V16.5H9.5L6 10Z" fill="#F4F2EC" />
                <path d="M29 22L40 38H33.5L26 27.2L29 22Z" fill={palette.hex} />
                <path d="M36.5 22L31 30.2L34 34.8L42 22H36.5Z" fill={palette.secondaryHex} />
              </svg>
            </motion.div>

            {/* Monumental Brand Wordmark */}
            <div className="overflow-hidden py-1">
              <motion.h1
                initial={{ y: '115%', letterSpacing: '0.38em' }}
                animate={{ y: '0%', letterSpacing: isIgnited ? '0.16em' : '0.26em' }}
                transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                className="font-[var(--font-display)] text-3xl font-extrabold text-[#F4F2EC] sm:text-5xl md:text-6xl"
                style={{
                  textShadow: isIgnited
                    ? `0 0 36px rgba(${palette.rgb.join(',')}, 0.42)`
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
              transition={{ duration: 0.4, delay: 0.35 }}
              className="mt-4 inline-flex items-center gap-2.5 border border-white/15 bg-black/80 px-3 py-1.5 font-[var(--font-mono)] text-[9px] tracking-[0.18em] text-[#F4F2EC]/80 sm:px-4 sm:text-[10px] sm:tracking-[0.26em]"
            >
              <span
                className="h-1.5 w-1.5"
                style={{ backgroundColor: progress >= 95 ? '#00E599' : palette.hex }}
              />
              <span>
                {progress >= 95
                  ? 'ATELIER OF SILICON // 61.0°C LOCK'
                  : `SİLİKON DEVRE ATEŞLEMESİ // ${String(progress).padStart(2, '0')}%`}
              </span>
            </motion.div>
          </motion.div>

          {/* Instant Skip Trigger (Always Accessible) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onComplete();
            }}
            className="fixed right-4 bottom-4 z-40 border border-white/20 bg-black/80 px-3.5 py-2 font-[var(--font-mono)] text-[10px] tracking-[0.18em] text-[#F4F2EC]/85 transition hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[#050506] sm:right-8 sm:bottom-5"
          >
            ATLA [ESC]
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
