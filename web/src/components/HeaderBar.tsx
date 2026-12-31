'use client';

/**
 * HeaderBar — title, tagline, Rules-only toggle, Privacy & About buttons.
 */
export default function HeaderBar({
  rulesOnly,
  onToggleRulesOnly,
  onOpenPrivacy,
  onOpenAbout,
}: {
  rulesOnly: boolean;
  onToggleRulesOnly: () => void;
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

        <div className="flex items-center gap-3">
          <button
            role="switch"
            aria-checked={rulesOnly}
            onClick={onToggleRulesOnly}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              rulesOnly
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span
              aria-hidden="true"
              className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                rulesOnly ? 'bg-emerald-500' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                  rulesOnly ? 'translate-x-3.5' : 'translate-x-0.5'
                }`}
              />
            </span>
            Rules-only mode: {rulesOnly ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={onOpenPrivacy}
            className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Privacy note
          </button>
          <button
            onClick={onOpenAbout}
            className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            About &amp; AI disclosure
          </button>
        </div>
      </div>
    </header>
  );
}
