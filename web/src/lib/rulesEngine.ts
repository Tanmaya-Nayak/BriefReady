/**
 * BriefReady — deterministic rules engine (backend-owned).
 *
 * ALWAYS runs (both AI mode and rules-only mode). Produces:
 *  - vagueTerms: exact trigger phrase + plain reason
 *  - stated-item candidates for explicit cues (dates, responsibilities,
 *    negations, contradictions, budget, pages, features, deliverables)
 *    with exact verified quotes from the original text
 *  - MISSING_CATEGORIES metadata for the 7 deterministic Missing checks
 *
 * Rules never emit Missing items directly — verifier.resolveMissingCategories
 * adds them after merging, only for tracked categories nothing covers.
 */
import type { Category, MissingFieldKey } from './schema';
import { detectVagueTerms, type VagueMatch } from './vagueTerms';

export interface RulesCandidate {
  id: string;
  point: string;
  category: Category;
  label: 'Confirmed' | 'Unclear';
  quote: string | null;
  reason: string;
  source: 'rules';
  fieldKey?: MissingFieldKey;
  /** Original-text span of the quote (internal, for dedupe/merge). */
  span?: { start: number; end: number };
}

export interface RulesPassResult {
  vagueTerms: { phrase: string; quote: string; reason: string }[];
  candidates: RulesCandidate[];
}

export interface MissingCategoryMeta {
  key: MissingFieldKey;
  label: string;
  question: string;
  blocks: string;
  category: Category;
}

/** The 7 tracked Missing categories, in question priority order. */
export const MISSING_CATEGORIES: MissingCategoryMeta[] = [
  {
    key: 'pages',
    label: 'Number of pages',
    question: 'What pages do you need (e.g., Home, Menu, About, Contact)?',
    blocks: 'blocks scope',
    category: 'deliverable',
  },
  {
    key: 'features',
    label: 'Features / functionality',
    question: 'What must the site/app do (contact form, map, online ordering, bookings)?',
    blocks: 'blocks scope',
    category: 'feature',
  },
  {
    key: 'deadline',
    label: 'Deadline / launch date',
    question: 'When do you need it live (a specific date)?',
    blocks: 'blocks timeline',
    category: 'date',
  },
  {
    key: 'budget',
    label: 'Budget range and currency',
    question: 'What is your budget range and currency?',
    blocks: 'blocks feasibility',
    category: 'budget',
  },
  {
    key: 'content_owner',
    label: 'Content owner (who provides text, images, logo)',
    question: 'Who will provide logo, text, and photos, and by when?',
    blocks: 'blocks delivery',
    category: 'responsibility',
  },
  {
    key: 'done_criteria',
    label: 'Done criteria & revisions',
    question: 'What does "done" mean (which pages/features are accepted, and how many revisions)?',
    blocks: 'blocks acceptance',
    category: 'done_criteria',
  },
  {
    key: 'hosting_domain',
    label: 'Hosting & domain',
    question: 'Who handles hosting and the domain name?',
    blocks: 'blocks delivery',
    category: 'responsibility',
  },
];

// ------------------------------------------------------------------ helpers

interface Span {
  start: number;
  end: number;
}

const inSpan = (spans: Span[], start: number, end: number): boolean =>
  spans.some((s) => start < s.end && end > s.start);

const MONTH =
  '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
const DATE_CORE = `(?:\\d{1,2}\\s*${MONTH}\\.?(?:,?\\s*\\d{4})?|${MONTH}\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s*\\d{4})?|\\d{4}-\\d{2}-\\d{2})`;

const NEGATION_CUE = '(?:do not need|don\'t need|excluding|exclude|without|except|not|no)';
const NEGATION_RE = new RegExp(`\\b(${NEGATION_CUE})\\s+([^.!?\\n]{1,60})`, 'gi');
const RUSH_FALSE_POSITIVE = /^(rush|hurry|urgency|urgent|pressure|haste)\b/i;

const NO_RUSH_RE =
  /\b(no rush|no hurry|not urgent|not in a hurry|whenever|no deadline pressure)\b/gi;

