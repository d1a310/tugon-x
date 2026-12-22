import React from 'react';

interface TugonLogoProps {
  compact?: boolean;
  inverted?: boolean;
  className?: string;
}

export const TugonLogo: React.FC<TugonLogoProps> = ({
  compact = false,
  inverted = false,
  className = '',
}) => {
  return (
    <div className={`group inline-flex items-center gap-2.5 select-none sm:gap-3.5 ${className}`}>
      <div
        className={`clip-notch-tr relative flex h-9 w-9 shrink-0 items-center justify-center border transition-all duration-300 sm:h-10 sm:w-10 ${
          inverted
            ? 'border-[#0A0A0D]/25 bg-[#0A0A0D] group-hover:border-[var(--accent)]'
            : 'border-white/20 bg-[#0C0C0F] group-hover:border-[var(--accent)] group-hover:shadow-[0_0_24px_rgba(var(--accent-rgb),0.45)]'
        }`}
      >
        <svg viewBox="0 0 48 48" className="h-5 w-5 sm:h-6 sm:w-6" fill="none" aria-hidden="true">
          <path d="M6 10H38L34.5 16.5H24.5V38H18V16.5H9.5L6 10Z" fill="#F4F2EC" />
          <path d="M29 22L40 38H33.5L26 27.2L29 22Z" fill="var(--accent)" />
          <path d="M36.5 22L31 30.2L34 34.8L42 22H36.5Z" fill="var(--accent-2)" />
        </svg>
        <span className="pointer-events-none absolute top-0 left-0 h-1.5 w-1.5 bg-[var(--accent)]" />
      </div>

      {!compact && (
        <div className="flex min-w-0 flex-col leading-none">
          <div
            className={`flex items-baseline gap-0.5 whitespace-nowrap font-display text-[15px] font-bold tracking-[0.06em] sm:text-lg sm:tracking-[0.1em] ${
              inverted ? 'text-[#0A0A0D]' : 'text-[#F4F2EC]'
            }`}
          >
            <span>TUGON</span>
            <span className="text-[var(--accent)]">-X</span>
          </div>
          <span
            className={`mt-1 whitespace-nowrap font-mono text-[8px] font-medium tracking-[0.08em] sm:text-[9px] sm:tracking-[0.16em] ${
              inverted ? 'text-[#0A0A0D]/60' : 'text-[#F4F2EC]/50'
            }`}
          >
            BİLGİSAYAR // KAYSERİ
          </span>
        </div>
      )}
    </div>
  );
};
