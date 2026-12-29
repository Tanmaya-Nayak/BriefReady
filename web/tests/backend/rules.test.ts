/**
 * Backend tests — deterministic rules engine (PROMPT_SAI_BACKEND §7.1).
 */
import { describe, it, expect } from 'vitest';
import { runRules, MISSING_CATEGORIES } from '@/lib/rulesEngine';
import { resolveMissingCategories, verifyCandidates } from '@/lib/verifier';
import { quoteVerifies } from '@/lib/normalize';
import { VAGUE_TERMS, detectVagueTerms } from '@/lib/vagueTerms';
import { SAMPLES } from '@/lib/samples';

const negationText = SAMPLES.find((s) => s.id === 'negation')!.text;
const bakeryText = SAMPLES.find((s) => s.id === 'bakery')!.text;
const contradictionText = SAMPLES.find((s) => s.id === 'contradiction')!.text;

describe('rulesEngine — negation', () => {
  it('treats "no e-commerce" as a Confirmed constraint, never a deliverable', () => {
    const { candidates } = runRules(negationText);
    const constraint = candidates.find((c) => c.quote === 'no e-commerce');
    expect(constraint).toBeDefined();
    expect(constraint!.label).toBe('Confirmed');
    expect(constraint!.category).toBe('constraint');
    // no deliverable/feature candidate may carry the negated thing
    const negatedAsPositive = candidates.filter(
      (c) =>
        c.quote &&
        /e-commerce/i.test(c.quote) &&
        (c.category === 'deliverable' || c.category === 'feature'),
    );
    expect(negatedAsPositive).toHaveLength(0);
  });

  it('verifies every rules quote against its source text', () => {
    const { candidates } = runRules(negationText);
    for (const c of candidates) {
      if (c.quote !== null) {
        expect(quoteVerifies(negationText, c.quote)).toBe(true);
      }
    }
  });
});

describe('rulesEngine — dates & deadlines', () => {
  it('treats an explicit "by 12 May" date as Confirmed (not Missing)', () => {
    const { candidates } = runRules(negationText);
    const deadline = candidates.find((c) => c.fieldKey === 'deadline');
    expect(deadline).toBeDefined();
    expect(deadline!.label).toBe('Confirmed');
    expect(deadline!.quote).toMatch(/12 May/i);
    expect(quoteVerifies(negationText, deadline!.quote)).toBe(true);
    // and the deadline category must NOT be resolved as Missing
    const verified = verifyCandidates(negationText, candidates.map((c) => ({ ...c })));
    const full = resolveMissingCategories(verified.points);
    expect(full.find((p) => p.fieldKey === 'deadline' && p.label === 'Missing')).toBeUndefined();
  });

  it('marks vague timing ("quickly") as Unclear, not Confirmed', () => {
    const { candidates } = runRules('I need it quickly? Budget is small.');
    const deadline = candidates.find((c) => c.fieldKey === 'deadline');
    expect(deadline).toBeDefined();
    expect(deadline!.label).toBe('Unclear');
    expect(deadline!.quote).toBe('quickly');
  });

  it('marks "Budget is small" as Unclear budget, not Confirmed', () => {
    const { candidates } = runRules('I need it quickly? Budget is small.');
    const budget = candidates.find((c) => c.fieldKey === 'budget');
    expect(budget).toBeDefined();
    expect(budget!.label).toBe('Unclear');
    expect(budget!.quote).toBe('Budget is small');
  });

  it('flags contradiction ("by Friday" + "no rush") as Unclear with a conflict reason', () => {
    const { candidates } = runRules('Launch by Friday, no rush though.');
    const deadline = candidates.find((c) => c.fieldKey === 'deadline');
    expect(deadline).toBeDefined();
    expect(deadline!.label).toBe('Unclear');
    expect(deadline!.reason).toMatch(/onflicting/);
    expect(quoteVerifies('Launch by Friday, no rush though.', deadline!.quote)).toBe(true);
    expect(
      candidates.some((c) => c.fieldKey === 'deadline' && c.label === 'Confirmed'),
    ).toBe(false);
  });

  it('confirms an explicit budget amount with its exact quote', () => {
    const { candidates } = runRules(contradictionText);
    const budget = candidates.find((c) => c.fieldKey === 'budget');
    expect(budget).toBeDefined();
    expect(budget!.label).toBe('Confirmed');
    expect(budget!.quote).toBe('$500-$800');
  });
});

