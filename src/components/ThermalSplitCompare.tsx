import React, { useRef, useState } from 'react';
import { Flame, MoveHorizontal, ShieldCheck } from 'lucide-react';

export const ThermalSplitCompare: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [percent, setPercent] = useState(52);
  const [dragging, setDragging] = useState(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setPercent(Math.max(8, Math.min(92, raw)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => setDragging(false);

  // Live interpolated telemetry readout based on curtain position
  const ratio = 1 - percent / 100; // right side = TUGON-X calibrated
  const gpuTemp = Math.round(91 - ratio * 30); // 91 -> 61
  const fanRpm = Math.round(3450 - ratio * 1800); // 3450 -> 1650
  const dbNoise = Math.round(52 - ratio * 18); // 52 -> 34

  return (
    <div className="border border-[#0A0A0D]/15 bg-[#0A0A0D] text-[#F4F2EC] shadow-[0_28px_80px_-24px_rgba(10,10,13,0.4)]">
      {/* Top Instrument Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0D0D10] px-4 py-3 font-[var(--font-mono)] text-[10px] tracking-[0.2em]">
        <span className="inline-flex items-center gap-2 text-[#FF4D00]">
          <Flame className="h-3.5 w-3.5" />
          <span>SOL: BAKIMSIZ / TERMAL DARBOĞAZ (91°C)</span>
        </span>
        <span className="hidden text-[#F4F2EC]/45 md:inline">
          PERDEYİ SÜRÜKLEYEREK FARKI GÖRÜN
        </span>
        <span className="inline-flex items-center gap-2 text-[#00E599]">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>SAĞ: TUGON-X PTM7950 LAB (61°C)</span>
        </span>
      </div>

      {/* Interactive Split Curtain Viewport */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        data-cursor="SÜRÜKLE"
        className="relative aspect-[16/9] w-full cursor-ew-resize overflow-hidden select-none touch-none sm:aspect-[21/10]"
      >
        {/* RIGHT LAYER (Calibrated TUGON-X Lab) */}
        <img
          src="/images/thermal-lab.jpg"
          alt="TUGON-X Termal Kalibrasyon Sonrası"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />

        {/* Right Side HUD Callouts */}
        <div className="pointer-events-none absolute top-2.5 right-2.5 border border-[#00E599]/50 bg-black/85 px-2 py-1.5 font-[var(--font-mono)] text-[8px] sm:top-4 sm:right-4 sm:px-3 sm:py-2 sm:text-[10px]">
          <div className="text-[#00E599]">TUGON-X LAB</div>
          <div className="mt-0.5 text-xs font-bold text-white sm:text-base">61°C / 1650 RPM</div>
        </div>

        {/* LEFT LAYER (Clipped Thermal Overheat / Raw Unmaintained View) */}
        <div
          style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
          className="pointer-events-none absolute inset-0"
        >
          <img
            src="/images/thermal-lab.jpg"
            alt="Bakım Öncesi Termal Stres"
            draggable={false}
            className="h-full w-full object-cover contrast-125 saturate-150 sepia-[0.6] hue-rotate-[-36deg] brightness-90"
          />
          {/* Infrared Heat Overlay */}
          <div
            className="absolute inset-0 mix-blend-color"
            style={{
              background:
                'radial-gradient(circle at 46% 56%, rgba(255,40,0,0.92), rgba(180,10,60,0.65) 55%, rgba(20,0,40,0.8))',
            }}
          />
          <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(255,60,0,0.08)_0px,rgba(255,60,0,0.08)_1px,transparent_1px,transparent_4px)]" />

          {/* Left Side Thermal Warning Callout */}
          <div className="absolute top-2.5 left-2.5 border border-[#FF3B00] bg-black/88 px-2 py-1.5 font-[var(--font-mono)] text-[8px] sm:top-4 sm:left-4 sm:px-3 sm:py-2 sm:text-[10px]">
            <div className="text-[#FF3B00]">THROTTLING</div>
            <div className="mt-0.5 text-xs font-bold text-white sm:text-base">91°C / 3450 RPM</div>
          </div>

          {/* Hotspot target marker */}
          <div className="absolute top-[54%] left-[38%] hidden -translate-x-1/2 -translate-y-1/2 sm:flex sm:items-center sm:gap-2">
            <span className="relative flex h-5 w-5 items-center justify-center">
              <span className="animate-radar absolute inline-flex h-full w-full rounded-full bg-[#FF3B00]" />
              <span className="relative h-2 w-2 rounded-full bg-[#FF3B00]" />
            </span>
            <span className="border border-[#FF3B00]/80 bg-black/90 px-2 py-0.5 font-[var(--font-mono)] text-[9px] text-[#FF7A1A]">
              HOTSPOT 107°C
            </span>
          </div>
        </div>

        {/* Vertical Caliper Divider & Metallic Handle */}
        <div
          style={{ left: `${percent}%` }}
          className="pointer-events-none absolute inset-y-0 z-20 -ml-[1px] w-[2px] bg-[#F4F2EC] shadow-[0_0_24px_rgba(255,59,0,0.9)]"
        >
          <div className="relative top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center border-2 border-[#FF3B00] bg-[#050506] text-[#F4F2EC] shadow-[0_0_32px_rgba(255,59,0,0.75)]">
            <span className="animate-radar pointer-events-none absolute inset-0 border border-[#FF3B00]" />
            <MoveHorizontal className="relative h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Live Interpolated Telemetry Bar */}
      <div className="grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 bg-[#0A0A0D]">
        <div className="px-3 py-3 sm:px-6 sm:py-3.5">
          <div className="font-[var(--font-mono)] text-[8px] tracking-[0.14em] text-[#F4F2EC]/45 sm:text-[9px] sm:tracking-[0.2em]">
            ÇEKİRDEK
          </div>
          <div
            className={`mt-0.5 font-[var(--font-poster)] text-xl font-bold sm:text-3xl ${
              gpuTemp <= 70 ? 'text-[#00E599]' : 'text-[#FF3B00]'
            }`}
          >
            {gpuTemp}°C
          </div>
        </div>
        <div className="px-3 py-3 sm:px-6 sm:py-3.5">
          <div className="font-[var(--font-mono)] text-[8px] tracking-[0.14em] text-[#F4F2EC]/45 sm:text-[9px] sm:tracking-[0.2em]">
            FAN DEVRİ
          </div>
          <div className="mt-0.5 font-[var(--font-poster)] text-xl font-bold text-[#F4F2EC] sm:text-3xl">
            {fanRpm} RPM
          </div>
        </div>
        <div className="px-3 py-3 sm:px-6 sm:py-3.5">
          <div className="font-[var(--font-mono)] text-[8px] tracking-[0.14em] text-[#F4F2EC]/45 sm:text-[9px] sm:tracking-[0.2em]">
            AKUSTİK
          </div>
          <div className="mt-0.5 font-[var(--font-poster)] text-xl font-bold text-[#D9A066] sm:text-3xl">
            {dbNoise} dBA
          </div>
        </div>
      </div>
    </div>
  );
};
