'use client';

import type { QuestionItem } from '@/lib/schema';
import CopyButton from './CopyButton';

function formatQuestion(q: QuestionItem, index: number): string {
  return `${index + 1}. ${q.question} (${q.blocks})`;
}

/**
 * QuestionsSection — prioritized, copy-ready client questions.
 */
export default function QuestionsSection({ questions }: { questions: QuestionItem[] }) {
  if (questions.length === 0) {
    return (
      <section aria-labelledby="questions-heading" className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 id="questions-heading" className="text-sm font-semibold text-slate-900">
          Client questions
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          ✓ No open questions — every tracked category is covered.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="questions-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id="questions-heading" className="text-sm font-semibold text-slate-900">
          Client questions (prioritized, copy-ready)
        </h2>
        <CopyButton
          label="Copy all questions"
          getText={() => questions.map(formatQuestion).join('\n')}
          small
        />
      </div>

      <ol className="space-y-2">
        {questions.map((q, i) => (
          <li
            key={i}
            className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3"
          >
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
              {i + 1}
            </span>
            <span className="text-sm text-slate-800">{q.question}</span>
            <span className="rounded-full border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600">
              {q.blocks}
            </span>
            <span className="ml-auto">
              <CopyButton
                label="Copy"
                small
                getText={() => formatQuestion(q, i)}
              />
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
