'use client';

import CopyButton from './CopyButton';

export interface BriefState {
  summary: string;
  confirmed: string[];
  toBeConfirmed: string[];
}
export interface ChecklistState {
  id: string;
  text: string;
  confirmed: boolean;
}

export function formatBrief(brief: BriefState): string {
  const lines = ['BriefReady — Draft brief', '', 'Summary', brief.summary, '', 'Confirmed'];
  for (const item of brief.confirmed) lines.push(`- ${item}`);
  lines.push('', 'To be confirmed');
  for (const item of brief.toBeConfirmed) lines.push(`- ${item}`);
  return lines.join('\n');
}

export function formatChecklist(checklist: ChecklistState[]): string {
  const lines = ['BriefReady — Checklist', ''];
  for (const item of checklist) {
    lines.push(
      item.confirmed
        ? `[x] ${item.text}`
        : `[ ] ${item.text.includes('To be confirmed') ? item.text : `${item.text} (To be confirmed)`}`,
    );
  }
  return lines.join('\n');
}

/**
 * BriefAndChecklist — editable draft brief + checklist, both copy-ready.
 * Facts come only from Confirmed items; unresolved items say "To be confirmed".
 */
export default function BriefAndChecklist({
  brief,
  checklist,
  onBriefChange,
  onChecklistChange,
  onRebuild,
}: {
  brief: BriefState;
  checklist: ChecklistState[];
  onBriefChange: (brief: BriefState) => void;
  onChecklistChange: (checklist: ChecklistState[]) => void;
  onRebuild: () => void;
}) {
  return (
    <section aria-labelledby="brief-heading" className="grid gap-4 lg:grid-cols-2">
      {/* ---------------- Draft brief ---------------- */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id="brief-heading" className="text-sm font-semibold text-slate-900">
            Draft brief (editable)
          </h2>
          <CopyButton label="Copy brief" getText={() => formatBrief(brief)} small />
        </div>

        <label htmlFor="brief-summary" className="mb-1 block text-xs font-medium text-slate-600">
          Project summary
        </label>
        <textarea
          id="brief-summary"
          value={brief.summary}
          onChange={(e) => onBriefChange({ ...brief, summary: e.target.value })}
          rows={3}
          className="mb-3 w-full rounded-lg border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-300"
        />

        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-green-700">
          Confirmed
        </h3>
        {brief.confirmed.length === 0 ? (
          <p className="mb-3 text-sm text-slate-500">Nothing confirmed yet.</p>
        ) : (
          <ul className="mb-3 space-y-1.5">
            {brief.confirmed.map((item, i) => (
              <li key={i} className="flex items-center gap-2">
                <span aria-hidden="true" className="text-green-600">✓</span>
                <input
                  aria-label={`Confirmed brief item ${i + 1}`}
                  value={item}
                  onChange={(e) => {
                    const next = [...brief.confirmed];
                    next[i] = e.target.value;
                    onBriefChange({ ...brief, confirmed: next });
                  }}
                  className="w-full rounded-md border border-slate-200 p-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-300"
                />
                <button
                  aria-label={`Delete confirmed brief item ${i + 1}`}
                  onClick={() =>
                    onBriefChange({
                      ...brief,
                      confirmed: brief.confirmed.filter((_, j) => j !== i),
                    })
                  }
                  className="shrink-0 rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-600">
          To be confirmed
        </h3>
        <ul className="mb-3 space-y-1">
          {brief.toBeConfirmed.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
              <span aria-hidden="true" className="mt-1 inline-block h-2 w-2 shrink-0 rounded-full bg-slate-400" />
              {item}
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={onRebuild}
            className="rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Rebuild from current points
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-400">
          Brief facts come only from Confirmed items. Edits here are local to your draft.
        </p>
      </div>

      {/* ---------------- Checklist ---------------- */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">Checklist (editable)</h2>
          <CopyButton label="Copy checklist" getText={() => formatChecklist(checklist)} small />
        </div>

        {checklist.length === 0 ? (
          <p className="text-sm text-slate-500">No checklist items yet.</p>
        ) : (
          <ul className="space-y-1.5">
            {checklist.map((item, i) => (
              <li key={item.id} className="flex items-start gap-2">
                <input
                  type="checkbox"
                  id={`check-${item.id}-${i}`}
                  checked={item.confirmed}
                  onChange={(e) => {
                    const next = [...checklist];
                    next[i] = { ...item, confirmed: e.target.checked };
                    onChecklistChange(next);
                  }}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <div className="w-full">
                  <label htmlFor={`check-${item.id}-${i}`} className="sr-only">
                    {item.text}
                  </label>
                  <input
                    value={item.text.replace(/ — To be confirmed$/, '')}
                    onChange={(e) => {
                      const next = [...checklist];
                      next[i] = { ...item, text: e.target.value };
                      onChecklistChange(next);
                    }}
                    className={`w-full rounded-md border p-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-300 ${
                      item.confirmed ? 'border-slate-200' : 'border-slate-200 bg-slate-50 text-slate-500'
                    }`}
                  />
                  {!item.confirmed && (
                    <span className="mt-0.5 inline-block rounded-full border border-slate-300 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      To be confirmed
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-slate-400">
          Unchecked items are never presented as agreed scope.
        </p>
      </div>
    </section>
  );
}
