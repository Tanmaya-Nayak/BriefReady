'use client';

import type { ReviewResult, VagueTerm } from '@/lib/schema';
import type { SummaryCounts } from '@/utils/uiLogic';

/**
 * SummaryBar — live counts, confidence bar, mode badge, warnings, vague chips.
 */
export default function SummaryBar({
  counts,
  meta,
  vagueTerms,
  onVagueTermClick,
}: {
  counts: SummaryCounts;
  meta: ReviewResult['meta'];
  vagueTerms: VagueTerm[];
  onVagueTermClick?: (term: VagueTerm) => void;
}) {
  const total = Math.max(1, counts.confirmed + counts.unclear + counts.missing);
  const pct = (n: number) => `${Math.round((n / total) * 100)}%`;

  return (
    <section
      aria-labelledby="summary-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 id="summary-heading" className="sr-only">
        Review summary
      </h2>

      {/* Confidence bar — one glance, no words needed */}
      <div
        role="img"
        aria-label={`Confidence overview: ${counts.confirmed} confirmed, ${counts.unclear} unclear, ${counts.missing} missing`}
        className="mb-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-100"
      >
        <div className="bg-green-500" style={{ width: pct(counts.confirmed) }} />
        <div className="bg-amber-400" style={{ width: pct(counts.unclear) }} />
        <div className="bg-slate-400" style={{ width: pct(counts.missing) }} />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-green-300 bg-green-100 px-3 py-1 text-sm font-medium text-green-900">
          Confirmed {counts.confirmed}
        </span>
        <span className="rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-sm font-medium text-amber-900">
          Unclear {counts.unclear}
        </span>
        <span className="rounded-full border border-slate-400 bg-slate-200 px-3 py-1 text-sm font-medium text-slate-900">
          Missing {counts.missing}
        </span>
        <span className="rounded-full border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-700">
          Vague terms {counts.vague}
        </span>
        <span className="rounded-full border border-slate-300 bg-white px-3 py-1 text-sm font-medium text-slate-700">
          Needs manual review {counts.needsReview}
        </span>

        <span className="ml-auto flex items-center gap-2">
          {meta.modeUsed === 'ai' && (
            <span className="rounded-full border border-green-300 bg-green-50 px-3 py-1 text-xs font-medium text-green-900">
              AI mode · {meta.modelUsed ?? 'gemini'}
            </span>
          )}
          {meta.modeUsed === 'rules-only' && (
            <span className="rounded-full border border-slate-300 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
              {meta.modeRequested === 'local'
                ? 'Local mode · extracted on-device · no external AI called'
                : 'Rules-only mode · no external AI called'}
            </span>
          )}
          <span className="text-xs text-slate-400">
            Processed in {(meta.processingMs / 1000).toFixed(1)}s
          </span>
        </span>
      </div>

      {meta.modeUsed === 'rules-only-fallback' && (
        <p
          role="status"
          className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
        >
          {meta.warning ??
            'AI service unavailable — showing rules-only result. Please review items manually.'}
        </p>
      )}
      {meta.languageWarning && (
        <p className="mt-2 rounded-lg bg-sky-50 p-2 text-xs text-sky-900">
          Language support may be limited. Quotes remain in the original language.
        </p>
      )}
      {meta.lengthWarning && (
        <p className="mt-2 text-xs text-slate-500">
          Long request (&gt;6,000 characters) — double-check coverage.
        </p>
      )}

      {vagueTerms.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600">Vague terms detected:</span>
          {vagueTerms.map((v, i) => (
            <button
              key={`${v.phrase}-${i}`}
              onClick={() => onVagueTermClick?.(v)}
              title={v.reason}
              className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs text-amber-900 hover:bg-amber-100 focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              {v.phrase}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