const WEEKDAY_RE =
  /\b(?:by|before|on)\s+(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/gi;

const CURRENCY_AMOUNT =
  '(?:US\\$|INR|EUR|GBP|\\$|₹|€)\\s?\\d[\\d,]*(?:\\s*[-–—]\\s?(?:US\\$|INR|EUR|GBP|\\$|₹|€)?\\s?\\d[\\d,]*)?(?:\\s?(?:USD|INR|EUR|GBP))?';
const BUDGET_CONTEXT =
  /budget|cost|price|rate|charge|pay|payment|quote|around|approximately|about|between/i;

const HEAD_NOUN_RE =
  /\b(landing page|web app|mobile app|online store|website|web ?site|application|platform|portal|app|site)\b/gi;

const LEAD_STOP = new Set([
  'a', 'an', 'the', 'our', 'my', 'your', 'me', 'us', 'to', 'need', 'want',
  'build', 'create', 'design', 'make', 'develop', 'looking', 'for', 'new',
  'some', 'any',
]);

const FEATURE_RE =
  /\b(contact form|appointment booking|online booking|booking|online ordering|ordering|shopping cart|e-?commerce|payments?|log ?in|login|sign ?up|signup|blog|photo gallery|gallery|maps?|newsletter|search|calendar|reservations?|appointments?|faqs?|menu download|checkout|dashboard|chat|reviews?|ratings?)\b/gi;

const MOBILE_RE =
  /\b(?:work(?:s|ing)?\s+on\s+(?:phones?|mobiles?|smartphones?|iOS|Android|all devices|every device)|mobile[\s-]?friendly)\b/gi;

const RESPONSIBILITY_RE =
  /\b(?:I|we|our team|you|your team|the client|client)\s*(?:'ll|will|would)\s*(?:provide|supply|send|handle|deliver|take care of|source|prepare|write|collect)[^.!?;\n]*/gi;

const WHO_QUESTION_RE =
  /\bwho\s+(?:will|should|can|is)\s+(?:provide|supply|handle|deliver|send)\b/gi;

const HOSTING_RE = /\b(hosting|domain)\b/i;
const HOSTING_ACTOR_RE =
  /\b(we|our|you|your|client|team|account|already)\b/i;
const HOSTING_HANDOFF_RE =
  /\b(provide|handle|set ?up|setup|use|already|point|manage|on)\b/i;

const REVISIONS_RE =
  /\b\d+\s+rounds?\s+of\s+(?:revisions?|changes?|edits?|iterations?)\b/gi;
const SIGNOFF_RE =
  /\b(?:definition of done|sign[- ]?off|acceptance criteria|approves? when|approved when|match(?:es|ed)? the approved design|figma mockup|final approval)\b/gi;

const PAGES_COUNT_RE =
  /\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten)(?:[\s-]+pages?)\b/gi;
const PAGES_LIST_RE =
  /\(\s*(?:Home|About|Services?|Contact|Pricing|Blog|Menu|Team|FAQ|Portfolio)[^)]{0,140}\)/gi;

const LAUNCH_CONTEXT_RE =
  /\b(launch|ship|deliver|go[- ]live|complete|finish|due|deadline|start)\b/i;

/** Sentence spans (start/end offsets) — used for the hosting detector. */
function sentenceSpans(text: string): Span[] {
  const spans: Span[] = [];
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '.' || ch === '!' || ch === '?' || ch === '\n') {
      const end = i + (ch === '\n' ? 1 : 1);
      const raw = text.slice(start, end);
      if (raw.trim().length > 0) spans.push({ start, end });
      start = end;
    }
  }
  if (start < text.length && text.slice(start).trim().length > 0) {
    spans.push({ start, end: text.length });
  }
  return spans;
}

/** Is the text span a curated vague term? */
function spanHasVagueTerm(text: string, start: number, end: number): boolean {
  const span = text.slice(start, end);
  return detectVagueTerms(span).length > 0;
}

function isVagueWordAt(text: string, start: number, end: number): boolean {
  return spanHasVagueTerm(text, start, end);
}

