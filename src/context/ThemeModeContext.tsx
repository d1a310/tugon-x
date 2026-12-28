import React, { createContext, useContext, useEffect, useState } from 'react';

export type EngineMode = 'obsidian' | 'neon' | 'thermal' | 'blueprint';

interface EngineModeContextValue {
  mode: EngineMode;
  setMode: (mode: EngineMode) => void;
  cycleMode: () => void;
}

export const ENGINE_ORDER: EngineMode[] = ['blueprint', 'obsidian', 'neon', 'thermal'];

const STORAGE_KEY = 'tugonx_engine_mode_v2';

const EngineModeContext = createContext<EngineModeContextValue | null>(null);

export const EngineModeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<EngineMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as EngineMode | null;
      if (saved && ENGINE_ORDER.includes(saved)) return saved;
    } catch {
      // ignore
    }
    return 'blueprint';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-engine', mode);
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // ignore
    }
  }, [mode]);

  const cycleMode = () => {
    setMode((prev) => {
      const idx = ENGINE_ORDER.indexOf(prev);
      return ENGINE_ORDER[(idx + 1) % ENGINE_ORDER.length];
    });
  };

  return (
    <EngineModeContext.Provider value={{ mode, setMode, cycleMode }}>
      {children}
    </EngineModeContext.Provider>
  );
};

export function useEngineMode(): EngineModeContextValue {
  const ctx = useContext(EngineModeContext);
  if (!ctx) throw new Error('useEngineMode must be used within EngineModeProvider');
  return ctx;
}

export const ENGINE_META: Record<
  EngineMode,
  {
    code: string;
    label: string;
    short: string;
    hex: string;
    secondaryHex: string;
    bgHex: string;
    rgb: [number, number, number];
    secondaryRgb: [number, number, number];
  }
> = {
  obsidian: {
    code: '01',
    label: 'OBZİDYEN BAKIR',
    short: 'BAKIR',
    hex: '#FF4500',
    secondaryHex: '#E0A86E',
    bgHex: '#050507',
    rgb: [255, 69, 0],
    secondaryRgb: [224, 168, 110],
  },
  neon: {
    code: '02',
    label: 'NEON YEŞİL LAB',
    short: 'NEON YEŞİL',
    hex: '#00FF66',
    secondaryHex: '#7CFFAC',
    bgHex: '#040806',
    rgb: [0, 255, 102],
    secondaryRgb: [124, 255, 172],
  },
  thermal: {
    code: '03',
    label: 'FLIR TERMAL',
    short: 'TERMAL',
    hex: '#FF2448',
    secondaryHex: '#FFBE0B',
    bgHex: '#070408',
    rgb: [255, 36, 72],
    secondaryRgb: [255, 190, 11],
  },
  blueprint: {
    code: '04',
    label: 'SİLİKON CAD',
    short: 'CAD MAVİ',
    hex: '#00E5FF',
    secondaryHex: '#7C8CFF',
    bgHex: '#030711',
    rgb: [0, 229, 255],
    secondaryRgb: [124, 140, 255],
  },
};
