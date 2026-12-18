import React, { useEffect, useRef } from 'react';
import { ENGINE_META, useEngineMode } from '../context/ThemeModeContext';

interface LiveOscilloscopeProps {
  stageIndex: number;
  stageCode: string;
  stageTitle: string;
  stageTool: string;
  stageMetric: string;
}

export const LiveOscilloscope: React.FC<LiveOscilloscopeProps> = ({
  stageIndex,
  stageCode,
  stageTitle,
  stageTool,
  stageMetric,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { mode } = useEngineMode();

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = ENGINE_META[mode];
    const [pr, pg, pb] = palette.rgb;
    const accentHex = palette.hex;
    const secondaryHex = mode === 'obsidian' ? '#00E599' : palette.secondaryHex;

    let animId = 0;
    let viewW = 600;
    let viewH = 270;
    let isVisible = true;
    let lastDraw = 0;
    const isMobile = window.innerWidth < 768;
    const minFrameMs = isMobile ? 33 : 16;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      viewW = Math.max(1, rect.width);
      viewH = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75);
      canvas.width = Math.max(1, Math.floor(viewW * dpr));
      canvas.height = Math.max(1, Math.floor(viewH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // Pause animation completely when offscreen for silky mobile scroll & zero battery waste
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let t = 0;

    const render = (now: number) => {
      animId = window.requestAnimationFrame(render);
      if (!isVisible || document.hidden) return;
      if (now - lastDraw < minFrameMs) return;
      lastDraw = now;

      t += isMobile ? 0.045 : 0.032;
      const w = viewW;
      const h = viewH;

      ctx.fillStyle = '#060609';
      ctx.fillRect(0, 0, w, h);

      const cols = isMobile ? 8 : 12;
      const rows = 6;
      ctx.strokeStyle = 'rgba(244, 242, 236, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i < cols; i++) {
        const x = (w / cols) * i;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let j = 1; j < rows; j++) {
        const y = (h / rows) * j;
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      ctx.strokeStyle = 'rgba(244, 242, 236, 0.14)';
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(0, h * 0.5);
      ctx.lineTo(w, h * 0.5);
      ctx.stroke();
      ctx.setLineDash([]);

      if (stageIndex === 0) {
        const scanX = ((t * 95) % (w + 120)) - 60;
        const grad = ctx.createLinearGradient(scanX - 50, 0, scanX + 50, 0);
        grad.addColorStop(0, `rgba(${pr}, ${pg}, ${pb}, 0)`);
        grad.addColorStop(0.5, `rgba(${pr}, ${pg}, ${pb}, 0.28)`);
        grad.addColorStop(1, `rgba(${pr}, ${pg}, ${pb}, 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(scanX - 50, 0, 100, h);

        ctx.strokeStyle = `rgba(${pr}, ${pg}, ${pb}, 0.65)`;
        ctx.lineWidth = 1.5;
        for (let r = 1; r <= 4; r++) {
          const yBase = (h / 5) * r;
          ctx.beginPath();
          ctx.moveTo(16, yBase);
          ctx.lineTo(w * 0.34, yBase);
          ctx.lineTo(w * 0.42, yBase + (r % 2 === 0 ? -18 : 18));
          ctx.lineTo(w * 0.72, yBase + (r % 2 === 0 ? -18 : 18));
          ctx.lineTo(w * 0.8, yBase);
          ctx.lineTo(w - 16, yBase);
          ctx.stroke();

          const nx = w * 0.42 + (r - 1) * (w * 0.08);
          const ny = yBase + (r % 2 === 0 ? -18 : 18);
          const near = Math.abs(scanX - nx) < 65;
          ctx.fillStyle = near ? secondaryHex : '#F4F2EC';
          ctx.beginPath();
          ctx.arc(nx, ny, near ? 5 : 3, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (stageIndex === 1) {
        const drawThermalLine = (
          baseY: number,
          amp: number,
          freq: number,
          color: string,
          fillAlpha: string
        ) => {
          ctx.beginPath();
          for (let x = 0; x <= w; x += 5) {
            const y =
              baseY +
              Math.sin(x * freq + t * 2.2) * amp +
              Math.cos(x * freq * 2.1 - t * 1.4) * (amp * 0.45);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = color;
          ctx.lineWidth = 2.2;
          ctx.stroke();

          ctx.lineTo(w, h);
          ctx.lineTo(0, h);
          ctx.closePath();
          ctx.fillStyle = fillAlpha;
          ctx.fill();
        };

        drawThermalLine(h * 0.38, 12, 0.014, accentHex, `rgba(${pr}, ${pg}, ${pb}, 0.12)`);
        drawThermalLine(h * 0.62, 7, 0.018, secondaryHex, 'rgba(0, 229, 153, 0.09)');
      } else if (stageIndex === 2) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 4) {
          const jitter = Math.sin(x * 0.09 + t * 6) * 2.2 + Math.cos(x * 0.03 - t * 3) * 1.6;
          const y = h * 0.36 + jitter;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = secondaryHex;
        ctx.lineWidth = 2.4;
        ctx.stroke();

        const bars = isMobile ? 16 : 24;
        const bw = (w - 40) / bars;
        for (let i = 0; i < bars; i++) {
          const bh = 28 + Math.abs(Math.sin(t * 2.4 + i * 0.45)) * (h * 0.28);
          ctx.fillStyle = i % 3 === 0 ? accentHex : 'rgba(244, 242, 236, 0.22)';
          ctx.fillRect(20 + i * bw, h - bh - 14, bw * 0.58, bh);
        }
      } else if (stageIndex === 3) {
        const cCount = isMobile ? 10 : 16;
        const rCount = 6;
        const padX = 20;
        const padY = 24;
        const cellW = (w - padX * 2) / cCount;
        const cellH = (h - padY * 2) / rCount;
        const activeCell = Math.floor(t * 14) % (cCount * rCount);

        for (let r = 0; r < rCount; r++) {
          for (let c = 0; c < cCount; c++) {
            const idx = r * cCount + c;
            const passed = idx <= activeCell;
            const current = idx === activeCell;
            ctx.fillStyle = current
              ? accentHex
              : passed
                ? `rgba(${pr}, ${pg}, ${pb}, 0.24)`
                : 'rgba(244, 242, 236, 0.05)';
            ctx.fillRect(padX + c * cellW + 2, padY + r * cellH + 2, cellW - 4, cellH - 4);
          }
        }
      } else if (stageIndex === 4) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 5) {
          const nx = x / w;
          const drop = 1 / (1 + Math.exp(-(nx - 0.45) * 11));
          const wave = Math.sin(nx * 24 - t * 3) * (1 - drop * 0.7) * 5;
          const y = h * 0.22 + drop * (h * 0.48) + wave;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const strokeGrad = ctx.createLinearGradient(0, 0, w, 0);
        strokeGrad.addColorStop(0, accentHex);
        strokeGrad.addColorStop(1, secondaryHex);
        ctx.strokeStyle = strokeGrad;
        ctx.lineWidth = 3;
        ctx.stroke();

        const cx = (t * 110) % w;
        const nx = cx / w;
        const drop = 1 / (1 + Math.exp(-(nx - 0.45) * 11));
        const cy = h * 0.22 + drop * (h * 0.48);
        ctx.fillStyle = '#F4F2EC';
        ctx.beginPath();
        ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        for (let layer = 0; layer < 3; layer++) {
          ctx.beginPath();
          for (let x = 0; x <= w; x += 4) {
            const y =
              h * 0.5 +
              Math.sin(x * (0.016 + layer * 0.006) + t * (2.6 - layer * 0.5)) *
                (26 - layer * 6) *
                Math.sin((x / w) * Math.PI);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle =
            layer === 0 ? secondaryHex : layer === 1 ? accentHex : 'rgba(244,242,236,0.3)';
          ctx.lineWidth = layer === 0 ? 2.4 : 1.3;
          ctx.stroke();
        }
      }
    };

    animId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      io.disconnect();
    };
  }, [stageIndex, mode]);

  return (
    <div
      ref={containerRef}
      className="monolith-plate relative flex h-full flex-col justify-between overflow-hidden"
    >
      <div className="flex items-center justify-between border-b border-white/10 bg-black/75 px-4 py-3.5 font-[var(--font-mono)] text-[10px] tracking-[0.18em] sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 animate-pulse bg-[var(--diag)]" />
          <span className="text-[#F4F2EC]/80">OSİLOSKOP // CH-{stageCode}</span>
        </div>
        <span className="text-[var(--accent-soft)]">{stageMetric}</span>
      </div>

      <div className="relative h-56 w-full sm:h-72">
        <canvas ref={canvasRef} className="h-full w-full" />
        <div className="pointer-events-none absolute top-3 left-4 font-[var(--font-mono)] text-[9px] tracking-[0.2em] text-[#F4F2EC]/45">
          LIVE TELEMETRY // 60HZ
        </div>
        <div className="pointer-events-none absolute right-4 bottom-3 border border-[var(--diag)]/45 bg-black/85 px-2.5 py-1 font-[var(--font-mono)] text-[10px] font-semibold text-[var(--diag)]">
          STATUS: PASS
        </div>
      </div>

      <div className="border-t border-white/10 bg-black/65 p-5 sm:p-6">
        <div className="font-[var(--font-mono)] text-[10px] tracking-[0.2em] text-[var(--accent-soft)]">
          DONANIM &amp; YAZILIM: {stageTool.toUpperCase()}
        </div>
        <h3 className="mt-1.5 font-[var(--font-display)] text-lg font-bold text-[#F4F2EC] sm:text-xl">
          {stageCode} — {stageTitle}
        </h3>
      </div>
    </div>
  );
};
