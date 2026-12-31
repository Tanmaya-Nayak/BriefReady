/**
 * BriefReady — client reply update (backend-owned).
 *
 * runReplyMerge(input) is used by POST /api/reply-update:
 *  1. Extraction + verification on the REPLY text (quotes verified against
 *     replyText; failures → replyNeedsManualReview, never merged as Confirmed).
 *  2. Deterministic merge by fieldKey/category into the current points
 *     (respects user label edits passed as currentPoints).
 *  3. Negations in the reply add Confirmed constraints and remove/supersede
 *     matching positive features (logged in the change trail).
 *  4. Rebuild brief/checklist/questions/coverage with the SAME builders.
 *  5. Emit per-category Before/After `changes` + human-readable `changeTrail`.
 *
 * review.originalText always stays the ORIGINAL request.
 */
import {
  reviewPointSchema,
  type FieldChange,
  type ManualReviewItem,
  type MissingFieldKey,
  type ReplyUpdateResult,
  type ReviewMode,
  type ReviewPoint,
  type ReviewResult,
} from './schema';
import { runRules, MISSING_CATEGORIES } from './rulesEngine';
import {
  verifyCandidates,
  mergeDuplicates,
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
import { runReview, validateRequestText, InputError } from './pipeline';
import { normalize } from './normalize';

export interface ReplyMergeInput {
  originalText: string;
  replyText: string;
  /** Current UI points (respects user edits). Empty → baseline review of originalText. */
  currentPoints: ReviewPoint[];
  mode: ReviewMode;
  /** Optional user-supplied Gemini API key (AI mode only). */
  apiKey?: string;
}

const GENERIC_AI_WARNING =
  'AI service unavailable or rate-limited — showing rules-only extraction of the reply. Please review items manually.';

const normKey = (s: string): string => normalize(s).toLowerCase();

/** All tracked categories except 'features' hold a single current value. */
const SINGLE_VALUED_KEYS = new Set<MissingFieldKey>(
  MISSING_CATEGORIES.map((m) => m.key).filter((k) => k !== 'features'),
);

/** Conservative fieldKey inference for reply items the LLM did not tag. */
function inferFieldKey(p: ReviewPoint): MissingFieldKey | undefined {
  if (p.fieldKey) return p.fieldKey;
  switch (p.category) {
    case 'date':
      return 'deadline';
    case 'budget':
      return 'budget';
    case 'done_criteria':
      return 'done_criteria';
    case 'feature':
      return 'features';
    case 'responsibility':
      return /text|logo|photo|image|copy|content|brand|asset/i.test(p.quote ?? p.point)
        ? 'content_owner'
        : undefined;
    default:
      return undefined;
  }
}

/** Extract the negated object phrase from a constraint quote ('no online ordering' → 'online ordering'). */
function negatedObject(quote: string): string | null {
  const m =
    /^(?:no|not|without|don't need|do not need|exclude|excluding|except)\s+(.+)$/i.exec(
      quote.trim(),
    );
  if (!m) return null;
  return m[1].replace(/[.,;:!?]+$/, '').trim();
}

export async function runReplyMerge(
  input: ReplyMergeInput,
): Promise<ReplyUpdateResult> {
  const started = Date.now();
  const { originalText, replyText, mode } = input;

  // ---- validation (contract error strings)
  const origFlags = validateRequestText(originalText, 'request');
  const replyFlags = validateRequestText(replyText, 'reply');

  // ---- baseline points (currentPoints if passed & valid, else baseline review)
  const validCurrent: ReviewPoint[] = [];
  for (const p of input.currentPoints) {
    const r = reviewPointSchema.safeParse(p);
    if (r.success) validCurrent.push(r.data);
  }

  let baselinePoints: ReviewPoint[];
  let baselineReview: ReviewResult | null = null;
  if (validCurrent.length > 0) {
    baselinePoints = validCurrent;
  } else {
    baselineReview = await runReview({ text: originalText, mode: 'rules-only' });
    baselinePoints = baselineReview.points;
  }

  // ---- original-text context (deterministic; for vagueTerms + manual review carry-forward)
  const origRules = runRules(originalText);
  let originalNeedsManualReview: ManualReviewItem[] = [];
  if (baselineReview) {
    originalNeedsManualReview = baselineReview.needsManualReview;
  } else {
    originalNeedsManualReview = verifyCandidates(originalText, origRules.candidates)
      .needsManualReview;
  }

  // ---- reply extraction: rules (always) + AI (AI mode, with fallback)
  const replyRules = runRules(replyText);
  let aiItems: Awaited<ReturnType<typeof extractStatedPoints>>['items'] | null =
    null;
  let modelUsed: string | undefined;
  let warning: string | undefined;
  if (mode === 'ai') {
    try {
      const res = await extractStatedPoints(replyText, 'reply', input.apiKey);
      aiItems = res.items;
      modelUsed = res.modelUsed;
    } catch (e) {
      warning = e instanceof AIFallbackError ? e.message : GENERIC_AI_WARNING;
    }
  }

  const replyCandidates: CandidateInput[] = [
    ...replyRules.candidates.map((c) => ({
      point: c.point,
      category: c.category,
      label: c.label,
      quote: c.quote,
      reason: c.reason,
      source: 'rules' as const,
      fieldKey: c.fieldKey,
    })),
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

  // verify EVERY reply quote against the REPLY text; failures never merge
  const { points: replyVerifiedRaw, needsManualReview: replyNeedsManualReview } =
    verifyCandidates(replyText, replyCandidates);

  const replyPoints: ReviewPoint[] = replyVerifiedRaw.map((p, i) => ({
    ...p,
    id: `rp${i + 1}`,
    quoteSource: 'reply',
    fieldKey: inferFieldKey(p),
  }));

  // ---- negations in the reply: Confirmed constraints + remove matching positive features
  const replyConstraints = replyPoints.filter(
    (p) => p.category === 'constraint' && p.label === 'Confirmed' && p.quote,
  );
  const removedFeatureIds = new Set<string>();
  const changeTrail: string[] = [];

  for (const con of replyConstraints) {
    const object = negatedObject(con.quote as string);
    if (!object) continue;
    const objectKey = normKey(object);
    for (const p of baselinePoints) {
      if (p.category !== 'feature' || p.label !== 'Confirmed') continue;
      if (removedFeatureIds.has(p.id)) continue;
      const haystack = normKey(`${p.point} ${p.quote ?? ''}`);
      if (haystack.includes(objectKey)) {
        removedFeatureIds.add(p.id);
        changeTrail.push(
          `Removed feature "${object}" (client reply: "${con.quote}")`,
        );
      }
    }
    changeTrail.push(`Added constraint from reply: "${con.quote}"`);
  }

  // ---- per-category merge
  const beforeCoverage = computeCoverage(baselinePoints);

  const replacements = new Map<MissingFieldKey, ReviewPoint>(); // fieldKey → reply Confirmed point
  const changes: FieldChange[] = [];

  for (const meta of MISSING_CATEGORIES) {
    const key = meta.key;
    const baseItems = baselinePoints.filter((p) => p.fieldKey === key);
    const baseConfirmed = baseItems.find((p) => p.label === 'Confirmed');
    const baseUnclear = baseItems.find((p) => p.label === 'Unclear');
    const beforeLabel: ReviewPoint['label'] = baseConfirmed
      ? 'Confirmed'
      : baseUnclear
        ? 'Unclear'
        : 'Missing';

    const replySpecificAll = replyPoints.filter(
      (p) => p.fieldKey === key && p.label === 'Confirmed',
    );
    const replyVague = replyPoints.find(
      (p) => p.fieldKey === key && p.label === 'Unclear',
    );

    let itemSetChanged = false;
    let sameQuoteCarryForward = false;

    if (SINGLE_VALUED_KEYS.has(key) && replySpecificAll.length > 0) {
      const replySpecific = replySpecificAll[0];
      if (
        baseConfirmed &&
        baseConfirmed.quote &&
        replySpecific.quote &&
        normKey(baseConfirmed.quote) === normKey(replySpecific.quote)
      ) {
        sameQuoteCarryForward = true; // reply repeats the same confirmed value
      } else {
        replacements.set(key, replySpecific);
        itemSetChanged = true;
      }
    } else if (!SINGLE_VALUED_KEYS.has(key) && replySpecificAll.length > 0) {
      // multi-value category (features): reply items accumulate with baseline
      itemSetChanged = true;
    }

    // build the after-state for this category
    const afterItems = baselinePoints.filter(
      (p) =>
        p.fieldKey === key &&
        !removedFeatureIds.has(p.id) &&
        !replacements.has(key),
    );
    const addedItems: ReviewPoint[] = SINGLE_VALUED_KEYS.has(key)
      ? replacements.has(key)
        ? [replacements.get(key) as ReviewPoint]
        : []
      : replySpecificAll;
    const afterHasConfirmed =
      addedItems.length > 0 || afterItems.some((p) => p.label === 'Confirmed');
    const afterHasUnclear =
      afterItems.some((p) => p.label === 'Unclear') && !replacements.has(key);

    const afterLabel: ReviewPoint['label'] = afterHasConfirmed
      ? 'Confirmed'
      : afterHasUnclear
        ? 'Unclear'
        : 'Missing';

    // ---- status transition
    let status: FieldChange['status'];
    if (afterLabel === 'Confirmed' && beforeLabel !== 'Confirmed') {
      status = 'newly_confirmed';
    } else if (afterLabel === 'Confirmed' && beforeLabel === 'Confirmed') {
      status = itemSetChanged ? 'updated' : 'unchanged';
    } else if (
      (afterLabel === 'Unclear' || afterLabel === 'Missing') &&
      beforeLabel === 'Confirmed'
    ) {
      status = 'now_unclear'; // downgraded by the reply (conflict/softened/removed)
    } else {
      status = 'still_to_confirm';
    }
    if (sameQuoteCarryForward) status = 'unchanged';

    const afterConfirmedItem =
      addedItems.find((p) => p.label === 'Confirmed') ??
      afterItems.find((p) => p.label === 'Confirmed');
    const beforeText = baseConfirmed?.quote ?? 'To be confirmed';
    const afterText = afterConfirmedItem?.quote ?? 'To be confirmed';

    changes.push({
      fieldKey: key,
      label: meta.label,
      beforeLabel,
      afterLabel,
      beforeText,
      afterText: afterLabel === 'Confirmed' ? afterText : 'To be confirmed',
      status,
    });

    // ---- trail lines for meaningful transitions
    if (status === 'newly_confirmed' && afterConfirmedItem?.quote) {
      changeTrail.push(
        `${meta.label}: ${beforeLabel} → Confirmed ("${afterConfirmedItem.quote}")`,
      );
    } else if (status === 'updated' && afterConfirmedItem?.quote) {
      changeTrail.push(
        `${meta.label}: updated — "${beforeText}" → "${afterConfirmedItem.quote}" (client reply)`,
      );
    } else if (status === 'now_unclear') {
      changeTrail.push(
        `${meta.label}: Confirmed → ${afterLabel} (client reply changed or softened it)`,
      );
    } else if (status === 'still_to_confirm' && replyVague?.quote) {
      changeTrail.push(
        `${meta.label}: still to be confirmed (reply: "${replyVague.quote}")`,
      );
    }
  }

  // ---- assemble merged points
  const keptBaseline = baselinePoints.filter(
    (p) =>
      !removedFeatureIds.has(p.id) &&
      !(p.fieldKey && replacements.has(p.fieldKey)),
  );
  // drop baseline Missing items for categories the reply now confirms/upgrades
  const filteredBaseline = keptBaseline.filter((p) => {
    if (p.label !== 'Missing' || !p.fieldKey) return true;
    return !changes.some(
      (c) => c.fieldKey === p.fieldKey && c.afterLabel !== 'Missing',
    );
  });

  // reply constraints + reply Confirmed features accumulate (single-value
  // tracked categories are handled through `replacements` above)
  const replyAdds = replyPoints.filter(
    (p) =>
      p.category === 'constraint' ||
      (p.fieldKey === 'features' && p.label === 'Confirmed'),
  );
  const merged = mergeDuplicates([
    ...filteredBaseline,
    ...Array.from(replacements.values()),
    ...replyAdds,
  ]);

  // ---- rebuild everything with the same builders
  const brief = buildBrief(merged);
  const checklist = buildChecklist(merged);
  const questions = buildQuestions(merged);
  const afterCoverage = computeCoverage(merged);

  const vagueSeen = new Set<string>();
  const vagueTerms = [...origRules.vagueTerms, ...replyRules.vagueTerms].filter((v) => {
    const k = `${v.phrase}|${v.quote}`;
    if (vagueSeen.has(k)) return false;
    vagueSeen.add(k);
    return true;
  });

  const modeUsed: ReviewResult['meta']['modeUsed'] =
    mode === 'rules-only' || mode === 'local'
      ? 'rules-only'
      : aiItems
        ? 'ai'
        : 'rules-only-fallback';

  if (replyNeedsManualReview.length > 0) {
    changeTrail.push(
      `! ${replyNeedsManualReview.length} item(s) from the reply need manual review (unverified quote)`,
    );
  }
  if (changeTrail.length === 0) {
    changeTrail.push('No tracked fields changed.');
  }

  const review: ReviewResult = {
    originalText,
    points: merged,
    needsManualReview: originalNeedsManualReview,
    vagueTerms,
    summaryCounts: summarizeCounts(
      merged,
      vagueTerms.length,
      originalNeedsManualReview.length,
    ),
    brief,
    checklist,
    questions,
    coverage: afterCoverage,
    meta: {
      modeRequested: mode,
      modeUsed,
      ...(modelUsed ? { modelUsed } : {}),
      ...(warning ? { warning } : {}),
      ...(replyFlags.languageWarning ? { languageWarning: true } : {}),
      ...(replyFlags.lengthWarning || origFlags.lengthWarning
        ? { lengthWarning: true }
        : {}),
      processingMs: Date.now() - started,
    },
  };

  return {
    review,
    beforeCoverage: { covered: beforeCoverage.covered, total: beforeCoverage.total },
    afterCoverage: { covered: afterCoverage.covered, total: afterCoverage.total },
    changes,
    changeTrail,
    replyNeedsManualReview,
  };
}

export { InputError };
