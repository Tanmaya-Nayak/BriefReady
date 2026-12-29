/**
 * BriefReady — curated vague-term dictionary (backend-owned).
 * Each entry carries a plain-language reason. `signal` marks terms that map to
 * a tracked category (deadline / budget) or act as conflict signals.
 */

export type VagueSignal = 'deadline' | 'budget' | 'contradiction' | 'style';

export interface VagueTermEntry {
  phrase: string;
  reason: string;
  signal: VagueSignal;
}

export const VAGUE_TERMS: VagueTermEntry[] = [
  // style / design (unquantified wishes)
  { phrase: 'modern', reason: "Vague term: 'modern' has no measurable design criteria", signal: 'style' },
  { phrase: 'simple', reason: "Vague term: 'simple' has no measurable criteria", signal: 'style' },
  { phrase: 'look nice', reason: "Vague term: 'look nice' gives no specific design expectations", signal: 'style' },
  { phrase: 'nice', reason: "Vague term: 'nice' is not measurable", signal: 'style' },
  { phrase: 'high quality', reason: "Vague term: 'high quality' is not measurable", signal: 'style' },
  { phrase: 'user-friendly', reason: "Vague term: 'user-friendly' is not measurable", signal: 'style' },
  { phrase: 'user friendly', reason: "Vague term: 'user friendly' is not measurable", signal: 'style' },
  { phrase: 'clean', reason: "Vague term: 'clean' has no measurable design criteria", signal: 'style' },
  { phrase: 'professional', reason: "Vague term: 'professional' is not measurable", signal: 'style' },
  { phrase: 'sleek', reason: "Vague term: 'sleek' is not measurable", signal: 'style' },
  { phrase: 'intuitive', reason: "Vague term: 'intuitive' is not measurable", signal: 'style' },
  { phrase: 'easy', reason: "Vague term: 'easy' is not measurable", signal: 'style' },
  { phrase: 'etc.', reason: 'Open-ended list: scope after "etc." is not defined', signal: 'style' },
  { phrase: 'and so on', reason: 'Open-ended list: scope after "and so on" is not defined', signal: 'style' },
  { phrase: 'good', reason: "Vague term: 'good' is not measurable", signal: 'style' },
  // timing
  { phrase: 'quickly', reason: 'Vague timing: "quickly" gives no specific date', signal: 'deadline' },
  { phrase: 'fast', reason: 'Vague timing: "fast" gives no specific date', signal: 'deadline' },
  { phrase: 'ASAP', reason: 'Vague timing: "ASAP" gives no specific date', signal: 'deadline' },
  { phrase: 'as soon as possible', reason: 'Vague timing: "as soon as possible" gives no specific date', signal: 'deadline' },
  { phrase: 'soon', reason: 'Vague timing: "soon" gives no specific date', signal: 'deadline' },
  { phrase: 'immediately', reason: 'Vague timing: "immediately" gives no specific date', signal: 'deadline' },
  // budget
  { phrase: 'small budget', reason: 'No budget number or range stated', signal: 'budget' },
  { phrase: 'low budget', reason: 'No budget number or range stated', signal: 'budget' },
  { phrase: 'budget-friendly', reason: 'No budget number or range stated', signal: 'budget' },
  { phrase: 'budget friendly', reason: 'No budget number or range stated', signal: 'budget' },
  { phrase: 'budget is small', reason: 'No budget number or range stated', signal: 'budget' },
  { phrase: 'budget is low', reason: 'No budget number or range stated', signal: 'budget' },
  { phrase: 'budget is flexible', reason: 'No specific budget figure stated', signal: 'budget' },
  { phrase: 'cheap', reason: 'No budget number or range stated ("cheap" is not a figure)', signal: 'budget' },
  { phrase: 'flexible', reason: 'No specific figure stated', signal: 'budget' },
  // conflict signal (paired with a deadline cue)
  { phrase: 'no rush', reason: 'Conflicts with a deadline — needs one specific timeline', signal: 'contradiction' },
];

export interface VagueMatch {
  /** Dictionary phrase (canonical, lower-case). */
  phrase: string;
  /** Exact trigger text as it appears in the original (case preserved). */
  quote: string;
  reason: string;
  signal: VagueSignal;
  start: number;
  end: number;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Build a word-boundary regex for a literal phrase (handles trailing '.' like 'etc.'). */
function phraseRegex(phrase: string): RegExp {
  const body = escapeRegExp(phrase).replace(/\s+/g, '\\s+');
  const endsWithWordChar = /[\w]$/.test(phrase);
  const startsWithWordChar = /^[\w]/i.test(phrase);
  const prefix = startsWithWordChar ? '\\b' : '';
  const suffix = endsWithWordChar ? '\\b' : '';
  return new RegExp(`${prefix}${body}${suffix}`, 'gi');
}

/**
 * Detect every curated vague term in `text`. Returns matches in order of
 * appearance with exact original-text spans (no overlapping duplicates).
 */
export function detectVagueTerms(text: string): VagueMatch[] {
  const matches: VagueMatch[] = [];
  for (const entry of VAGUE_TERMS) {
    const re = phraseRegex(entry.phrase);
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      // skip if this span overlaps an already-accepted longer match
      const overlaps = matches.some((x) => start < x.end && end > x.start);
      if (!overlaps) {
        matches.push({
          phrase: entry.phrase.toLowerCase(),
          quote: m[0],
          reason: entry.reason,
          signal: entry.signal,
          start,
          end,
        });
      }
      if (m[0].length === 0) re.lastIndex += 1;
    }
  }
  matches.sort((a, b) => a.start - b.start);
  return matches;
}

/** True if the given quote/text contains at least one curated vague term. */
export function quoteContainsVagueTerm(text: string): boolean {
  return detectVagueTerms(text).length > 0;
}
