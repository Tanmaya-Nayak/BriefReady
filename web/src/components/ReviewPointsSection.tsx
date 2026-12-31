'use client';

import { useState } from 'react';
import type { Label, ReviewPoint } from '@/lib/schema';
import PointCard from './PointCard';

const FILTERS: ('All' | Label)[] = ['All', 'Confirmed', 'Unclear', 'Missing'];

/**
 * ReviewPointsSection — filterable, grouped list of labeled point cards.
 */
export default function ReviewPointsSection({
  points,
  sourceText,
  replyText,
  selectedPointId,
  onSelect,
  onSave,
  editedLocally,
}: {
  points: ReviewPoint[];
  sourceText: string;
  replyText?: string;
  selectedPointId: string | null;
  onSelect: (id: string) => void;
  onSave: (edited: ReviewPoint) => void;
  editedLocally: boolean;
}) {
  const [filter, setFilter] = useState<'All' | Label>('All');

  const visible = filter === 'All' ? points : points.filter((p) => p.label === filter);
  const groups: { label: Label; items: ReviewPoint[] }[] =
    filter === 'All'
      ? (['Confirmed', 'Unclear', 'Missing'] as Label[]).map((label) => ({
          label,
          items: points.filter((p) => p.label === label),
        }))
      : [{ label: filter, items: visible }];

  return (
    <section aria-labelledby="points-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="points-heading" className="text-sm font-semibold text-slate-900">
          Labeled points
          <span className="ml-2 font-normal text-slate-500">
            (click any Confirmed/Unclear item to see its exact words in the original)
          </span>
        </h2>
        <div role="group" aria-label="Filter points by label" className="flex gap-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={`rounded-full px-3 py-1 text-xs font-medium focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                filter === f
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {editedLocally && (
        <p className="rounded-lg bg-indigo-50 p-2 text-xs text-indigo-900">
          Labels edited locally — click &ldquo;Rebuild from current points&rdquo; to sync
          brief &amp; checklist, or re-run review to re-verify everything.
        </p>
      )}

      {groups.map(
        (g) =>
          g.items.length > 0 && (
            <div key={g.label} className="space-y-2">
              {filter === 'All' && (
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {g.label} ({g.items.length})
                </h3>
              )}
              {g.items.map((p) => (
                <PointCard
                  key={p.id}
                  point={p}
                  sourceText={sourceText}
                  replyText={replyText}
                  isSelected={selectedPointId === p.id}
                  onSelect={() => onSelect(p.id)}
                  onSave={onSave}
                />
              ))}
            </div>
          ),
      )}

      {visible.length === 0 && (
        <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-500">
          No points with this label.
        </p>
      )}
    </section>
  );
}
