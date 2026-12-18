import React, { useEffect, useRef } from 'react';
import { ENGINE_META, useEngineMode } from '../context/ThemeModeContext';

interface TracePoint {
  x: number;
  y: number;
}

interface CircuitTrace {
  points: TracePoint[];
  segLengths: number[];
  totalLength: number;
  pulsePos: number;
  pulseSpeed: number;
  pulseLength: number;
  isSecondary: boolean;
}

function buildTraces(w: number, h: number, isMobile: boolean): CircuitTrace[] {
  const step = isMobile ? 56 : 64;
  const cols = Math.max(4, Math.floor(w / step));
  const rows = Math.max(4, Math.floor(h / step));
  const count = isMobile ? 9 : 18;
  const traces: CircuitTrace[] = [];

  // Deterministic seeded pseudo-random for crisp architectural symmetry
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < count; i++) {
    const fromEdge = i % 4;
    let cx = 0;
    let cy = 0;
    let dirX = 1;
    let dirY = 0;

    if (fromEdge === 0) {
      // Left edge entering right
      cx = 0;
      cy = Math.floor(1 + rand() * (rows - 2)) * step;
      dirX = 1;
      dirY = 0;
    } else if (fromEdge === 1) {
      // Right edge entering left
      cx = cols * step;
      cy = Math.floor(1 + rand() * (rows - 2)) * step;
      dirX = -1;
      dirY = 0;
    } else if (fromEdge === 2) {
      // Top edge going down
      cx = Math.floor(1 + rand() * (cols - 2)) * step;
      cy = 0;
      dirX = 0;
      dirY = 1;
    } else {
      // Bottom edge going up
      cx = Math.floor(1 + rand() * (cols - 2)) * step;
      cy = rows * step;
      dirX = 0;
      dirY = -1;
    }

    const pts: TracePoint[] = [{ x: cx, y: cy }];
    const segments = isMobile ? 3 : 4;

    for (let s = 0; s < segments; s++) {
      const lenCells = Math.floor(2 + rand() * (isMobile ? 3 : 5));
      cx += dirX * lenCells * step;
      cy += dirY * lenCells * step;
      pts.push({ x: cx, y: cy });

      // Crisp 45-degree PCB chamfer turn
      const turn = rand() > 0.5 ? 1 : -1;
      if (dirX !== 0) {
        const diag = step;
        cx += dirX * diag;
        cy += turn * diag;
        pts.push({ x: cx, y: cy });
        dirY = turn;
        dirX = 0;
      } else {
        const diag = step;
        cx += turn * diag;
        cy += dirY * diag;
        pts.push({ x: cx, y: cy });
        dirX = turn;
        dirY = 0;
      }
    }

    // Final straight run
    const endCells = Math.floor(2 + rand() * 3);
    pts.push({ x: cx + dirX * endCells * step, y: cy + dirY * endCells * step });

    const segLengths: number[] = [];
    let totalLength = 0;
    for (let p = 0; p < pts.length - 1; p++) {
      const dx = pts[p + 1].x - pts[p].x;
      const dy = pts[p + 1].y - pts[p].y;
      const d = Math.hypot(dx, dy);
      segLengths.push(d);
      totalLength += d;
    }

    traces.push({
      points: pts,
      segLengths,
      totalLength: Math.max(totalLength, 1),
      pulsePos: rand() * totalLength,
      pulseSpeed: (isMobile ? 75 : 105) + rand() * 85,
      pulseLength: (isMobile ? 70 : 110) + rand() * 75,
      isSecondary: i % 3 === 2,
    });
  }

  return traces;
}

function samplePointOnTrace(trace: CircuitTrace, dist: number): TracePoint {
  let rem = Math.max(0, Math.min(trace.totalLength, dist));
  for (let i = 0; i < trace.segLengths.length; i++) {
    const segLen = trace.segLengths[i];
    if (rem <= segLen || i === trace.segLengths.length - 1) {
      const t = segLen > 0 ? rem / segLen : 0;
      const a = trace.points[i];
      const b = trace.points[i + 1];
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
      };
    }
    rem -= segLen;
  }
  return trace.points[trace.points.length - 1];
}

