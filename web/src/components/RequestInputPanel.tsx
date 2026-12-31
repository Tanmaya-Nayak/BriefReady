'use client';

import { useState } from 'react';
import { SAMPLES } from '@/lib/samples';

const MAX_CHARS = 8000;
const SOFT_WARN = 6000;

/** Short, readable display text for the sample request buttons (UI-only). */
const SAMPLE_META: Record<string, { title: string; hint: string }> = {
  bakery: { title: 'Bakery (vague)', hint: 'Casual request with soft scope' },
  negation: { title: 'Negation & dates', hint: 'Hard deadline and exclusions' },
  contradiction: { title: 'Contradiction', hint: 'Conflicting urgency and budget' },
  detailed: { title: 'Detailed brief', hint: 'Full scope, dates, budget, sign-off' },
};

/**
 * RequestInputPanel — paste area, sample chips, primary Review action.
 */
export default function RequestInputPanel({
  inputText,
  onInputChange,
  onSubmit,
  onClear,
  isLoading,
  error,
  mode,
}: {
  inputText: string;
  onInputChange: (text: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  isLoading: boolean;
  error: string | null;
  mode: 'ai' | 'local';
}) {
  const [touched, setTouched] = useState(false);
  const trimmed = inputText.trim();
  const empty = trimmed.length === 0;
  const nearLimit = inputText.length > SOFT_WARN;

  return (
    <section
      aria-labelledby="input-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="request-input" id="input-heading" className="text-sm font-semibold text-slate-900">
          Paste project request
        </label>
        <span className={`text-xs ${nearLimit ? 'text-amber-700' : 'text-slate-500'}`}>
          {inputText.length.toLocaleString()}/{MAX_CHARS.toLocaleString()}
          {nearLimit ? ' — getting long, double-check coverage' : ''}
        </span>
      </div>

      <p className="mb-2 text-xs font-medium text-slate-600">
        Start with a sample request:
      </p>
      <div className="mb-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {SAMPLES.map((s) => {
          const meta = SAMPLE_META[s.id] ?? {
            title: s.label.replace(/^Sample:\s*/i, ''),
            hint: 'Load this sample request',
          };
          const isActive = trimmed === s.text.trim();
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onInputChange(s.text)}
              aria-pressed={isActive}
              title={`Load sample: ${meta.title}`}
              className="sample-chip rounded-lg px-3 py-2.5 text-left"
            >
              <span className="sample-chip-title block text-xs font-semibold">
                {meta.title}
              </span>
              <span className="sample-chip-hint mt-0.5 block text-[11px] leading-snug">
                {meta.hint}
              </span>
            </button>
          );
        })}
      </div>

      <textarea
        id="request-input"
        value={inputText}
        onChange={(e) => onInputChange(e.target.value)}
        onBlur={() => setTouched(true)}
        maxLength={MAX_CHARS}
        rows={6}
        placeholder="Hi! Can you build a modern website for my bakery quickly? …"
        className="w-full rounded-lg border border-slate-300 bg-white p-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        aria-describedby="input-hint"
      />
      <p id="input-hint" className="mt-1 text-xs text-slate-500">
        Pick a sample or paste your own request, then click <strong>Review brief</strong>.
      </p>

      {touched && empty && (
        <p className="mt-2 text-sm text-amber-700" role="status">
          Paste a project request to review.
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          <span>{error}</span>
          <button
            onClick={onSubmit}
            disabled={isLoading}
            className="shrink-0 rounded-md border border-red-300 bg-white px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100 focus-visible:ring-2 focus-visible:ring-red-400"
          >
            Retry
          </button>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          onClick={onSubmit}
          disabled={empty || isLoading}
          className="rounded-lg bg-indigo-600 px-6 py-2.5 text-base font-semibold text-white shadow-sm hover:bg-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isLoading ? (
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
              />
              Reviewing &amp; verifying quotes…
            </span>
          ) : (
            'Review brief'
          )}
        </button>
        <button
          onClick={onClear}
          disabled={isLoading}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50"
        >
          Clear
        </button>
        {isLoading && mode === 'ai' && (
          <span className="text-xs text-slate-500" aria-live="polite">
            AI extraction usually takes 3–8 seconds
          </span>
        )}
        {isLoading && mode === 'local' && (
          <span className="text-xs text-emerald-700" aria-live="polite">
            Extracting with local rules — no AI call is made
          </span>
        )}
      </div>
    </section>
  );
}
