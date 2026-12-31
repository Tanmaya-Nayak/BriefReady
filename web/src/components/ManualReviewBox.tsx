'use client';

import type { ManualReviewItem } from '@/lib/schema';

/**
 * ManualReviewBox — unlabeled items whose quotes failed verification.
 * No Confirmed/Unclear/Missing pills ever appear in this box.
 */
export default function ManualReviewBox({ items }: { items: ManualReviewItem[] }) {
  return (
    <section
      aria-labelledby="manual-review-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-2 flex items-center gap-2">
        <h2 id="manual-review-heading" className="text-sm font-semibold text-slate-900">
          Needs manual review
        </h2>
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
            items.length === 0
              ? 'border border-green-300 bg-green-50 text-green-800'
              : 'border border-amber-300 bg-amber-100 text-amber-900'
          }`}
        >
          {items.length}
        </span>
      </div>
      <p className="mb-3 text-xs text-slate-500">
        AI suggestions whose quotes could not be found word-for-word in the original text
        are removed from your brief and listed here without labels.
      </p>

      {items.length === 0 ? (
        <p className="text-sm text-slate-600">
          ✓ All extracted quotes were verified against the source text (0 unverified items).
        </p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm"
            >
              <p className="font-medium text-slate-900">{item.point}</p>
              {item.attemptedQuote && (
                <p className="mt-1 font-mono text-xs text-slate-600">
                  Attempted quote: &ldquo;{item.attemptedQuote}&rdquo;
                </p>
              )}
              <p className="mt-1 text-xs text-slate-500">{item.reason}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
