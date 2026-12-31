'use client';

import { useState } from 'react';
import type { Label, ReviewPoint } from '@/lib/schema';
import { canPromoteToConfirmed, quoteMatchesSource } from '@/utils/uiLogic';

const LABEL_STYLES: Record<Label, string> = {
  Confirmed: 'border-green-300 bg-green-100 text-green-900',
  Unclear: 'border-amber-300 bg-amber-100 text-amber-900',
  Missing: 'border-slate-400 bg-slate-200 text-slate-900',
};
const LABEL_ICONS: Record<Label, string> = {
  Confirmed: '✓',
  Unclear: '?',
  Missing: '○',
};

/**
 * PointCard — one labeled point: pill, quote evidence, reason, inline edit.
 * The card is a keyboard-accessible div (no nested buttons: Edit is a sibling).
 */
export default function PointCard({
  point,
  sourceText,
  replyText,
  isSelected,
  onSelect,
  onSave,
}: {
  point: ReviewPoint;
  sourceText: string;
  replyText?: string;
  isSelected: boolean;
  onSelect: () => void;
  onSave: (edited: ReviewPoint) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draftPoint, setDraftPoint] = useState(point.point);
  const [draftQuote, setDraftQuote] = useState(point.quote ?? '');
  const [draftLabel, setDraftLabel] = useState<Label>(point.label);
  const [formError, setFormError] = useState<string | null>(null);

  const quoteVerified =
    point.quote != null &&
    quoteMatchesSource(
      point.quote,
      point.quoteSource === 'reply' && replyText ? replyText : sourceText,
    );

  const startEdit = () => {
    setDraftPoint(point.point);
    setDraftQuote(point.quote ?? '');
    setDraftLabel(point.label);
    setFormError(null);
    setEditing(true);
  };

  const handleSave = () => {
    const label = draftLabel;
    const quote = label === 'Missing' ? null : draftQuote.trim() || null;
    const candidate: ReviewPoint = {
      ...point,
      point: draftPoint.trim() || point.point,
      label,
      quote,
    };
    if (label === 'Confirmed') {
      const check = canPromoteToConfirmed(candidate, sourceText, replyText);
      if (!check.ok) {
        setFormError(check.error ?? 'Quote must appear word-for-word in the source text.');
        return;
      }
    } else if (label === 'Unclear' && quote) {
      const src =
        point.quoteSource === 'reply' && replyText ? replyText : sourceText;
      if (!quoteMatchesSource(quote, src)) {
        setFormError('Quote must be copied exactly from the source text.');
        return;
      }
    }
    onSave(candidate);
    setEditing(false);
    setFormError(null);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      aria-label={`${point.label}: ${point.point}. Activate to highlight its evidence in the original request.`}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`cursor-pointer rounded-xl border bg-white p-4 shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 ${
        isSelected ? 'border-indigo-500 ring-2 ring-indigo-200' : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${LABEL_STYLES[point.label]}`}
        >
          <span aria-hidden="true">{LABEL_ICONS[point.label]}</span>
          {point.label}
        </span>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-600">
          {point.category.replace('_', ' ')}
        </span>
        {point.source === 'ai' ? (
          <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-700">
            AI
          </span>
        ) : (
          <span className="rounded-full bg-slate-50 px-2 py-0.5 text-[11px] text-slate-500">
            rules
          </span>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (editing) {
              setEditing(false);
            } else {
              startEdit();
            }
          }}
          className="ml-auto rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          {editing ? 'Cancel' : 'Edit'}
        </button>
      </div>

      <h3 className="mt-2 text-base font-semibold text-slate-900">{point.point}</h3>

      {point.label === 'Missing' || point.quote == null ? (
        <p className="mt-1">
          <span className="rounded-full border border-slate-300 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
            To be confirmed
          </span>
        </p>
      ) : (
        <div className="mt-2">
          <p className="font-mono text-sm text-slate-700">
            Quote: &ldquo;{point.quote}&rdquo;
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {quoteVerified ? (
              <span className="rounded-full border border-green-300 bg-green-50 px-2 py-0.5 text-[11px] font-medium text-green-800">
                ✓ Quote verified
              </span>
            ) : (
              <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                ⚠ Edited — unverified
              </span>
            )}
            {point.quoteSource === 'reply' && (
              <span className="rounded-full border border-sky-300 bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-800">
                From client reply
              </span>
            )}
          </div>
        </div>
      )}

      <p className="mt-2 text-sm text-slate-500">{point.reason}</p>

      {editing && (
        <div
          className="mt-3 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <div>
            <label htmlFor={`edit-point-${point.id}`} className="mb-1 block text-xs font-medium text-slate-700">
              Point
            </label>
            <input
              id={`edit-point-${point.id}`}
              value={draftPoint}
              onChange={(e) => setDraftPoint(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-300"
            />
          </div>
          <div>
            <label htmlFor={`edit-label-${point.id}`} className="mb-1 block text-xs font-medium text-slate-700">
              Label
            </label>
            <select
              id={`edit-label-${point.id}`}
              value={draftLabel}
              onChange={(e) => setDraftLabel(e.target.value as Label)}
              className="w-full rounded-md border border-slate-300 bg-white p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-300"
            >
              <option value="Confirmed">Confirmed</option>
              <option value="Unclear">Unclear</option>
              <option value="Missing">Missing</option>
            </select>
          </div>
          {draftLabel !== 'Missing' && (
            <div>
              <label htmlFor={`edit-quote-${point.id}`} className="mb-1 block text-xs font-medium text-slate-700">
                Quote (must appear word-for-word in the source text)
              </label>
              <input
                id={`edit-quote-${point.id}`}
                value={draftQuote}
                onChange={(e) => setDraftQuote(e.target.value)}
                placeholder="Copy the exact words from the request…"
                className="w-full rounded-md border border-slate-300 bg-white p-2 font-mono text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-300"
              />
            </div>
          )}
          {draftLabel === 'Missing' && (
            <p className="text-xs text-slate-500">
              Missing items carry no quote — shown as &ldquo;To be confirmed&rdquo;.
            </p>
          )}
          {formError && (
            <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-2 text-xs text-red-800">
              {formError}
            </p>
          )}
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Save
            </button>
            <button
              onClick={() => setEditing(false)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
