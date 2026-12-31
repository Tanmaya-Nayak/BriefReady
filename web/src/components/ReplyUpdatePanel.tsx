'use client';

import type { FieldChange, Label, ReplyUpdateResult } from '@/lib/schema';
import { SAMPLE_REPLY } from '@/lib/samples';

const MAX_CHARS = 8000;

const STATUS_STYLES: Record<FieldChange['status'], string> = {
  newly_confirmed: 'border-green-300 bg-green-100 text-green-900',
  updated: 'border-blue-300 bg-blue-100 text-blue-900',
  still_to_confirm: 'border-amber-300 bg-amber-100 text-amber-900',
  unchanged: 'border-slate-300 bg-slate-100 text-slate-600',
  now_unclear: 'border-amber-300 bg-amber-100 text-amber-900',
};
const STATUS_LABELS: Record<FieldChange['status'], string> = {
  newly_confirmed: 'Newly confirmed',
  updated: 'Updated',
  still_to_confirm: 'Still to be confirmed',
  unchanged: 'Unchanged',
  now_unclear: 'Now unclear',
};
const LABEL_PILL: Record<Label, string> = {
  Confirmed: 'border-green-300 bg-green-100 text-green-900',
  Unclear: 'border-amber-300 bg-amber-100 text-amber-900',
  Missing: 'border-slate-400 bg-slate-200 text-slate-900',
};

function LabelPill({ label }: { label: Label }) {
  return (
    <span className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${LABEL_PILL[label]}`}>
      {label}
    </span>
  );
}

/**
 * ReplyUpdatePanel — improvement 2: paste the client's reply, see exactly
 * what changed. Nothing unverified becomes fact.
 */
export default function ReplyUpdatePanel({
  replyText,
  onReplyTextChange,
  onApply,
  onReset,
  isApplying,
  hasReview,
  error,
  replyResult,
  restoredMessage,
}: {
  replyText: string;
  onReplyTextChange: (text: string) => void;
  onApply: () => void;
  onReset: () => void;
  isApplying: boolean;
  hasReview: boolean;
  error: string | null;
  replyResult: ReplyUpdateResult | null;
  restoredMessage: string | null;
}) {
  return (
    <section
      aria-labelledby="reply-heading"
      className="rounded-xl border-2 border-indigo-200 bg-white p-5 shadow-sm"
    >
      <h2 id="reply-heading" className="text-sm font-semibold text-slate-900">
        Client reply update
      </h2>
      <p className="mt-1 text-xs text-slate-500">
        Paste what the client replied. We verify quotes against the reply and show exactly
        what changed — nothing unverified becomes fact.
      </p>

      <div className="mt-3">
        <label htmlFor="reply-input" className="sr-only">
          Client reply text
        </label>
        <textarea
          id="reply-input"
          value={replyText}
          onChange={(e) => onReplyTextChange(e.target.value)}
          maxLength={MAX_CHARS}
          rows={4}
          placeholder="Paste the client's reply here…"
          className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
        <p className="mt-1 text-right text-xs text-slate-400">
          {replyText.length.toLocaleString()}/{MAX_CHARS.toLocaleString()}
        </p>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          onClick={() => onReplyTextChange(SAMPLE_REPLY.text)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          Load sample client reply
        </button>
        <button
          onClick={onApply}
          disabled={!hasReview || isApplying || replyText.trim().length === 0}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isApplying ? (
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
              />
              Extracting and verifying client&apos;s reply…
            </span>
          ) : (
            'Apply client reply'
          )}
        </button>
        {replyResult && (
          <button
            onClick={onReset}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Reset to original review
          </button>
        )}
      </div>

      {!hasReview && (
        <p className="mt-2 text-xs text-slate-500">
          Run a review first — then paste the client&apos;s reply here.
        </p>
      )}

      {restoredMessage && (
        <p role="status" className="mt-2 rounded-lg bg-green-50 p-2 text-xs text-green-800">
          ✓ {restoredMessage}
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          <span>{error}</span>
          <button
            onClick={onApply}
            disabled={isApplying}
            className="shrink-0 rounded-md border border-red-300 bg-white px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100 focus-visible:ring-2 focus-visible:ring-red-400"
          >
            Retry
          </button>
        </div>
      )}

      {replyResult && (
        <div className="mt-4 space-y-4">
          {/* ---- Before vs After table ---- */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-sm">
              <caption className="sr-only">
                What changed after applying the client reply
              </caption>
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
                  <th scope="col" className="py-2 pr-3">Category</th>
                  <th scope="col" className="py-2 pr-3">Before</th>
                  <th scope="col" className="py-2 pr-3">After</th>
                  <th scope="col" className="py-2">Change</th>
                </tr>
              </thead>
              <tbody>
                {replyResult.changes.map((c) => (
                  <tr
                    key={c.fieldKey}
                    className={`border-b border-slate-100 ${
                      c.status !== 'unchanged' ? 'bg-indigo-50/60' : ''
                    }`}
                  >
                    <td className="py-2 pr-3 font-medium text-slate-800">{c.label}</td>
                    <td className="py-2 pr-3">
                      <LabelPill label={c.beforeLabel} />
                      <span className="mt-0.5 block font-mono text-xs text-slate-500">
                        {c.beforeText}
                      </span>
                    </td>
                    <td className="py-2 pr-3">
                      <LabelPill label={c.afterLabel} />
                      <span className="mt-0.5 block font-mono text-xs text-slate-500">
                        {c.afterText}
                      </span>
                    </td>
                    <td className="py-2">
                      <span
                        className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLES[c.status]}`}
                      >
                        {STATUS_LABELS[c.status]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ---- Change trail ---- */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
              Change trail
            </h3>
            <ul className="list-disc space-y-0.5 pl-5 text-sm text-slate-700">
              {replyResult.changeTrail.length > 0 ? (
                replyResult.changeTrail.map((line, i) => <li key={i}>{line}</li>)
              ) : (
                <li>No tracked fields changed.</li>
              )}
            </ul>
          </div>

          {/* ---- Unverified quotes from the reply ---- */}
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
            <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-amber-900">
              Unverified quotes from reply ({replyResult.replyNeedsManualReview.length})
            </h3>
            {replyResult.replyNeedsManualReview.length === 0 ? (
              <p className="text-sm text-amber-900">
                ✓ 0 unverified reply quotes — every reply quote verified word-for-word.
              </p>
            ) : (
              <>
                <p className="mb-2 text-xs text-amber-800">
                  These quotes from the reply could not be verified word-for-word and were
                  NOT added to the brief.
                </p>
                <ul className="space-y-1.5">
                  {replyResult.replyNeedsManualReview.map((item) => (
                    <li key={item.id} className="rounded-md border border-amber-200 bg-white p-2 text-sm">
                      <p className="font-medium text-slate-900">{item.point}</p>
                      {item.attemptedQuote && (
                        <p className="font-mono text-xs text-slate-600">
                          Attempted: &ldquo;{item.attemptedQuote}&rdquo;
                        </p>
                      )}
                      <p className="text-xs text-slate-500">{item.reason}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