/** Extend a head-noun quote leftwards over non-vague, non-article modifier words. */
function extendLeading(text: string, start: number): number {
  let cur = start;
  let count = 0;
  while (count < 3) {
    const m = /([A-Za-z0-9][\w'-]*)\s+$/.exec(text.slice(0, cur));
    if (!m) break;
    const word = m[1];
    const wordStart = cur - m[0].length;
    const lower = word.toLowerCase();
    if (LEAD_STOP.has(lower)) break;
    if (isVagueWordAt(text, wordStart, cur)) break;
    cur = wordStart;
    count += 1;
  }
  return cur;
}

/**
 * Extend a head-noun quote rightwards over "for/to/of/with/on/in/at" phrases,
 * stopping before vague terms, clause keywords and sentence punctuation.
 */
function extendTrailing(text: string, end: number): number {
  let cur = end;
  let wordCount = 0;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const rest = text.slice(cur);
    const prep = /^\s+(for|to|of|with|on|in|at|about)\s+/i.exec(rest);
    if (!prep) break;
    let after = cur + prep[0].length;
    // take up to 3 words after the preposition (skip intervening whitespace)
    for (let w = 0; w < 3; w += 1) {
      const wordMatch = /^\s*[A-Za-z0-9'’-]+/.exec(text.slice(after));
      if (!wordMatch) break;
      const wordEnd = after + wordMatch[0].length;
      const lower = wordMatch[0].trim().toLowerCase();
      if (
        isVagueWordAt(text, after, wordEnd) ||
        /^(need|want|must|please|also|budget|launch|deadline|include|make|let|know|thanks|but|however|though|then|then)$/i.test(
          lower,
        )
      ) {
        break;
      }
      after = wordEnd;
      wordCount += 1;
      const nextCh = text[after];
      if (nextCh !== undefined && /[,;:.!?\n]/.test(nextCh)) break;
    }
    if (after === cur + prep[0].length) break; // no words taken
    cur = after;
    if (wordCount >= 6) break;
  }
  return cur;
}

// ------------------------------------------------------------------ main pass

/**
 * Run the full deterministic rules pass over `text`.
 * All quotes are exact substrings of `text` by construction.
 */
export function runRules(text: string): RulesPassResult {
  const vague = detectVagueTerms(text);
  const candidates: RulesCandidate[] = [];
  let idc = 0;
  const nextId = () => `r${(idc += 1)}`;

  const add = (c: Omit<RulesCandidate, 'id' | 'source'> & { span?: Span }) => {
    candidates.push({ id: nextId(), source: 'rules', ...c });
  };

  // ---- negations first (their spans filter deliverable/feature matches)
  const negationSpans: Span[] = [];
  for (const m of text.matchAll(NEGATION_RE)) {
    const full = m[0];
    const cue = m[1].toLowerCase();
    const object = m[2];
    // 'no rush' / 'not urgent' etc. are conflict signals, not exclusion constraints
    if ((cue === 'no' || cue === 'not') && RUSH_FALSE_POSITIVE.test(object.trim())) {
      continue;
    }
    const start = m.index;
    const end = start + full.length;
    negationSpans.push({ start, end });
    add({
      point: `Constraint: ${object.trim()}`,
      category: 'constraint',
      label: 'Confirmed',
      quote: full,
      reason: `Client explicitly excluded it ("${full}") — kept as a constraint, never as a deliverable`,
      span: { start, end },
    });
  }

  // ---- contradictions: deadline cue + no-rush/whenever in the same sentence
  const noRushMatches = [...text.matchAll(NO_RUSH_RE)].map((m) => ({
    start: m.index,
    end: m.index + m[0].length,
    quote: m[0],
  }));

  const deadlineCues: { start: number; end: number; quote: string; kind: 'explicit' | 'vague' }[] = [];

  // explicit dates with cues
  const explicitRe = new RegExp(
    `\\b(?:by|before|until|through|on|launch(?:\\s+\\w+){0,2}?|due|deadline(?:\\s+is)?|starts?\\s+on)\\s+(${DATE_CORE})`,
    'gi',
  );
  for (const m of text.matchAll(explicitRe)) {
    deadlineCues.push({ start: m.index, end: m.index + m[0].length, quote: m[0], kind: 'explicit' });
  }
  // standalone dates with launch context nearby
  const dateCoreRe = new RegExp(DATE_CORE, 'gi');
  for (const m of text.matchAll(dateCoreRe)) {
    const start = m.index;
    const end = start + m[0].length;
    if (deadlineCues.some((c) => start < c.end && end > c.start)) continue;
    const around = text.slice(Math.max(0, start - 40), Math.min(text.length, end + 40));
    if (LAUNCH_CONTEXT_RE.test(around)) {
      deadlineCues.push({ start, end, quote: m[0], kind: 'explicit' });
    }
  }
  // weekday-only timing ("by Friday") — only when a launch context is near,
  // so e.g. "I will provide the text by next Monday" is not a launch deadline
  for (const m of text.matchAll(WEEKDAY_RE)) {
    const start = m.index;
    const end = start + m[0].length;
    if (deadlineCues.some((c) => start < c.end && end > c.start)) continue;
    const around = text.slice(Math.max(0, start - 50), Math.min(text.length, end + 50));
    if (!LAUNCH_CONTEXT_RE.test(around)) continue;
    deadlineCues.push({ start, end, quote: m[0], kind: 'vague' });
  }
  // vague timing terms from the dictionary
  for (const v of vague) {
    if (v.signal !== 'deadline') continue;
    if (deadlineCues.some((c) => v.start < c.end && v.end > c.start)) continue;
    deadlineCues.push({ start: v.start, end: v.end, quote: v.quote, kind: 'vague' });
  }

  const contradictionSpans: Span[] = [];
  const consumedCues = new Set<number>();
  for (const nr of noRushMatches) {
    for (let ci = 0; ci < deadlineCues.length; ci += 1) {
      const cue = deadlineCues[ci];
      if (consumedCues.has(ci)) continue;
      const between = text.slice(cue.end, nr.start);
      if (/[.!?;\n]/.test(between)) continue; // different sentences — not a conflict
      const start = Math.min(cue.start, nr.start);
      const end = Math.max(cue.end, nr.end);
      contradictionSpans.push({ start, end });
      consumedCues.add(ci);
      add({
        point: 'Timeline — conflicting signals',
        category: 'date',
        label: 'Unclear',
        quote: text.slice(start, end).trim(),
        reason: `Conflicting timing: "${cue.quote}" vs "${nr.quote}" — needs one specific timeline`,
        fieldKey: 'deadline',
        span: { start, end },
      });
    }
  }

  // remaining (non-contradicted) deadline cues. If an explicit date survives,
  // it wins: drop remaining vague timing cues so "quickly" + "by 12 May"
  // yields a Confirmed deadline (the vague term stays in vagueTerms).
  const remainingCues = deadlineCues
    .map((cue, ci) => ({ cue, ci }))
    .filter(({ ci }) => !consumedCues.has(ci));
  const hasExplicitCue = remainingCues.some(({ cue }) => cue.kind === 'explicit');
  const activeCues = hasExplicitCue
    ? remainingCues.filter(({ cue }) => cue.kind === 'explicit')
    : remainingCues;
  for (const { cue } of activeCues) {
    if (cue.kind === 'explicit') {
      add({
        point: 'Deadline / launch date',
        category: 'date',
        label: 'Confirmed',
        quote: cue.quote,
        reason: `Explicit date stated ("${cue.quote}")`,
        fieldKey: 'deadline',
        span: { start: cue.start, end: cue.end },
      });
    } else {
      add({
        point: 'Timeline — no exact date',
        category: 'date',
        label: 'Unclear',
        quote: cue.quote,
        reason: `Vague timing ("${cue.quote}") gives no specific date`,
        fieldKey: 'deadline',
        span: { start: cue.start, end: cue.end },
      });
    }
  }

  // 'no rush' with no deadline cue at all — still flag for clarification
  if (noRushMatches.length > 0 && deadlineCues.length === 0) {
    for (const nr of noRushMatches) {
      add({
        point: 'Urgency — no timeline stated',
        category: 'other',
        label: 'Unclear',
        quote: nr.quote,
        reason: `"${nr.quote}" signals urgency but gives no timeline — clarify when it is needed`,
        span: { start: nr.start, end: nr.end },
      });
    }
  }

  // ---- budget: explicit amounts
  const amountRe = new RegExp(CURRENCY_AMOUNT, 'gi');
  for (const m of text.matchAll(amountRe)) {
    const start = m.index;
    const end = start + m[0].length;
    const before = text.slice(Math.max(0, start - 40), start);
    const after = text.slice(end, Math.min(text.length, end + 15));
    if (!BUDGET_CONTEXT.test(before) && !BUDGET_CONTEXT.test(after)) continue;
    add({
      point: `Budget: ${m[0]}`,
      category: 'budget',
      label: 'Confirmed',
      quote: m[0],
      reason: `Explicit budget amount or range stated ("${m[0]}")`,
      fieldKey: 'budget',
      span: { start, end },
    });
  }

  // ---- budget: vague mentions (dictionary signal + word-order variants)
  const budgetVagueRe =
    /\bbudget[^.!?\n]{0,20}?\b(small|low|tight|limited|modest|flexible|cheap)\b|\b(small|low|modest|flexible)\s+budget\b|\bbudget[\s-]?friendly\b/gi;
  const budgetSpansSeen: Span[] = candidates
    .filter((c) => c.fieldKey === 'budget' && c.span)
    .map((c) => c.span as Span);
  for (const m of text.matchAll(budgetVagueRe)) {
    const start = m.index;
    const end = start + m[0].length;
    if (inSpan(budgetSpansSeen, start, end)) continue;
    add({
      point: 'Budget — no number or range',
      category: 'budget',
      label: 'Unclear',
      quote: m[0],
      reason: `No budget number or range stated ("${m[0]}")`,
      fieldKey: 'budget',
      span: { start, end },
    });
  }
  for (const v of vague) {
    if (v.signal !== 'budget') continue;
    if (inSpan(budgetSpansSeen, v.start, v.end)) continue;
    const already = candidates.some(
      (c) => c.fieldKey === 'budget' && c.span && c.span.start === v.start,
    );
    if (already) continue;
    add({
      point: 'Budget — no number or range',
      category: 'budget',
      label: 'Unclear',
      quote: v.quote,
      reason: v.reason,
      fieldKey: 'budget',
      span: { start: v.start, end: v.end },
    });
  }

  // ---- hosting & domain (sentence-level)
  const hostingSpans: Span[] = [];
  for (const s of sentenceSpans(text)) {
    const sentence = text.slice(s.start, s.end);
    if (!HOSTING_RE.test(sentence)) continue;
    hostingSpans.push({ start: s.start, end: s.end });
    const hasActor = HOSTING_ACTOR_RE.test(sentence);
    const hasHandoff = HOSTING_HANDOFF_RE.test(sentence);
    const trimmed = sentence.trim();
    const offset = sentence.indexOf(trimmed);
    add({
      point: 'Hosting & domain responsibility',
      category: 'responsibility',
      label: hasActor && hasHandoff ? 'Confirmed' : 'Unclear',
      quote: trimmed,
      reason:
        hasActor && hasHandoff
          ? 'Client stated the hosting/domain arrangement'
          : 'Hosting/domain mentioned — who provides or manages it is not fully stated',
      fieldKey: 'hosting_domain',
      span: { start: s.start + offset, end: s.start + offset + trimmed.length },
    });
  }

  // ---- responsibilities (skip those inside hosting sentences)
  for (const m of text.matchAll(RESPONSIBILITY_RE)) {
    const start = m.index;
    const end = start + m[0].length;
    if (inSpan(hostingSpans, start, end)) continue;
    if (inSpan(negationSpans, start, end)) continue;
    const object = m[0].toLowerCase();
    const isContent =
      /text|logo|photo|image|copy|content|brand|asset|video|writing/.test(object);
    add({
      point: isContent
        ? 'Content ownership — client provides materials'
        : 'Responsibility stated',
      category: 'responsibility',
      label: 'Confirmed',
      quote: m[0].trim(),
      reason: 'Client explicitly stated who provides what',
      fieldKey: isContent ? 'content_owner' : undefined,
      span: { start, end },
    });
  }
  for (const m of text.matchAll(WHO_QUESTION_RE)) {
    add({
      point: 'Content ownership — open question',
      category: 'responsibility',
      label: 'Unclear',
      quote: m[0],
      reason: 'Open question — who provides what is not stated',
      span: { start: m.index, end: m.index + m[0].length },
    });
  }

  // ---- done criteria
  for (const m of text.matchAll(REVISIONS_RE)) {
    add({
      point: 'Definition of done — revision rounds',
      category: 'done_criteria',
      label: 'Confirmed',
      quote: m[0],
      reason: `Revision rounds stated ("${m[0]}")`,
      fieldKey: 'done_criteria',
      span: { start: m.index, end: m.index + m[0].length },
    });
  }
  for (const m of text.matchAll(SIGNOFF_RE)) {
    const start = m.index;
    const end = start + m[0].length;
    const dup = candidates.some(
      (c) => c.fieldKey === 'done_criteria' && c.span && start < c.span.end && end > c.span.start,
    );
    if (dup) continue;
    add({
      point: 'Definition of done — acceptance',
      category: 'done_criteria',
      label: 'Confirmed',
      quote: m[0],
      reason: `Acceptance/sign-off criteria stated ("${m[0]}")`,
      fieldKey: 'done_criteria',
      span: { start, end },
    });
  }

  // ---- pages
  for (const m of text.matchAll(PAGES_COUNT_RE)) {
    add({
      point: `Pages: ${m[0]}`,
      category: 'deliverable',
      label: 'Confirmed',
      quote: m[0],
      reason: `Number of pages stated ("${m[0]}")`,
      fieldKey: 'pages',
      span: { start: m.index, end: m.index + m[0].length },
    });
  }
  for (const m of text.matchAll(PAGES_LIST_RE)) {
    add({
      point: 'Pages listed',
      category: 'deliverable',
      label: 'Confirmed',
      quote: m[0],
      reason: 'Page list stated',
      fieldKey: 'pages',
      span: { start: m.index, end: m.index + m[0].length },
    });
  }

  // ---- features (skip negated matches)
  for (const m of text.matchAll(FEATURE_RE)) {
    const start = m.index;
    const end = start + m[0].length;
    if (inSpan(negationSpans, start, end)) continue;
    const before = text.slice(Math.max(0, start - 60), start);
    const negBefore = new RegExp(`${NEGATION_CUE}\\s+[^.?\\n]{0,20}$`, 'i').test(before);
    if (negBefore) continue; // handled as a constraint by the negation rule
    add({
      point: `Feature: ${m[0]}`,
      category: 'feature',
      label: 'Confirmed',
      quote: m[0],
      reason: 'Functionality explicitly requested',
      fieldKey: 'features',
      span: { start, end },
    });
  }

  // ---- mobile-friendly
  for (const m of text.matchAll(MOBILE_RE)) {
    add({
      point: 'Mobile-friendly — works on phones',
      category: 'deliverable',
      label: 'Confirmed',
      quote: m[0],
      reason: 'Mobile support explicitly requested',
      span: { start: m.index, end: m.index + m[0].length },
    });
  }

  // ---- deliverables (head nouns with clean quote extension)
  for (const m of text.matchAll(HEAD_NOUN_RE)) {
    const headStart = m.index;
    const headEnd = headStart + m[0].length;
    if (inSpan(negationSpans, headStart, headEnd)) continue;
    const leadStart = extendLeading(text, headStart);
    const trailEnd = extendTrailing(text, headEnd);
    const quote = text.slice(leadStart, trailEnd).trim();
    // keep the quote aligned to actual text boundaries
    const qStart = text.indexOf(quote, leadStart);
    if (qStart === -1) continue;
    add({
      point: quote.charAt(0).toUpperCase() + quote.slice(1),
      category: 'deliverable',
      label: 'Confirmed',
      quote,
      reason: 'Explicit deliverable stated in the request',
      span: { start: qStart, end: qStart + quote.length },
    });
  }

  // ---- vague style/scope terms → Unclear points (adjacent ones merged)
  const styleMatches: VagueMatch[] = vague.filter(
    (v) => v.signal === 'style' || v.signal === 'contradiction',
  );
  const groups: VagueMatch[][] = [];
  for (const v of styleMatches) {
    const last = groups[groups.length - 1];
    if (last) {
      const prev = last[last.length - 1];
      const gap = text.slice(prev.end, v.start);
      if (/^[\s,&]*((?:and|very|too|also)\s+)?[\s,&]*$/.test(gap) && gap.length <= 8) {
        last.push(v);
        continue;
      }
    }
    groups.push([v]);
  }
  for (const group of groups) {
    const start = group[0].start;
    const end = group[group.length - 1].end;
    const quote = text.slice(start, end);
    const reasons = [...new Set(group.map((g) => g.reason))].join('; ');
    add({
      point: `Design expectations ("${quote}")`,
      category: 'other',
      label: 'Unclear',
      quote,
      reason: `${reasons} — needs specific, measurable criteria`,
      span: { start, end },
    });
  }

  return {
    vagueTerms: vague.map((v) => ({ phrase: v.phrase, quote: v.quote, reason: v.reason })),
    candidates,
  };
}
