'use client';

import { useEffect, useState } from 'react';

/**
 * ThemeControls — one option changes the whole theme (accent colour +
 * background gradient + surfaces). Five dark/neon themes; the choice is
 * persisted in localStorage and applied via data-theme on <html> so the
 * CSS variables in globals.css restyle every component.
 */

type ThemeKey = 'midnight' | 'cyberpunk' | 'neon' | 'synthwave' | 'ocean';

interface ThemeOption {
  key: ThemeKey;
  label: string;
  hint: string;
  /** Preview swatch for the picker button. */
  preview: string;
}

const THEMES: ThemeOption[] = [
  {
    key: 'midnight',
    label: 'Midnight',
    hint: 'Deep navy with bright blue accent',
    preview: 'linear-gradient(135deg, #060b16 0%, #0b1a33 50%, #081527 100%)',
  },
  {
    key: 'cyberpunk',
    label: 'Cyberpunk',
    hint: 'Hot magenta on deep violet',
    preview: 'linear-gradient(135deg, #0b0418 0%, #23093f 50%, #2a0b33 100%)',
  },
  {
    key: 'neon',
    label: 'Neon',
    hint: 'Bright green on near-black',
    preview: 'linear-gradient(135deg, #02110a 0%, #052615 50%, #031a0f 100%)',
  },
  {
    key: 'synthwave',
    label: 'Synthwave',
    hint: 'Orange on dark violet',
    preview: 'linear-gradient(135deg, #150726 0%, #2b0f4a 50%, #3d1238 100%)',
  },
  {
    key: 'ocean',
    label: 'Ocean',
    hint: 'Teal on deep blue-green',
    preview: 'linear-gradient(135deg, #021418 0%, #042c33 50%, #021e26 100%)',
  },
];

const STORAGE_THEME = 'briefready_theme';

export default function ThemeControls() {
  const [theme, setTheme] = useState<ThemeKey>('midnight');

  // Load the saved theme once on mount.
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

  // Apply + persist on every change (including the initial default).
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_THEME, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  return (
    <details className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm">
      <summary className="cursor-pointer select-none font-medium text-slate-700">
        Theme
      </summary>
      <div className="mt-3">
        <p className="mb-2 text-xs text-slate-500">
          One choice sets the accent colour and the background gradient together.
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {THEMES.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTheme(t.key)}
              aria-pressed={theme === t.key}
              aria-label={`${t.label} theme — ${t.hint}`}
              title={t.hint}
              className="flex flex-col items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium text-[var(--text-strong)]"
              style={{ background: t.preview }}
            >
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded-full"
                style={{
                  background: 'var(--accent-bright)',
                  boxShadow: '0 0 8px var(--accent-glow)',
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
