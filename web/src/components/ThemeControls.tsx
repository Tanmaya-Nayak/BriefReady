'use client';

import { useEffect, useState } from 'react';

/**
 * ThemeControls — one option changes the whole theme (accent colour +
 * background gradient + surfaces + gradients on every panel, button and
 * text box). Five dark/neon themes; Synthwave is the default. The choice
 * is persisted in localStorage and applied via data-theme on <html> so the
 * CSS variables in globals.css restyle every component.
 */

type ThemeKey = 'synthwave' | 'midnight' | 'cyberpunk' | 'neon' | 'ocean';

interface ThemeOption {
  key: ThemeKey;
  label: string;
  hint: string;
  /** Preview gradient for the picker button. */
  preview: string;
  /** Swatch dot colour for this theme's accent. */
  dot: string;
}

const THEMES: ThemeOption[] = [
  {
    key: 'synthwave',
    label: 'Synthwave',
    hint: 'Orange + magenta on dark violet',
    preview: 'linear-gradient(135deg, #12051f 0%, #54124d 50%, #2d0c4e 100%)',
    dot: '#fdba74',
  },
  {
    key: 'midnight',
    label: 'Midnight',
    hint: 'Deep navy with blue + cyan glow',
    preview: 'linear-gradient(135deg, #030916 0%, #103a80 50%, #0a1f4a 100%)',
    dot: '#7dd3fc',
  },
  {
    key: 'cyberpunk',
    label: 'Cyberpunk',
    hint: 'Hot magenta + electric violet',
    preview: 'linear-gradient(135deg, #080213 0%, #4e0b57 50%, #23083f 100%)',
    dot: '#f9a8d4',
  },
  {
    key: 'neon',
    label: 'Neon',
    hint: 'Bright green + emerald on near-black',
    preview: 'linear-gradient(135deg, #010b06 0%, #0a5232 50%, #042a17 100%)',
    dot: '#86efac',
  },
  {
    key: 'ocean',
    label: 'Ocean',
    hint: 'Teal + aqua on deep blue-green',
    preview: 'linear-gradient(135deg, #011217 0%, #0a566b 50%, #043040 100%)',
    dot: '#5eead4',
  },
];

const STORAGE_THEME = 'briefready_theme_v2';
const DEFAULT_THEME: ThemeKey = 'synthwave';

export default function ThemeControls() {
  const [theme, setTheme] = useState<ThemeKey>(DEFAULT_THEME);

  // Load the saved theme once on mount; otherwise stay on the default.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME);
      if (saved && THEMES.some((t) => t.key === saved)) {
        setTheme(saved as ThemeKey);
      }
    } catch {
      /* localStorage unavailable — keep default */
    }
  }, []);

  // Apply on every change (including the initial default).
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const chooseTheme = (key: ThemeKey) => {
    setTheme(key);
    try {
      localStorage.setItem(STORAGE_THEME, key);
    } catch {
      /* ignore */
    }
  };

  const active = THEMES.find((t) => t.key === theme) ?? THEMES[0];

  return (
    <details className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm">
      <summary className="cursor-pointer select-none font-medium text-slate-700">
        Theme: <span className="text-indigo-700">{active.label}</span>
      </summary>
      <div className="mt-3">
        <p className="mb-2 text-xs text-slate-500">
          One choice sets the accent colour, background gradient, buttons and text boxes.
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {THEMES.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => chooseTheme(t.key)}
              aria-pressed={theme === t.key}
              aria-label={`${t.label} theme — ${t.hint}`}
              title={t.hint}
              className="theme-swatch flex flex-col items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold"
              style={{ background: t.preview }}
            >
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded-full"
                style={{
                  background: t.dot,
                  boxShadow: `0 0 8px ${t.dot}`,
                }}
              />
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </details>
  );
}
