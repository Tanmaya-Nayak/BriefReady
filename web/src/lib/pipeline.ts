/**
 * BriefReady — single review orchestrator (backend-owned).
 *
 * runReview(input) is used by POST /api/review:
 *   validate → deterministic rules pass (ALWAYS) → AI extraction (AI mode
 *   only, with automatic fallback) → verification gate → Missing-category
 *   resolution → deterministic builders → coverage → meta.
 *
 * AI failures NEVER throw to the client: the result is a complete rules-only
 * ReviewResult with meta.modeUsed = 'rules-only-fallback' and a warning.
 */
import {
  reviewPointSchema,
  type LlmStatedItem,
  type ReviewMode,
  type ReviewPoint,
  type ReviewResult,
} from './schema';
import { runRules } from './rulesEngine';
import {
  verifyCandidates,
  resolveMissingCategories,
  type CandidateInput,
} from './verifier';
import {
  buildBrief,
  buildChecklist,
  buildQuestions,
  summarizeCounts,
} from './builders';
import { computeCoverage } from './coverage';
import { extractStatedPoints, AIFallbackError } from './aiAdapter';

export const MAX_CHARS = 8000;
export const LONG_INPUT_CHARS = 6000;

const NON_LATIN_RE =
  /[\u0400-\u04FF\u0900-\u097F\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF\u0600-\u06FF\u0590-\u05FF\u0E00-\u0E7F]/g;

export class InputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InputError';
  }
}

export interface TextFlags {
  lengthWarning: boolean;
  languageWarning: boolean;
}

/** Shared input validation (both routes). Throws InputError with contract messages. */
export function validateRequestText(
  text: string,
  what: 'request' | 'reply' = 'request',
): TextFlags {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    throw new InputError(
      what === 'reply'
        ? "Paste the client's reply to update the brief."
        : 'Paste a project request to review.',
    );
  }
  if (text.length > MAX_CHARS) {
    throw new InputError(
      what === 'reply'
        ? 'Reply is too long (max 8,000 characters). Please trim and try again.'
        : 'Request is too long (max 8,000 characters). Please trim and try again.',
    );
  }
  const nonLatin = (text.match(NON_LATIN_RE) || []).length;
  return {
    lengthWarning: text.length > LONG_INPUT_CHARS,
    languageWarning: nonLatin > 20 && nonLatin / Math.max(1, text.length) > 0.3,
  };
}

const GENERIC_AI_WARNING =
  'AI service unavailable or rate-limited — showing rules-only extraction. Please review items manually.';

export interface RunReviewInput {
  text: string;
  mode: ReviewMode;
  /** Local-mode candidates extracted on-device (re-verified server-side). */
  currentPoints?: ReviewPoint[];
  /** Optional user-supplied Gemini API key (AI mode only). */
  apiKey?: string;
}

export async function runReview(input: RunReviewInput): Promise<ReviewResult> {
  const started = Date.now();
  const { text, mode } = input;
  const flags = validateRequestText(text, 'request');

  // 1. deterministic rules pass — ALWAYS runs
  const rules = runRules(text);

  // Local-mode candidates from the client (validated, then re-verified below)
  const localCandidates: CandidateInput[] = [];
  if (mode === 'local') {
    for (const p of input.currentPoints ?? []) {
      const r = reviewPointSchema.safeParse(p);
      if (!r.success) continue;
      localCandidates.push({
        point: r.data.point,
        category: r.data.category,
        label: r.data.label,
        quote: r.data.quote,
        reason: r.data.reason,
        source: 'rules' as const,
        fieldKey: r.data.fieldKey,
      });
    }
  }

  // 2. AI extraction (AI mode only) with automatic fallback
  let aiItems: LlmStatedItem[] | null = null;
  let modelUsed: string | undefined;
  let warning: string | undefined;
  if (mode === 'ai') {
    try {
      const res = await extractStatedPoints(text, 'initial', input.apiKey);
      aiItems = res.items;
      modelUsed = res.modelUsed;
    } catch (e) {
      warning =
        e instanceof AIFallbackError ? e.message : GENERIC_AI_WARNING;
    }
  }

  // 3. verification gate on EVERY candidate (rules + AI)
  const candidates: CandidateInput[] = [
    ...rules.candidates.map((c) => ({
      point: c.point,
      category: c.category,
      label: c.label,
      quote: c.quote,
      reason: c.reason,
      source: 'rules' as const,
      fieldKey: c.fieldKey,
    })),
      ...localCandidates,
    ...(aiItems ?? []).map((i) => ({
      point: i.point,
      category: i.category,
      label: i.candidateLabel,
      quote: i.quote,
      reason: i.reason,
      source: 'ai' as const,
      fieldKey: i.fieldKey,
    })),
  ];
  const { points: verified, needsManualReview } = verifyCandidates(text, candidates);

  // 4. deterministic Missing-category resolution
  const points = resolveMissingCategories(verified);

  // 5. deterministic builders + coverage
  const brief = buildBrief(points);
  const checklist = buildChecklist(points);
  const questions = buildQuestions(points);
  const coverage = computeCoverage(points);

  const modeUsed: ReviewResult['meta']['modeUsed'] =
    mode === 'rules-only' || mode === 'local'
      ? 'rules-only'
      : aiItems
        ? 'ai'
        : 'rules-only-fallback';

  const result: ReviewResult = {
    originalText: text,
    points,
    needsManualReview,
    vagueTerms: rules.vagueTerms,
    summaryCounts: summarizeCounts(
      points,
      rules.vagueTerms.length,
      needsManualReview.length,
    ),
    brief,
    checklist,
    questions,
    coverage,
    meta: {
      modeRequested: mode,
      modeUsed,
      ...(modelUsed ? { modelUsed } : {}),
      ...(warning ? { warning } : {}),
      ...(flags.languageWarning ? { languageWarning: true } : {}),
      ...(flags.lengthWarning ? { lengthWarning: true } : {}),
      processingMs: Date.now() - started,
    },
  };
  return result;
}
