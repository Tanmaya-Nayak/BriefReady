/**
 * Backend tests — verification gate & quote invariant (PROMPT_SAI_BACKEND §7.2).
 */
import { describe, it, expect } from 'vitest';
import {
  verifyCandidates,
  resolveMissingCategories,
} from '@/lib/verifier';
import { quoteVerifies, findQuoteOffsets, normalize } from '@/lib/normalize';
import { buildBrief, buildChecklist } from '@/lib/builders';
import { runRules } from '@/lib/rulesEngine';
import { SAMPLES } from '@/lib/samples';
import type { CandidateInput } from '@/lib/verifier';

describe('verifier — failed-quote rule', () => {
  const source = 'Need a 5-page site';
  const badCandidate: CandidateInput = {
    point: 'Pages needed',
    category: 'deliverable',
    label: 'Confirmed',
    quote: 'We need 10 pages', // NOT in the source
    reason: 'AI claim',
    source: 'ai',
    fieldKey: 'pages',
  };

  it('moves a failed quote to needsManualReview, not points', () => {
    const { points, needsManualReview } = verifyCandidates(source, [badCandidate]);
    expect(points).toHaveLength(0);
    expect(needsManualReview).toHaveLength(1);
    expect(needsManualReview[0].attemptedQuote).toBe('We need 10 pages');
    // unlabeled — ManualReviewItem has no label/fieldKey properties
    expect('label' in needsManualReview[0]).toBe(false);
  });

  it('keeps failed quotes out of brief.confirmed and the confirmed checklist', () => {
    const { points } = verifyCandidates(source, [badCandidate]);
    const full = resolveMissingCategories(points);
    const brief = buildBrief(full);
    const checklist = buildChecklist(full);
    expect(brief.confirmed).toHaveLength(0);
    expect(checklist.filter((c) => c.confirmed)).toHaveLength(0);
    // no brief string mentions the failed claim as fact
    expect(brief.confirmed.join(' ')).not.toMatch(/10 pages/);
  });

  it('fails a quote wrapped in extra outer quote marks', () => {
    const wrapped: CandidateInput = {
      ...badCandidate,
      quote: '"5-page site"', // LLM added quote characters
    };
    const { points, needsManualReview } = verifyCandidates(source, [wrapped]);
    expect(points).toHaveLength(0);
    expect(needsManualReview).toHaveLength(1);
  });

  it('still matches quotes that differ only by whitespace/newlines', () => {
    const source2 = 'Launch by\n  12 May.';
    const ok: CandidateInput = {
      point: 'Deadline',
      category: 'date',
      label: 'Confirmed',
      quote: 'Launch by 12 May',
      reason: 'r',
      source: 'ai',
      fieldKey: 'deadline',
    };
    const { points, needsManualReview } = verifyCandidates(source2, [ok]);
    expect(needsManualReview).toHaveLength(0);
    expect(points).toHaveLength(1);
    expect(points[0].label).toBe('Confirmed');
  });

  it('routes null/"None" quotes to manual review instead of points', () => {
    const nullQuote: CandidateInput = {
      point: 'Something',
      category: 'other',
      label: 'Confirmed',
      quote: null,
      reason: 'r',
      source: 'ai',
    };
    const { points, needsManualReview } = verifyCandidates(source, [nullQuote]);
    expect(points).toHaveLength(0);
    expect(needsManualReview).toHaveLength(1);
  });
});

describe('verifier — rules override', () => {
  it('downgrades a Confirmed candidate whose quote contains a vague term', () => {
    const source = 'Make the homepage look modern.';
    const cand: CandidateInput = {
      point: 'Modern homepage',
      category: 'deliverable',
      label: 'Confirmed', // LLM said Confirmed
      quote: 'look modern',
      reason: 'r',
      source: 'ai',
    };
    const { points } = verifyCandidates(source, [cand]);
    expect(points).toHaveLength(1);
    expect(points[0].label).toBe('Unclear');
    expect(points[0].reason).toMatch(/vague/i);
  });

  it('forces negation quotes to the constraint category', () => {
    const source = 'We need it, without a blog.';
    const cand: CandidateInput = {
      point: 'No blog',
      category: 'deliverable', // LLM mis-tagged
      label: 'Confirmed',
      quote: 'without a blog',
      reason: 'r',
      source: 'ai',
    };
    const { points } = verifyCandidates(source, [cand]);
    expect(points[0].category).toBe('constraint');
  });
});

describe('verifier — normalize & offsets', () => {
  it('normalizes whitespace per contract', () => {
    expect(normalize('  a\n\n b  ')).toBe('a b');
  });

  it('findQuoteOffsets returns original-text indices for multiline quotes', () => {
    const source = 'Launch by\n  12 May.';
    const match = findQuoteOffsets(source, 'Launch by 12 May');
    expect(match).not.toBeNull();
    const slice = source.slice(match!.start, match!.end);
    expect(normalize(slice)).toBe(normalize('Launch by 12 May'));
  });

  it('findQuoteOffsets returns null for missing/empty quotes', () => {
    expect(findQuoteOffsets('abc', null)).toBeNull();
    expect(findQuoteOffsets('abc', '   ')).toBeNull();
    expect(findQuoteOffsets('abc', 'not there')).toBeNull();
  });
});

describe('verifier — quote validity invariant across ALL SAMPLES', () => {
  it('100% of Confirmed/Unclear points carry a verbatim-verifiable quote; Missing always null', () => {
    for (const sample of SAMPLES) {
      const { candidates } = runRules(sample.text);
      const { points, needsManualReview } = verifyCandidates(
        sample.text,
        candidates.map((c) => ({ ...c })),
      );
      const full = resolveMissingCategories(points);

      for (const p of full) {
        if (p.label === 'Missing') {
          expect(p.quote, `${sample.id}/${p.id} Missing quote`).toBeNull();
          continue;
        }
        // Confirmed or Unclear — quote must exist and verify
        expect(p.quote, `${sample.id}/${p.id} quote non-null`).not.toBeNull();
        expect(
          quoteVerifies(sample.text, p.quote),
          `${sample.id}/${p.id} quote verifies`,
        ).toBe(true);
      }

      // brief/checklist integrity: nothing unresolved presented as confirmed fact
      const brief = buildBrief(full);
      const checklist = buildChecklist(full);
      for (const line of brief.confirmed) {
        expect(line).not.toMatch(/To be confirmed/i);
      }
      for (const item of checklist) {
        if (!item.confirmed) {
          expect(item.text).toMatch(/To be confirmed/);
        }
      }
      // needsManualReview items never leak into points
      for (const mr of needsManualReview) {
        expect(full.find((p) => p.quote === mr.attemptedQuote)).toBeUndefined();
      }
    }
  });

  it('Missing items always have quote === null after resolution', () => {
    const full = resolveMissingCategories([]);
    expect(full).toHaveLength(7);
    for (const p of full) {
      expect(p.label).toBe('Missing');
      expect(p.quote).toBeNull();
      expect(p.reason).toMatch(/To be confirmed/);
    }
  });
});
