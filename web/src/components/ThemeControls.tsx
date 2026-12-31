'use client';

import { useEffect, useState } from 'react';

/**
 * ThemeControls — accent colour + gradient background picker (persisted in
 * localStorage). Applies CSS variables on <html>; globals.css maps the
 * existing indigo utilities to --accent so no component classes change.
 */

type AccentKey = 'indigo' | 'emerald' | 'rose' | 'amber' | 'violet';
type BackgroundKey = 'mist' | 'warm' | 'mint' | 'dusk' | 'blush';

interface AccentOption {
  key: AccentKey;
  label: string;
  swatch: string;
  vars: Record<string, string>;
}

interface BackgroundOption {
  key: BackgroundKey;
  label: string;
  swatch: string;
  gradient: string;
}

const ACCENTS: AccentOption[] = [
  {
    key: 'indigo',
    label: 'Indigo',
    swatch: '#4f46e5',
    vars: {
      '--accent': '#4f46e5',
      '--accent-strong': '#4338ca',
      '--accent-soft': '#eef2ff',
      '--accent-soft-strong': '#e0e7ff',
      '--accent-border': '#c7d2fe',
      '--accent-border-strong': '#a5b4fc',
      '--accent-ring': '#6366f1',
      '--accent-text': '#312e81',
    },
  },
  {
    key: 'emerald',
    label: 'Emerald',
    swatch: '#059669',
    vars: {
      '--accent': '#059669',
      '--accent-strong': '#047857',
      '--accent-soft': '#ecfdf5',
      '--accent-soft-strong': '#d1fae5',
      '--accent-border': '#a7f3d0',
      '--accent-border-strong': '#6ee7b7',
      '--accent-ring': '#10b981',
      '--accent-text': '#064e3b',
    },
  },
  {
    key: 'rose',
    label: 'Rose',
    swatch: '#e11d48',
    vars: {
      '--accent': '#e11d48',
      '--accent-strong': '#be123c',
      '--accent-soft': '#fff1f2',
      '--accent-soft-strong': '#ffe4e6',
      '--accent-border': '#fecdd3',
      '--accent-border-strong': '#fda4af',
      '--accent-ring': '#f43f5e',
      '--accent-text': '#881337',
    },
  },
  {
    key: 'amber',
    label: 'Amber',
    swatch: '#d97706',
    vars: {
      '--accent': '#d97706',
      '--accent-strong': '#b45309',
      '--accent-soft': '#fffbeb',
      '--accent-soft-strong': '#fef3c7',
      '--accent-border': '#fde68a',
      '--accent-border-strong': '#fcd34d',
      '--accent-ring': '#f59e0b',
      '--accent-text': '#78350f',
    },
  },
  {
    key: 'violet',
    label: 'Violet',
    swatch: '#7c3aed',
    vars: {
      '--accent': '#7c3aed',
      '--accent-strong': '#6d28d9',
      '--accent-soft': '#f5f3ff',
      '--accent-soft-strong': '#ede9fe',
      '--accent-border': '#ddd6fe',
      '--accent-border-strong': '#c4b5fd',
      '--accent-ring': '#8b5cf6',
      '--accent-text': '#4c1d95',
    },
  },
];

const BACKGROUNDS: BackgroundOption[] = [
  {
    key: 'mist',
    label: 'Mist',
    swatch: '#eef2f7',
    gradient: 'linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%)',
  },
  {
    key: 'warm',
    label: 'Warm',
    swatch: '#ffedd5',
    gradient: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 50%, #fef3c7 100%)',
  },
  {
    key: 'mint',
    label: 'Mint',
    swatch: '#d1fae5',
    gradient: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #f0fdfa 100%)',
  },
  {
    key: 'dusk',
    label: 'Dusk',
    swatch: '#e0e7ff',
    gradient: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 50%, #f5f3ff 100%)',
  },
  {
    key: 'blush',
    label: 'Blush',
    swatch: '#ffe4e6',
    gradient: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 50%, #fdf2f8 100%)',
  },
];

const ACCENT_STORAGE = 'briefready_accent';
const BG_STORAGE = 'briefready_bg';

function applyAccent(key: AccentKey) {
  const opt = ACCENTS.find((a) => a.key === key) ?? ACCENTS[0];
  const root = document.documentElement;
  root.setAttribute('data-accent', opt.key);
  for (const [name, value] of Object.entries(opt.vars)) {
    root.style.setProperty(name, value);
  }
}

function applyBackground(key: BackgroundKey) {
  const opt = BACKGROUNDS.find((b) => b.key === key) ?? BACKGROUNDS[0];
  document.documentElement.style.setProperty('--bg-gradient', opt.gradient);
}

export default function ThemeControls() {
  const [accent, setAccent] = useState<AccentKey>('indigo');
  const [bg, setBg] = useState<BackgroundKey>('mist');

  // Load saved choices once on mount.
  useEffect(() => {
    try {
      const savedAccent = localStorage.getItem(ACCENT_STORAGE);
      const savedBg = localStorage.getItem(BG_STORAGE);
      if (savedAccent && ACCENTS.some((a) => a.key === savedAccent)) {
        setAccent(savedAccent as AccentKey);
      }
      if (savedBg && BACKGROUNDS.some((b) => b.key === savedBg)) {
        setBg(savedBg as BackgroundKey);
      }
    } catch {
      /* localStorage unavailable — keep defaults */
    }
  }, []);

  // Apply + persist on every change (including the initial default).
  useEffect(() => {
    applyAccent(accent);
    try {
      localStorage.setItem(ACCENT_STORAGE, accent);
    } catch {
      /* ignore */
    }
  }, [accent]);

  useEffect(() => {
    applyBackground(bg);
    try {
      localStorage.setItem(BG_STORAGE, bg);
    } catch {
      /* ignore */
    }
  }, [bg]);

  return (
    <details className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm">
      <summary className="cursor-pointer select-none font-medium text-slate-700">
        Theme
      </summary>
      <div className="mt-3 space-y-3">
        <div>
          <p className="mb-1.5 text-xs font-medium text-slate-500">Accent colour</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Accent colour">
            {ACCENTS.map((a) => (
              <button
                key={a.key}
                type="button"
                onClick={() => setAccent(a.key)}
                aria-label={`${a.label} accent`}
                aria-pressed={accent === a.key}
                title={a.label}
                className={`h-6 w-6 rounded-full border-2 ${
                  accent === a.key ? 'border-slate-900' : 'border-transparent'
                } focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700`}
                style={{ backgroundColor: a.swatch }}
              />
            ))}
          </div>
        </div>
        <div>
          <p className="mb-1.5 text-xs font-medium text-slate-500">Background gradient</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Background gradient">
            {BACKGROUNDS.map((b) => (
              <button
                key={b.key}
                type="button"
                onClick={() => setBg(b.key)}
                aria-label={`${b.label} background`}
                aria-pressed={bg === b.key}
                title={b.label}
                className={`h-6 w-10 rounded-md border-2 ${
                  bg === b.key ? 'border-slate-900' : 'border-slate-200'
                } focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-700`}
                style={{ background: b.gradient }}
              />
            ))}
          </div>
        </div>
      </div>
    </details>
  );
}
