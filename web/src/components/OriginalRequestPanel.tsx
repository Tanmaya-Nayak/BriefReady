'use client';

import { useEffect, useRef } from 'react';
import type { ReviewPoint, ReviewResult } from '@/lib/schema';
import { findAllQuoteRanges, findQuoteRange, quoteMatchesSource } from '@/utils/uiLogic';

interface Segment {
  start: number;
  end: number;
  kind: 'plain' | 'faint' | 'active';
}

/** Boundary-based segmentation so overlapping highlights never nest <mark> tags. */
function segmentText(text: string, faint: { start: number; end: number }[], active: { start: number; end: number } | null): Segment[] {
  const bounds = new Set<number>([0, text.length]);
  for (const r of faint) {
    bounds.add(r.start);
    bounds.add(r.end);
  }
  if (active) {
    bounds.add(active.start);
    bounds.add(active.end);
  }
  const sorted = [...bounds].sort((a, b) => a - b);
  const segs: Segment[] = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    const s = sorted[i];
    const e = sorted[i + 1];
    if (e <= s) continue;
    const mid = (s + e) / 2;
    let kind: Segment['kind'] = 'plain';
    if (active && mid >= active.start && mid < active.end) kind = 'active';
    else if (faint.some((r) => mid >= r.start && mid < r.end)) kind = 'faint';
    segs.push({ start: s, end: e, kind });
  }
  return segs;
}

/**
 * OriginalRequestPanel — read-only original text with evidence highlights.
 * Improvement 1 (Evidence highlighting): the selected point's verified quote
 * is strongly highlighted; all other verified quotes get a faint tint.
 */
export default function OriginalRequestPanel({
  review,
  selectedPoint,
  replyText,
}: {
  review: ReviewResult;
  selectedPoint: ReviewPoint | null;
  replyText?: string;
}) {
  const activeScrollRef = useRef<HTMLSpanElement>(null);

  // All verified quotes from the current points get faint highlights.
  const faintRanges = findAllQuoteRanges(
    review.originalText,
    review.points.filter((p) => p.label !== 'Missing').map((p) => p.quote),
  );

  // Active highlight = selected point's quote, only if it verifies.
  let activeRange: { start: number; end: number } | null = null;
  let note: 'reply' | 'missing' | 'unverified' | null = null;
  if (selectedPoint) {
    if (selectedPoint.quoteSource === 'reply' && selectedPoint.quote) {
      note = 'reply';
    } else if (selectedPoint.label === 'Missing' || !selectedPoint.quote) {
      note = 'missing';
    } else if (!quoteMatchesSource(selectedPoint.quote, review.originalText)) {
      note = 'unverified';
    } else {
      activeRange = findQuoteRange(review.originalText, selectedPoint.quote);
    }
  }

  useEffect(() => {
    activeScrollRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [selectedPoint?.id]);

  const segments = segmentText(review.originalText, faintRanges, activeRange);

  return (
    <section
      aria-labelledby="original-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 id="original-heading" className="mb-3 text-sm font-semibold text-slate-900">
        Original request (read-only)
      </h2>

      {selectedPoint?.quoteSource === 'reply' && selectedPoint.quote && (
        <div className="mb-3 rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
          <p className="mb-1 font-medium">
            This quote comes from the client&apos;s reply, not the original request:
          </p>
          <blockquote className="border-l-2 border-sky-400 pl-2 font-mono text-xs">
            &ldquo;{selectedPoint.quote}&rdquo;
          </blockquote>
        </div>
      )}
      {note === 'missing' && (
        <p className="mb-3 rounded-lg bg-slate-100 p-3 text-sm text-slate-700">
          Not stated in the request — To be confirmed (no quote to highlight).
        </p>
      )}
      {note === 'unverified' && (
        <p className="mb-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          Quote no longer matches the original text — highlight disabled until verified.
        </p>
      )}

      <div className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">
        {segments.map((seg, i) => {
          const content = review.originalText.slice(seg.start, seg.end);
          if (seg.kind === 'plain') {
            return <span key={i}>{content}</span>;
          }
          const isFirstActive =
            seg.kind === 'active' &&
            !segments.slice(0, i).some((s) => s.kind === 'active');
          return (
            <mark
              key={i}
              data-active={seg.kind === 'active' ? 'true' : 'false'}
              ref={isFirstActive ? activeScrollRef : undefined}
              title={seg.kind === 'active' ? 'Selected evidence quote' : 'Verified quote'}
            >
              {content}
            </mark>
          );
        })}
      </div>

      <dl className="mt-4 grid gap-2 text-xs text-slate-600 sm:grid-cols-3">
        <div className="flex items-start gap-2">
          <span aria-hidden="true" className="mt-0.5 inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-green-500" />
          <div>
            <dt className="font-semibold text-slate-800">Confirmed</dt>
            <dd>Stated clearly in the request and quote verified.</dd>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <span aria-hidden="true" className="mt-0.5 inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" />
          <div>
            <dt className="font-semibold text-slate-800">Unclear</dt>
            <dd>Vague or conflicting wording — needs a specific answer.</dd>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <span aria-hidden="true" className="mt-0.5 inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-slate-500" />
          <div>
            <dt className="font-semibold text-slate-800">Missing</dt>
            <dd>Not stated — shown as &ldquo;To be confirmed&rdquo; with no quote.</dd>
          </div>
        </div>
      </dl>
    </section>
  );
}
