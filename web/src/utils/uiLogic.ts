/**
 * BriefReady — pure UI helper functions (frontend-owned, Sagnik Mukherjee).
 *
 * Kept free of React so every piece of UI logic is unit-testable with Vitest
 * in `tests/ui/` without a browser. Components import from here.
 */
import type { CoverageItem, ReviewPoint } from '@/lib/schema';
import { MISSING_CATEGORIES } from '@/lib/rulesEngine';

// ---------------------------------------------------------------- text utils

/** Contract normalization (mirrors backend `normalize.ts`). */
export function normalizeText(s: string): string {
  return s.replace(/\s+/g, ' ').trim();
}

export interface QuoteRange {
  /** Character indices into the ORIGINAL source text (preserve newlines). */
  start: number;
  end: number;
}

/**
 * Locate `quote` inside `sourceText` and return exact character indices into
 * the ORIGINAL text (so <mark> slices keep original formatting). Whitespace
 * runs collapse to a single space mapped to the first whitespace character's
 * index; leading/trailing whitespace is trimmed. Case-sensitive first, with a
 * case-insensitive contiguous fallback. Returns null when not found.
 */
export function findQuoteRange(
  sourceText: string,
  quote: string | null | undefined,
): QuoteRange | null {
  if (quote == null) return null;
  const nq = normalizeText(quote);
  if (nq.length === 0) return null;

  // Build the normalized string + normalized-index -> original-index map.
  let norm = '';
  const origIndex: number[] = [];
  let i = 0;
  while (i < sourceText.length && /\s/.test(sourceText[i])) i += 1; // skip leading whitespace
  let prevWhitespace = false;
  for (; i < sourceText.length; ) {
    const ch = sourceText[i];
    if (/\s/.test(ch)) {
      if (!prevWhitespace) {
        norm += ' ';
        origIndex.push(i);
        prevWhitespace = true;
      }
      i += 1;
    } else {
      norm += ch;
      origIndex.push(i);
      prevWhitespace = false;
      i += 1;
    }
  }
  while (norm.endsWith(' ') && origIndex.length > 0) {
    norm = norm.slice(0, -1);
    origIndex.pop();
  }

  let at = norm.indexOf(nq);
  if (at === -1) at = norm.toLowerCase().indexOf(nq.toLowerCase());
  if (at === -1 || origIndex.length === 0) return null;

  const start = origIndex[at];
  const end = origIndex[at + nq.length - 1] + 1;
  if (start == null || end == null || end <= start) return null;
  return { start, end };
}

export interface MergedQuoteRange extends QuoteRange {
  quote: string;
}

/**
 * Find every quote's range and merge overlapping/adjacent ones so the UI never
 * renders broken, nested <mark> tags. Ranges are sorted and non-overlapping.
 */
export function findAllQuoteRanges(
  sourceText: string,
  quotes: (string | null | undefined)[],
): MergedQuoteRange[] {
  const ranges: MergedQuoteRange[] = [];
  for (const q of quotes) {
    if (!q) continue;
    const r = findQuoteRange(sourceText, q);
    if (r) ranges.push({ start: r.start, end: r.end, quote: q });
  }
  ranges.sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: MergedQuoteRange[] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r.start <= last.end) {
      last.end = Math.max(last.end, r.end);
    } else {
      merged.push({ ...r });
    }
  }
  return merged;
}

/** True iff the quote is non-empty and appears (whitespace-normalized) in source. */
export function quoteMatchesSource(
  quote: string | null | undefined,
  sourceText: string,
): boolean {
  return findQuoteRange(sourceText, quote) !== null;
}

// ---------------------------------------------------------------- derivations

export interface SummaryCounts {
  confirmed: number;
  unclear: number;
  missing: number;
  vague: number;
  needsReview: number;
}

/** Live summary counts from the CURRENT (possibly user-edited) points array. */
export function deriveSummaryCounts(
  points: ReviewPoint[],
  needsReviewCount: number,
  vagueCount: number,
): SummaryCounts {
  return {
    confirmed: points.filter((p) => p.label === 'Confirmed').length,
    unclear: points.filter((p) => p.label === 'Unclear').length,
    missing: points.filter((p) => p.label === 'Missing').length,
    vague: vagueCount,
    needsReview: needsReviewCount,
  };
}

export interface ChecklistItem {
  id: string;
  text: string;
  confirmed: boolean;
}

