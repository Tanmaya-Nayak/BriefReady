/**
 * BriefReady — verification gate (backend-owned).
 *
 * Runs on EVERY candidate (AI and rules):
 *  1. Quote verification against the source text (normalized whitespace).
 *     Failed quotes are removed from `points` and routed to `needsManualReview`
 *     with NO label — they never reach the brief or checklist.
 *  2. Label assignment & rules override (even when the LLM says Confirmed):
 *     - quote containing a curated vague term → Unclear
 *     - negation quote → Confirmed constraint (never a deliverable)
 *  3. Merge/dedupe of AI + rules items (same fieldKey or same/overlapping quote).
 *  4. Deterministic Missing-category resolution (7 tracked categories).
 */
import {
  type ManualReviewItem,
  type MissingFieldKey,
  type ReviewPoint,
  reviewPointSchema,
} from './schema';
import { quoteVerifies } from './normalize';
import { detectVagueTerms } from './vagueTerms';
import { MISSING_CATEGORIES } from './rulesEngine';

export interface CandidateInput {
  point: string;
  category: ReviewPoint['category'];
  label: ReviewPoint['label'];
  quote: string | null;
  reason: string;
  source: 'ai' | 'rules';
  fieldKey?: MissingFieldKey;
}

const NEGATION_START_RE =
  /^(no|not|without|don't need|do not need|exclude|excluding|except)\b/i;

export interface VerifyOutcome {
  points: ReviewPoint[];
  needsManualReview: ManualReviewItem[];
}

/** Verify + override + merge candidates into final labeled points. */
export function verifyCandidates(
  sourceText: string,
  candidates: CandidateInput[],
): VerifyOutcome {
  const points: ReviewPoint[] = [];
  const needsManualReview: ManualReviewItem[] = [];

  candidates.forEach((cand, idx) => {
    const point = cand.point?.trim() || 'Stated item';
    let quote = cand.quote;

    // Missing items never carry a quote by contract.
    if (cand.label === 'Missing') quote = null;

    // ---- verification gate
    if (cand.label !== 'Missing') {
      if (!quoteVerifies(sourceText, quote)) {
        needsManualReview.push({
          id: `mr${idx + 1}`,
          point,
          attemptedQuote: quote ?? null,
          reason:
            'Quote could not be verified against the source text — removed from results',
        });
        return;
      }
    }

    let label = cand.label;
    let category = cand.category;
    let reason = cand.reason;

    // ---- rules override: vague term inside the quote can never be Confirmed
    if (label === 'Confirmed' && quote) {
      const vague = detectVagueTerms(quote);
      if (vague.length > 0) {
        label = 'Unclear';
        reason = `Vague term "${vague[0].phrase}" in the quote — cannot be Confirmed until it is specific`;
      }
    }

    // ---- rules override: negations are constraints, never deliverables
    if (quote && NEGATION_START_RE.test(quote) && label === 'Confirmed') {
      category = 'constraint';
    }

    points.push({
      id: `p${idx + 1}`,
      point,
      category,
      label,
      quote: quote ?? null,
      reason,
      source: cand.source,
      fieldKey: cand.fieldKey,
      quoteSource: 'original',
    });
  });

  return { points: mergeDuplicates(points), needsManualReview };
}

const normalizeKey = (s: string): string => s.replace(/\s+/g, ' ').trim().toLowerCase();

/** fieldKeys that can legitimately have MULTIPLE distinct confirmed items. */
const MULTI_VALUE_FIELD_KEYS = new Set<string>(['features']);

const quoteOverlap = (a: string, b: string): boolean => {
  const na = normalizeKey(a);
  const nb = normalizeKey(b);
  if (!na || !nb) return false;
  return na === nb || na.includes(nb) || nb.includes(na);
};

/**
 * Merge/dedupe:
 *  - single-value tracked fieldKeys (deadline, budget, pages, content_owner,
 *    done_criteria, hosting_domain): keep ONE item, stricter label wins
 *    (Unclear beats Confirmed when a vague/conflict signal exists).
 *  - multi-value fieldKeys (features): keep distinct items, dedupe on
 *    identical/overlapping quotes.
 *  - items without fieldKey: dedupe identical/contained quotes in same category.
 */
export function mergeDuplicates(points: ReviewPoint[]): ReviewPoint[] {
  const out: ReviewPoint[] = [];
  for (const p of points) {
    if (p.fieldKey && MULTI_VALUE_FIELD_KEYS.has(p.fieldKey)) {
      const dupIdx = out.findIndex(
        (q) =>
          q.fieldKey === p.fieldKey &&
          q.quote &&
          p.quote &&
          quoteOverlap(q.quote, p.quote),
      );
      if (dupIdx !== -1) continue;
      out.push(p);
      continue;
    }
    if (p.fieldKey) {
      const existingIdx = out.findIndex(
        (q) => q.fieldKey === p.fieldKey && q.label !== 'Missing' && p.label !== 'Missing',
      );
      if (existingIdx !== -1) {
        const existing = out[existingIdx];
        // Unclear beats Confirmed when a vague/conflict signal exists
        if (p.label === 'Unclear' && existing.label === 'Confirmed') {
          out[existingIdx] = { ...p, id: existing.id };
        }
        continue;
      }
      out.push(p);
      continue;
    }
    // no fieldKey: dedupe identical/contained quotes in same category
    const dupIdx = out.findIndex(
      (q) =>
        !q.fieldKey &&
        q.category === p.category &&
        q.quote &&
        p.quote &&
        quoteOverlap(q.quote, p.quote),
    );
    if (dupIdx !== -1) continue;
    out.push(p);
  }
  // re-id sequentially for a clean contract
  return out.map((p, i) => ({ ...p, id: `p${i + 1}` }));
}

/**
 * Deterministic Missing-category resolution: a tracked category is Missing
 * only if no verified Confirmed/Unclear item covers its fieldKey. An Unclear
 * mention (e.g. budget from "Budget is small") is NOT duplicated as Missing.
 */
export function resolveMissingCategories(points: ReviewPoint[]): ReviewPoint[] {
  const covered = new Set<MissingFieldKey>();
  for (const p of points) {
    if (p.fieldKey && p.label !== 'Missing') covered.add(p.fieldKey);
  }
  const result = [...points];
  for (const meta of MISSING_CATEGORIES) {
    if (covered.has(meta.key)) continue;
    result.push({
      id: `m-${meta.key}`,
      point: meta.label,
      category: meta.category,
      label: 'Missing',
      quote: null,
      reason: 'Not stated in the request → To be confirmed',
      source: 'rules',
      fieldKey: meta.key,
    });
  }
  return result;
}

/** Re-validate a full points array against the contract schema (route boundary guard). */
export function validatePoints(points: ReviewPoint[]): ReviewPoint[] {
  return points.map((p) => reviewPointSchema.parse(p));
}
