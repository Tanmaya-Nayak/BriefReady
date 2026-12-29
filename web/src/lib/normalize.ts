/**
 * BriefReady — text normalization & quote offset helpers (backend-owned).
 *
 * Contract rule: normalize(s) = s.replace(/\s+/g, ' ').trim().
 * A quote verifies iff normalize(quote) is non-empty and is contained in
 * normalize(sourceText) (case-sensitive first; contiguous case-insensitive
 * match as a locating fallback only).
 */

export function normalize(s: string): string {
  return s.replace(/\s+/g, ' ').trim();
}

export interface QuoteMatch {
  /** Character indices into the ORIGINAL source text. */
  start: number;
  end: number;
}

/**
 * True iff `quote` is non-empty after normalization and appears (whitespace-
 * normalized) inside `sourceText`. Case-insensitive contiguous match is an
 * accepted fallback (the phrase words must still appear contiguously).
 */
export function quoteVerifies(sourceText: string, quote: string | null | undefined): boolean {
  if (quote == null) return false;
  const nq = normalize(quote);
  if (nq.length === 0) return false;
  const ns = normalize(sourceText);
  if (ns.includes(nq)) return true;
  return ns.toLowerCase().includes(nq.toLowerCase());
}

/**
 * Locate `quote` inside `sourceText` and return exact character indices into
 * the ORIGINAL text (so UI `<mark>` slices preserve original newlines).
 * Whitespace runs in the original collapse to a single space mapped to the
 * first whitespace character's index; leading/trailing whitespace is trimmed.
 * Returns null when the quote is empty or not found.
 */
export function findQuoteOffsets(sourceText: string, quote: string | null | undefined): QuoteMatch | null {
  if (quote == null) return null;
  const nq = normalize(quote);
  if (nq.length === 0) return null;

  // Build normalized string + map of normalized index -> original index.
  let norm = '';
  const origIndex: number[] = [];
  let i = 0;
  // skip leading whitespace
  while (i < sourceText.length && /\s/.test(sourceText[i])) i += 1;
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
  // trim trailing space
  while (norm.endsWith(' ') && origIndex.length > 0) {
    norm = norm.slice(0, -1);
    origIndex.pop();
  }

  const find = (haystack: string, needle: string): number => {
    const idx = haystack.indexOf(needle);
    if (idx !== -1) return idx;
    const lower = haystack.toLowerCase().indexOf(needle.toLowerCase());
    return lower;
  };

  const at = find(norm, nq);
  if (at === -1) return null;
  const start = origIndex[at];
  const end = origIndex[at + nq.length - 1] + 1;
  return { start, end };
}