/**
 * Rebuild a checklist from (possibly edited) points:
 *  - Confirmed → confirmed:true (negation constraints keep a "Constraint:" label)
 *  - Missing/Unclear → confirmed:false with "To be confirmed" suffix.
 * A Missing or Unclear item is NEVER confirmed:true.
 */
export function deriveChecklistFromPoints(points: ReviewPoint[]): ChecklistItem[] {
  return points.map((p) => {
    if (p.label === 'Confirmed') {
      const text =
        p.category === 'constraint' && !p.point.startsWith('Constraint:')
          ? `Constraint: ${p.point}`
          : p.point;
      return { id: `c-${p.id}`, text, confirmed: true };
    }
    return { id: `c-${p.id}`, text: `${p.point} — To be confirmed`, confirmed: false };
  });
}

export interface PromotionCheck {
  ok: boolean;
  error?: string;
}

/**
 * Guard for manual label edits: a point can be Confirmed only if its quote is
 * non-empty, at least 3 chars, and verifies word-for-word against its source
 * (originalText, or replyText when quoteSource === 'reply').
 */
export function canPromoteToConfirmed(
  point: ReviewPoint,
  originalText: string,
  replyText?: string,
): PromotionCheck {
  const quote = point.quote;
  if (!quote || quote.trim().length === 0) {
    return {
      ok: false,
      error:
        'Add a quote copied word-for-word from the source text before marking Confirmed.',
    };
  }
  if (quote.trim().length < 3) {
    return {
      ok: false,
      error: 'Quote is too short — use the exact words from the request.',
    };
  }
  const source =
    point.quoteSource === 'reply' && replyText ? replyText : originalText;
  if (!quoteMatchesSource(quote, source)) {
    return {
      ok: false,
      error:
        'Quote must appear word-for-word in the source text before marking Confirmed.',
    };
  }
  return { ok: true };
}

// ---------------------------------------------------------------- clipboard

/**
 * Copy with the async Clipboard API and a legacy textarea fallback.
 * Returns 'copied' on success, 'fallback' when the browser blocked access
 * (UI then shows a selectable-text box with a Ctrl+C hint).
 */
export async function copyTextToClipboard(text: string): Promise<'copied' | 'fallback'> {
  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return 'copied';
    } catch {
      // fall through to the legacy path
    }
  }
  if (typeof document !== 'undefined') {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok ? 'copied' : 'fallback';
    } catch {
      return 'fallback';
    }
  }
  return 'fallback';
}

// ---------------------------------------------------------------- coverage

export interface LocalCoverageResult {
  covered: number;
  total: number;
  categories: CoverageItem[];
}

/**
 * Live coverage recompute from the CURRENT points (so the scorecard stays
 * truthful after local label edits). A category is 'covered' only when a
 * Confirmed point carrying that fieldKey has a quote that verifies against
 * its source; edited-unverified items never count as covered.
 */
export function computeCoverageFromPoints(
  points: ReviewPoint[],
  originalText: string,
  replyText?: string,
): LocalCoverageResult {
  const categories: CoverageItem[] = [];
  for (const meta of MISSING_CATEGORIES) {
    const withKey = points.filter((p) => p.fieldKey === meta.key);
    const confirmed = withKey.filter((p) => p.label === 'Confirmed');
    const unclear = withKey.filter((p) => p.label === 'Unclear');
    const verified = confirmed.filter((p) => {
      if (!p.quote) return false;
      const source =
        p.quoteSource === 'reply' && replyText ? replyText : originalText;
      return quoteMatchesSource(p.quote, source);
    });

    if (verified.length > 0) {
      categories.push({
        key: meta.key,
        label: meta.label,
        status: 'covered',
        reason: `Covered: "${verified[0].quote ?? verified[0].point}"`,
      });
    } else if (confirmed.length > 0) {
      categories.push({
        key: meta.key,
        label: meta.label,
        status: 'unclear',
        reason: `Confirmed item(s) with an unverified quote — review "${confirmed[0].quote ?? confirmed[0].point}" before relying on it`,
      });
    } else if (unclear.length > 0) {
      categories.push({
        key: meta.key,
        label: meta.label,
        status: 'unclear',
        reason: `Unclear: "${unclear[0].quote ?? unclear[0].point}" — needs a specific answer`,
      });
    } else {
      categories.push({
        key: meta.key,
        label: meta.label,
        status: 'missing',
        reason: 'Not stated in the request',
      });
    }
  }
  return {
    covered: categories.filter((c) => c.status === 'covered').length,
    total: MISSING_CATEGORIES.length,
    categories,
  };
}
