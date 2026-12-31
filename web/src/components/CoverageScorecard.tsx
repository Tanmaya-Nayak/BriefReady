'use client';

import type { CoverageItem } from '@/lib/schema';

const STATUS_STYLES: Record<CoverageItem['status'], string> = {
  covered: 'border-green-300 bg-green-100 text-green-900',
  unclear: 'border-amber-300 bg-amber-100 text-amber-900',
  missing: 'border-slate-300 bg-slate-100 text-slate-700',
};
const STATUS_LABELS: Record<CoverageItem['status'], string> = {
  covered: 'Covered',
  unclear: 'Unclear',
  missing: 'Missing',
};

/**
 * CoverageScorecard — improvement 3: live 7-category scorecard with an
 * accessible progress bar. Never claims the project is "ready".
 */
export default function CoverageScorecard({
  coverage,
  beforeCoverage,
  afterCoverage,
}: {
  coverage: { covered: number; total: number; categories: CoverageItem[] };
  beforeCoverage?: { covered: number; total: number };
  afterCoverage?: { covered: number; total: number };
}) {
  return (
    <section
      aria-labelledby="coverage-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="coverage-heading" className="text-sm font-semibold text-slate-900">
          Coverage scorecard
        </h2>
        <span className="text-sm font-semibold text-indigo-700">
          {coverage.covered}/{coverage.total} covered
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={coverage.covered}
        aria-valuemin={0}
        aria-valuemax={coverage.total}
        aria-label={`Coverage: ${coverage.covered} of ${coverage.total} categories covered`}
        className="mb-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className="h-full rounded-full bg-indigo-500 transition-all"
          style={{ width: `${(coverage.covered / Math.max(1, coverage.total)) * 100}%` }}
        />
      </div>

      {(beforeCoverage || afterCoverage) && beforeCoverage && afterCoverage && (
        <p className="mb-3 rounded-lg bg-indigo-50 p-2 text-xs text-indigo-900">
          Coverage before reply: {beforeCoverage.covered}/{beforeCoverage.total} → after
          reply: {afterCoverage.covered}/{afterCoverage.total}
        </p>
      )}

      <ul className="grid gap-2 sm:grid-cols-2">
        {coverage.categories.map((cat) => (
          <li
            key={cat.key}
            className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5"
          >
            <span
              className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLES[cat.status]}`}
            >
              {STATUS_LABELS[cat.status]}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-800">{cat.label}</p>
              <p className="text-xs text-slate-500">{cat.reason}</p>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-3 text-xs text-slate-400">
        Coverage measures which tracked categories are explicitly stated with verified
        quotes — it does not guarantee the project is ready. Always review open Unclear
        items.
      </p>
    </section>
  );
}
