/**
 * BriefReady — deterministic builders (backend-owned).
 *
 * brief / checklist are built ONLY from Confirmed points; unresolved items
 * (Missing + Unclear) are always shown as "To be confirmed" and never stated
 * as fact. Questions are template-based from gaps, prioritized:
 * pages → features → deadline → budget → content_owner → done_criteria →
 * hosting_domain, then open vague items.
 */
import type { QuestionItem, ReviewPoint } from './schema';
import { MISSING_CATEGORIES } from './rulesEngine';
export { MISSING_CATEGORIES };

export interface BuiltBrief {
  summary: string;
  confirmed: string[];
  toBeConfirmed: string[];
}

export interface ChecklistItem {
  id: string;
  text: string;
  confirmed: boolean;
}

export function buildBrief(points: ReviewPoint[]): BuiltBrief {
  const confirmedPts = points.filter((p) => p.label === 'Confirmed');
  const missingPts = points.filter((p) => p.label === 'Missing');
  const unclearPts = points.filter((p) => p.label === 'Unclear');

  const confirmed = confirmedPts.map((p) => p.point);

  const toBeConfirmed: string[] = [];
  for (const p of missingPts) {
    toBeConfirmed.push(`${p.point} (To be confirmed)`);
  }
  for (const p of unclearPts) {
    // tracked categories read cleanly by their plain label
    const meta = MISSING_CATEGORIES.find((m) => m.key === p.fieldKey);
    const text = meta ? meta.label : p.point;
    toBeConfirmed.push(`${text} (To be confirmed)`);
  }

  const summary =
    `Based only on what the client explicitly stated: ${confirmed.length} item(s) confirmed. ` +
    `${toBeConfirmed.length} item(s) still need confirmation before quoting. ` +
    `No assumptions are shown as facts.`;

  return { summary, confirmed, toBeConfirmed };
}

export function buildChecklist(points: ReviewPoint[]): ChecklistItem[] {
  const items: ChecklistItem[] = [];
  for (const p of points) {
    if (p.label === 'Confirmed') {
      items.push({ id: `c-${p.id}`, text: p.point, confirmed: true });
    } else {
      // Missing and Unclear are NEVER confirmed scope
      items.push({
        id: `c-${p.id}`,
        text: `${p.point} — To be confirmed`,
        confirmed: false,
      });
    }
  }
  return items;
}

/**
 * Prioritized, copy-ready questions for every unresolved tracked category
 * (Missing or Unclear), plus one question per open vague item without a
 * fieldKey. Sorted by priority ascending.
 */
export function buildQuestions(points: ReviewPoint[]): QuestionItem[] {
  const questions: QuestionItem[] = [];
  let priority = 0;

  for (const meta of MISSING_CATEGORIES) {
    priority += 1;
    const covering = points.filter((p) => p.fieldKey === meta.key);
    const unclear = covering.find((p) => p.label === 'Unclear');
    const missing = covering.find((p) => p.label === 'Missing');
    if (!unclear && !missing) continue; // category is covered — no question

    let question = meta.question;
    if (unclear?.quote) {
      question = `${question} "${unclear.quote}" was stated but is unclear.`;
    }
    questions.push({ question, priority, blocks: meta.blocks });
  }

  // open vague/unclear items that don't map to a tracked category
  for (const p of points) {
    if (p.label === 'Unclear' && !p.fieldKey && p.category !== 'constraint') {
      priority += 1;
      questions.push({
        question: `What does "${p.quote ?? p.point}" mean concretely (examples, references, or measurable criteria)?`,
        priority,
        blocks: 'blocks scope',
      });
    }
  }

  return questions.sort((a, b) => a.priority - b.priority);
}

export interface SummaryCounts {
  confirmed: number;
  unclear: number;
  missing: number;
  vague: number;
  needsReview: number;
}

export function summarizeCounts(
  points: ReviewPoint[],
  vagueCount: number,
  needsReviewCount: number,
): SummaryCounts {
  return {
    confirmed: points.filter((p) => p.label === 'Confirmed').length,
    unclear: points.filter((p) => p.label === 'Unclear').length,
    missing: points.filter((p) => p.label === 'Missing').length,
    vague: vagueCount,
    needsReview: needsReviewCount,
  };
}