export const ShaderBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { mode } = useEngineMode();

  const targetPaletteRef = useRef(ENGINE_META[mode]);
  useEffect(() => {
    targetPaletteRef.current = ENGINE_META[mode];
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 768;
    let gridStep = isMobile ? 56 : 64;
    let traces = buildTraces(width, height, isMobile);

    // Smoothly interpolated live RGB channels so switching all 4 themes feels liquid
    const curRgb: [number, number, number] = [...targetPaletteRef.current.rgb];
    const curSecRgb: [number, number, number] = [...targetPaletteRef.current.secondaryRgb];

    const mouse = { x: width * 0.68, y: height * 0.42, tx: width * 0.68, ty: height * 0.42, active: false };
    let scrollY = window.scrollY;
    let paused = document.hidden;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 768;
      gridStep = isMobile ? 56 : 64;
      const maxDpr = isMobile ? 1.25 : 1.5;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      traces = buildTraces(width, height, isMobile);
    };

    resize();

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 120);
    };

    const onMouseMove = (e: MouseEvent) => {
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
      mouse.active = true;
    };

    const onScroll = () => {
      scrollY = window.scrollY;
    };

    const onVisibility = () => {
      paused = document.hidden;
    };

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    if (isFinePointer) {
      window.addEventListener('mousemove', onMouseMove, { passive: true });
    }

    let animId = 0;
    let lastTime = performance.now();
    let scanY = -120;
    const frameInterval = isMobile ? 1000 / 36 : 1000 / 60;
    let accumulator = 0;

    const renderFrame = (now: number) => {
      animId = window.requestAnimationFrame(renderFrame);
      if (paused) {
        lastTime = now;
        return;
      }

      const rawDt = Math.min(0.05, (now - lastTime) * 0.001);
      accumulator += now - lastTime;
      lastTime = now;

      if (accumulator < frameInterval * 0.85) return;
      const dt = Math.min(0.05, accumulator * 0.001);
      accumulator = 0;

      // Smoothly interpolate theme colors
      const target = targetPaletteRef.current;
      const lerp = 1 - Math.exp(-dt * 8.5);
      for (let c = 0; c < 3; c++) {
        curRgb[c] += (target.rgb[c] - curRgb[c]) * lerp;
        curSecRgb[c] += (target.secondaryRgb[c] - curSecRgb[c]) * lerp;
      }

      const r = Math.round(curRgb[0]);
      const g = Math.round(curRgb[1]);
      const b = Math.round(curRgb[2]);
      const sr = Math.round(curSecRgb[0]);
      const sg = Math.round(curSecRgb[1]);
      const sb = Math.round(curSecRgb[2]);

      if (isFinePointer) {
        mouse.x += (mouse.tx - mouse.x) * 0.1;
        mouse.y += (mouse.ty - mouse.y) * 0.1;
      }

      // 1. Deep clean obsidian canvas clear (zero messy fog!)
      ctx.fillStyle = target.bgHex;
      ctx.fillRect(0, 0, width, height);

      // 2. Single calibrated architectural ambient spotlight (top-right studio halo)
      const haloX = isMobile ? width * 0.5 : width * 0.72;
      const haloY = isMobile ? height * 0.22 : height * 0.34;
      const haloR = Math.max(width, height) * (isMobile ? 0.65 : 0.52);
      const ambient = ctx.createRadialGradient(haloX, haloY, 0, haloX, haloY, haloR);
      ambient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.11)`);
      ambient.addColorStop(0.45, `rgba(${sr}, ${sg}, ${sb}, 0.03)`);
      ambient.addColorStop(1, 'rgba(5, 5, 7, 0)');
      ctx.fillStyle = ambient;
      ctx.fillRect(0, 0, width, height);

      // Subtle desktop cursor optical lens glow
      if (isFinePointer && mouse.active && !isMobile) {
        const cursorGlow = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 260);
        cursorGlow.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.095)`);
        cursorGlow.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.025)`);
        cursorGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = cursorGlow;
        ctx.fillRect(0, 0, width, height);
      }

      // 3. Razor-sharp Architectural Precision Grid (scroll-coupled)
      const yOffset = -((scrollY * 0.14) % gridStep);
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.055)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += gridStep) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = yOffset; y <= height; y += gridStep) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      // 4. Precision CAD '+' Registration Crosshairs at major intersections
      const majorStep = gridStep * 2;
      const majorYOffset = -((scrollY * 0.14) % majorStep);
      for (let x = gridStep; x < width; x += majorStep) {
        for (let y = majorYOffset + gridStep; y < height; y += majorStep) {
          let boost = 0;
          if (isFinePointer && mouse.active && !isMobile) {
            const dist = Math.hypot(x - mouse.x, y - mouse.y);
            if (dist < 230) boost = 1 - dist / 230;
          }
          const alpha = 0.11 + boost * 0.58;
          const arm = 3 + boost * 3.5;
          ctx.strokeStyle =
            boost > 0.15
              ? `rgba(${r}, ${g}, ${b}, ${alpha})`
              : `rgba(244, 242, 236, ${alpha * 0.65})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x - arm, y + 0.5);
          ctx.lineTo(x + arm, y + 0.5);
          ctx.moveTo(x + 0.5, y - arm);
          ctx.lineTo(x + 0.5, y + arm);
          ctx.stroke();
        }
      }

      // 5. Orthogonal + 45° Precision Silicon PCB Circuit Traces & Laser Pulses
      for (let i = 0; i < traces.length; i++) {
        const tr = traces[i];
        const pts = tr.points;
        const trR = tr.isSecondary ? sr : r;
        const trG = tr.isSecondary ? sg : g;
        const trB = tr.isSecondary ? sb : b;

        // Subtle etched copper/silicon circuit track
        ctx.strokeStyle = `rgba(${trR}, ${trG}, ${trB}, ${isMobile ? 0.11 : 0.13})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let p = 1; p < pts.length; p++) {
          ctx.lineTo(pts[p].x, pts[p].y);
        }
        ctx.stroke();

        // Solder-pad terminal nodes
        const lastPt = pts[pts.length - 1];
        ctx.fillStyle = `rgba(${trR}, ${trG}, ${trB}, 0.28)`;
        ctx.beginPath();
        ctx.arc(lastPt.x, lastPt.y, 2.2, 0, Math.PI * 2);
        ctx.fill();

        if (!prefersReduced) {
          // Advance luminous laser data packet
          tr.pulsePos += tr.pulseSpeed * dt;
          if (tr.pulsePos - tr.pulseLength > tr.totalLength + 240) {
            tr.pulsePos = -60;
          }

          const headDist = tr.pulsePos;
          const tailDist = tr.pulsePos - tr.pulseLength;
          if (headDist > 0 && tailDist < tr.totalLength) {
            const clampedHead = Math.min(tr.totalLength, headDist);
            const clampedTail = Math.max(0, tailDist);
            const headPt = samplePointOnTrace(tr, clampedHead);
            const tailPt = samplePointOnTrace(tr, clampedTail);

            const grad = ctx.createLinearGradient(tailPt.x, tailPt.y, headPt.x, headPt.y);
            grad.addColorStop(0, `rgba(${trR}, ${trG}, ${trB}, 0)`);
            grad.addColorStop(0.65, `rgba(${trR}, ${trG}, ${trB}, 0.65)`);
            grad.addColorStop(1, `rgba(255, 255, 255, 0.95)`);

            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.8;
            ctx.beginPath();

            // Trace sub-path from tail to head cleanly around corners
            ctx.moveTo(tailPt.x, tailPt.y);
            let acc = 0;
            for (let s = 0; s < tr.segLengths.length; s++) {
              const segEnd = acc + tr.segLengths[s];
              if (segEnd > clampedTail && segEnd < clampedHead) {
                ctx.lineTo(pts[s + 1].x, pts[s + 1].y);
              }
              acc = segEnd;
            }
            ctx.lineTo(headPt.x, headPt.y);
            ctx.stroke();

            // Crisp glowing packet tip
            ctx.fillStyle = `rgba(${trR}, ${trG}, ${trB}, 0.95)`;
            ctx.beginPath();
            ctx.arc(headPt.x, headPt.y, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 6. Ultra-clean periodic horizontal laser calibration sweep (desktop & tablet)
      if (!prefersReduced && !isMobile) {
        scanY += 95 * dt;
        if (scanY > height + 360) scanY = -160;
        if (scanY > -40 && scanY < height + 40) {
          const sweepGrad = ctx.createLinearGradient(0, scanY - 36, 0, scanY + 2);
          sweepGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
          sweepGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0.065)`);
          ctx.fillStyle = sweepGrad;
          ctx.fillRect(0, scanY - 36, width, 38);

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.22)`;
          ctx.fillRect(0, scanY, width, 1);
        }
      }

      if (prefersReduced && rawDt >= 0) {
        // Render one static ultra-crisp frame if reduced motion is requested
        window.cancelAnimationFrame(animId);
      }
    };

    animId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(animId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      if (isFinePointer) {
        window.removeEventListener('mousemove', onMouseMove);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      aria-hidden="true"
    />
  );
};
