'use client';

export type Mode = 'ai' | 'local';

const MODES: { value: Mode; label: string; hint: string }[] = [
  { value: 'ai', label: 'AI', hint: 'Gemini extraction — best quality, text is sent to Google AI Studio' },
  {
    value: 'local',
    label: 'Local',
    hint: 'In-browser extraction + server quote verification — no external AI is called',
  },
];

/**
 * HeaderBar — title, tagline, mode switch (AI / Local), Privacy & About buttons.
 */
export default function HeaderBar({
  mode,
  onChangeMode,
  onOpenPrivacy,
  onOpenAbout,
}: {
  mode: Mode;
  onChangeMode: (mode: Mode) => void;
  onOpenPrivacy: () => void;
  onOpenAbout: () => void;
}) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 py-5">
        <div className="mr-auto">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">BriefReady</h1>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
              HOGWARTS_COD3RS
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Turn a messy request into a clear brief. No assumptions shown as facts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="radiogroup"
            aria-label="Extraction mode"
            className="flex shrink-0 overflow-hidden rounded-full border border-slate-300 bg-white"
          >
            {MODES.map((m) => (
              <button
                key={m.value}
                role="radio"
                aria-checked={mode === m.value}
                title={m.hint}
                onClick={() => onChangeMode(m.value)}
                className={`whitespace-nowrap px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-inset ${
                  mode === m.value
                    ? m.value === 'local'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <button
            onClick={onOpenPrivacy}
            className="shrink-0 whitespace-nowrap rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Privacy note
          </button>
          <button
            onClick={onOpenAbout}
            className="shrink-0 whitespace-nowrap rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            About &amp; AI disclosure
          </button>
        </div>
      </div>
    </header>
  );
}
