/**
 * BriefReady — coverage scorecard (backend-owned).
 *
 * 7 tracked categories; computed ONLY from verified items in `points`:
 *  - covered: a verified Confirmed item covers the category (with quote)
 *  - unclear: only an Unclear item mentions it (vague/conflicting quote)
 *  - missing: not stated
 * Items with failed quotes never reach `points`, so they can never count
 * as covered. The scorecard never claims the project is "ready".
 */
import type { CoverageItem, ReviewPoint } from './schema';
import { MISSING_CATEGORIES } from './rulesEngine';

export interface CoverageResult {
  covered: number;
  total: number;
  categories: CoverageItem[];
}

export function computeCoverage(points: ReviewPoint[]): CoverageResult {
  const categories: CoverageItem[] = [];

  for (const meta of MISSING_CATEGORIES) {
    const withKey = points.filter((p) => p.fieldKey === meta.key);
    const confirmed = withKey.filter((p) => p.label === 'Confirmed');
    const unclear = withKey.filter((p) => p.label === 'Unclear');

    if (confirmed.length > 0) {
      categories.push({
        key: meta.key,
        label: meta.label,
        status: 'covered',
        reason: `Covered: "${confirmed[0].quote ?? confirmed[0].point}"`,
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

/**
 * Honest caption used in reports/docs — never claims readiness, always
 * points at open items even at 7/7.
 */
export function coverageCaption(coverage: CoverageResult, openUnclearCount: number): string {
  if (coverage.covered === coverage.total) {
    return openUnclearCount > 0
      ? `All ${coverage.total} tracked categories stated — still review quotes and ${openUnclearCount} open unclear item(s) before quoting.`
      : `All ${coverage.total} tracked categories stated — still review quotes and open items before quoting.`;
  }
  return `${coverage.covered}/${coverage.total} tracked categories covered by verified statements — review open items before quoting.`;
}