describe('rulesEngine — pages, responsibilities, deliverables', () => {
  it('confirms "5-page" pages and "I will provide ..." with exact quotes', () => {
    const { candidates } = runRules(negationText);
    const pages = candidates.find((c) => c.fieldKey === 'pages');
    expect(pages).toBeDefined();
    expect(pages!.label).toBe('Confirmed');
    expect(pages!.quote).toMatch(/5-page/i);
    const owner = candidates.find((c) => c.fieldKey === 'content_owner');
    expect(owner).toBeDefined();
    expect(owner!.label).toBe('Confirmed');
    expect(owner!.quote).toBe('I will provide all text and logo');
  });

  it('extracts the bakery deliverable with a clean quote (no vague term inside)', () => {
    const { candidates } = runRules(bakeryText);
    const deliverable = candidates.find(
      (c) => c.category === 'deliverable' && c.quote && /website/i.test(c.quote),
    );
    expect(deliverable).toBeDefined();
    expect(deliverable!.quote).toBe('website for my bakery');
    expect(quoteVerifies(bakeryText, deliverable!.quote)).toBe(true);
    const mobile = candidates.find((c) => /mobile/i.test(c.point));
    expect(mobile).toBeDefined();
    expect(mobile!.label).toBe('Confirmed');
  });
});

describe('rulesEngine — vague term dictionary', () => {
  it('detects >= 90% of the curated vague terms with the exact trigger quote', () => {
    let flagged = 0;
    for (const entry of VAGUE_TERMS) {
      const text = `Client says: "${entry.phrase}" clearly.`;
      const matches = detectVagueTerms(text);
      const hit = matches.find((m) => m.phrase === entry.phrase.toLowerCase());
      if (hit) {
        flagged += 1;
        // exact trigger quote as it appears in the text
        expect(text).toContain(hit.quote);
      }
    }
    const rate = flagged / VAGUE_TERMS.length;
    expect(rate).toBeGreaterThanOrEqual(0.9);
  });

  it('merges adjacent vague style terms into one quote ("clean and modern")', () => {
    const { candidates } = runRules('Make it clean and modern.');
    const style = candidates.find((c) => c.label === 'Unclear' && c.category === 'other');
    expect(style).toBeDefined();
    expect(style!.quote).toBe('clean and modern');
  });
});

describe('rulesEngine — Missing category metadata', () => {
  it('tracks exactly the 7 categories in priority order', () => {
    expect(MISSING_CATEGORIES).toHaveLength(7);
    expect(MISSING_CATEGORIES.map((m) => m.key)).toEqual([
      'pages',
      'features',
      'deadline',
      'budget',
      'content_owner',
      'done_criteria',
      'hosting_domain',
    ]);
    for (const m of MISSING_CATEGORIES) {
      expect(m.question.length).toBeGreaterThan(10);
      expect(m.blocks).toMatch(/^blocks /);
    }
  });

  it('never duplicates an Unclear category as Missing', () => {
    // bakery: deadline Unclear from "quickly", budget Unclear from "Budget is small"
    const { candidates } = runRules(bakeryText);
    const verified = verifyCandidates(bakeryText, candidates.map((c) => ({ ...c })));
    const full = resolveMissingCategories(verified.points);
    expect(full.find((p) => p.fieldKey === 'deadline' && p.label === 'Missing')).toBeUndefined();
    expect(full.find((p) => p.fieldKey === 'budget' && p.label === 'Missing')).toBeUndefined();
    // but pages/features/content_owner/done_criteria/hosting_domain ARE missing
    for (const key of ['pages', 'features', 'content_owner', 'done_criteria', 'hosting_domain']) {
      const missing = full.find((p) => p.fieldKey === key && p.label === 'Missing');
      expect(missing, `${key} should be Missing`).toBeDefined();
      expect(missing!.quote).toBeNull();
    }
  });
});
