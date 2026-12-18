import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export const MagneticCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [cursorText, setCursorText] = useState<string>('');
  const [isPointer, setIsPointer] = useState(false);
  const [pressed, setPressed] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const ringX = useSpring(rawX, { stiffness: 360, damping: 28, mass: 0.45 });
  const ringY = useSpring(rawY, { stiffness: 360, damping: 28, mass: 0.45 });

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
    const sync = () => {
      const ok = mq.matches;
      setEnabled(ok);
      document.body.classList.toggle('has-custom-cursor', ok);
    };
    sync();
    mq.addEventListener('change', sync);

    const onMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const labelEl = target.closest('[data-cursor]') as HTMLElement | null;
      if (labelEl) {
        setCursorText(labelEl.getAttribute('data-cursor') || '');
        setIsPointer(true);
        return;
      }

      setCursorText('');
      const interactive = target.closest('a, button, input, select, textarea, [role="button"]');
      setIsPointer(Boolean(interactive));
    };

    const onLeave = () => setVisible(false);
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);

    return () => {
      document.body.classList.remove('has-custom-cursor');
      mq.removeEventListener('change', sync);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, [rawX, rawY]);

  if (!enabled || !visible) return null;

  const hasLabel = cursorText.length > 0;

  return (
    <div className="pointer-events-none fixed inset-0 z-[200]" aria-hidden="true">
      {/* Precision center dot */}
      <motion.div
        style={{ x: rawX, y: rawY }}
        animate={{
          scale: hasLabel ? 0 : pressed ? 0.65 : 1,
        }}
        transition={{ duration: 0.14 }}
        className="fixed top-0 left-0 -ml-[3px] -mt-[3px] h-[6px] w-[6px] bg-[var(--accent)] shadow-[0_0_12px_var(--accent)]"
      />

      {/* Spring-tracked engineering reticle / contextual badge */}
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          width: hasLabel ? 92 : isPointer ? 46 : 30,
          height: hasLabel ? 32 : isPointer ? 46 : 30,
          marginLeft: hasLabel ? -46 : isPointer ? -23 : -15,
          marginTop: hasLabel ? -16 : isPointer ? -23 : -15,
          scale: pressed ? 0.86 : 1,
          borderRadius: hasLabel ? 2 : 999,
        }}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
        className={`fixed top-0 left-0 flex items-center justify-center border transition-colors duration-200 ${
          hasLabel
            ? 'border-[var(--accent)] bg-[var(--accent)] text-[#050506] shadow-[0_0_28px_rgba(var(--accent-rgb),0.55)]'
            : isPointer
              ? 'border-[var(--accent)] bg-[rgba(var(--accent-rgb),0.12)]'
              : 'border-[#F4F2EC]/45 bg-transparent'
        }`}
      >
        {hasLabel ? (
          <span className="font-[var(--font-mono)] text-[10px] font-semibold tracking-[0.16em]">
            {cursorText}
          </span>
        ) : (
          <>
            <span className="absolute -top-[3px] left-1/2 h-[4px] w-[1px] -translate-x-1/2 bg-[var(--accent)]/80" />
            <span className="absolute -bottom-[3px] left-1/2 h-[4px] w-[1px] -translate-x-1/2 bg-[var(--accent)]/80" />
            <span className="absolute top-1/2 -left-[3px] h-[1px] w-[4px] -translate-y-1/2 bg-[var(--accent)]/80" />
            <span className="absolute top-1/2 -right-[3px] h-[1px] w-[4px] -translate-y-1/2 bg-[var(--accent)]/80" />
          </>
        )}
      </motion.div>
    </div>
  );
};
