/**
 * BriefReady — UI logic unit tests (frontend-owned, Sagnik Mukherjee).
 *
 * Pure-TS Vitest tests for `src/utils/uiLogic.ts` plus contract-fixture
 * sanity checks against the real captured JSON shapes in docs/API_CONTRACT.md.
 */
import { describe, expect, it } from 'vitest';
import {
  canPromoteToConfirmed,
  computeCoverageFromPoints,
  deriveChecklistFromPoints,
  deriveSummaryCounts,
  findAllQuoteRanges,
  findQuoteRange,
  normalizeText,
  quoteMatchesSource,
} from '@/utils/uiLogic';
import {
  replyUpdateResultSchema,
  reviewResultSchema,
  type ReviewPoint,
} from '@/lib/schema';
import { SAMPLES, SAMPLE_REPLY } from '@/lib/samples';

// ---------------------------------------------------------------- helpers

const point = (over: Partial<ReviewPoint> = {}): ReviewPoint => ({
  id: 'p1',
  point: 'Test point',
  category: 'deliverable',
  label: 'Confirmed',
  quote: null,
  reason: 'test',
  source: 'rules',
  ...over,
});

// Fixture modeled on the REAL captured bakery response in docs/API_CONTRACT.md
const BAKERY_REVIEW = {
  originalText:
    'Hi! Can you build a modern website for my bakery quickly? I need it to look nice and work on phones. Budget is small. Let me know.',
  points: [
    point({
      id: 'p1',
      point: 'Timeline — no exact date',
      category: 'date',
      label: 'Unclear',
      quote: 'quickly',
      fieldKey: 'deadline',
    }),
    point({
      id: 'p2',
      point: 'Budget — no number or range',
      category: 'budget',
      label: 'Unclear',
      quote: 'Budget is small',
      fieldKey: 'budget',
    }),
    point({
      id: 'p3',
      point: 'Mobile-friendly — works on phones',
      category: 'deliverable',
      label: 'Confirmed',
      quote: 'work on phones',
    }),
    point({
      id: 'p4',
      point: 'Website for my bakery',
      category: 'deliverable',
      label: 'Confirmed',
      quote: 'website for my bakery',
    }),
    point({
      id: 'm-pages',
      point: 'Number of pages',
      category: 'deliverable',
      label: 'Missing',
      quote: null,
      fieldKey: 'pages',
    }),
  ],
  needsManualReview: [],
  vagueTerms: [
    {
      phrase: 'modern',
      quote: 'modern',
      reason: "Vague term: 'modern' has no measurable design criteria",
    },
  ],
  summaryCounts: { confirmed: 2, unclear: 2, missing: 1, vague: 1, needsReview: 0 },
  brief: {
    summary: 'Based only on what the client explicitly stated.',
    confirmed: ['Mobile-friendly — works on phones', 'Website for my bakery'],
    toBeConfirmed: ['Number of pages (To be confirmed)'],
  },
  checklist: [
    { id: 'c-p3', text: 'Mobile-friendly — works on phones', confirmed: true },
    { id: 'c-m-pages', text: 'Number of pages — To be confirmed', confirmed: false },
  ],
  questions: [
    { question: 'What pages do you need?', priority: 1, blocks: 'blocks scope' },
  ],
  coverage: {
    covered: 0,
    total: 7,
    categories: [
      { key: 'pages', label: 'Number of pages', status: 'missing', reason: 'Not stated in the request' },
      { key: 'features', label: 'Features / functionality', status: 'missing', reason: 'Not stated in the request' },
      { key: 'deadline', label: 'Deadline / launch date', status: 'unclear', reason: 'Unclear: "quickly"' },
      { key: 'budget', label: 'Budget range and currency', status: 'unclear', reason: 'Unclear: "Budget is small"' },
      { key: 'content_owner', label: 'Content owner', status: 'missing', reason: 'Not stated' },
      { key: 'done_criteria', label: 'Done criteria & revisions', status: 'missing', reason: 'Not stated' },
      { key: 'hosting_domain', label: 'Hosting & domain', status: 'missing', reason: 'Not stated' },
    ],
  },
  meta: { modeRequested: 'rules-only', modeUsed: 'rules-only', processingMs: 4 },
};

const REPLY_UPDATE = {
  review: BAKERY_REVIEW,
  beforeCoverage: { covered: 0, total: 7 },
  afterCoverage: { covered: 2, total: 7 },
  changes: [
    {
      fieldKey: 'pages',
      label: 'Number of pages',
      beforeLabel: 'Missing' as const,
      afterLabel: 'Confirmed' as const,
      beforeText: 'To be confirmed',
      afterText: '4 pages',
      status: 'newly_confirmed' as const,
    },
  ],
  changeTrail: ['Number of pages: Missing → Confirmed ("4 pages")'],
  replyNeedsManualReview: [],
};

// ---------------------------------------------------------------- 1. quote ranges

describe('findQuoteRange — normalized mapping back to original indices', () => {
  it('maps a multiline quote to original indices (slice keeps the newline)', () => {
    const source = 'We launch by\n  12 May 2027 and ship fast.';
    const range = findQuoteRange(source, 'launch by 12 May 2027');
    expect(range).not.toBeNull();
    const slice = source.slice(range!.start, range!.end);
    expect(normalizeText(slice)).toBe('launch by 12 May 2027');
    expect(slice).toContain('\n'); // original formatting preserved
  });

  it('picks the FIRST exact match for a repeated phrase', () => {
    const source = 'A modern site. Make it modern too.';
    const range = findQuoteRange(source, 'modern');
    expect(range!.start).toBe(source.indexOf('modern'));
  });

  it('returns null for missing, empty, or null quotes', () => {
    expect(findQuoteRange('hello world', 'goodbye')).toBeNull();
    expect(findQuoteRange('hello world', '')).toBeNull();
    expect(findQuoteRange('hello world', '   ')).toBeNull();
    expect(findQuoteRange('hello world', null)).toBeNull();
    expect(findQuoteRange('hello world', undefined)).toBeNull();
  });

  it('falls back to case-insensitive contiguous match', () => {
    const range = findQuoteRange('Launch by 12 May', 'launch by 12 may');
    expect(range).not.toBeNull();
    // the slice keeps the ORIGINAL casing — compare case-insensitively
    expect(
      normalizeText('Launch by 12 May'.slice(range!.start, range!.end)).toLowerCase(),
    ).toBe('launch by 12 may');
  });

  it('quoteMatchesSource agrees with findQuoteRange', () => {
    expect(quoteMatchesSource('work on phones', 'it must work on phones')).toBe(true);
    expect(quoteMatchesSource('flying cars', 'it must work on phones')).toBe(false);
    expect(quoteMatchesSource(null, 'anything')).toBe(false);
  });
});

// ---------------------------------------------------------------- 2. merge overlaps

describe('findAllQuoteRanges — overlapping ranges merge (no broken <mark> nesting)', () => {
  it('merges overlapping/adjacent quotes into sorted non-overlapping ranges', () => {
    const source = 'Build a modern bakery website with a contact form.';
    const ranges = findAllQuoteRanges(source, [
      'modern bakery website',
      'bakery website with',
      'contact form',
    ]);
    expect(ranges.length).toBe(2);
    for (let i = 1; i < ranges.length; i++) {
      expect(ranges[i].start).toBeGreaterThanOrEqual(ranges[i - 1].end);
    }
    expect(ranges[0].start).toBeLessThan(ranges[0].end);
  });

  it('skips null/empty quotes', () => {
    const ranges = findAllQuoteRanges('hello world', [null, '', 'world']);
    expect(ranges.length).toBe(1);
    expect(ranges[0].quote).toBe('world');
  });
});

// ---------------------------------------------------------------- 3. derived counts

describe('deriveSummaryCounts — stays truthful after local label edits', () => {
  const base = [
    point({ id: 'a', label: 'Confirmed' }),
    point({ id: 'b', label: 'Unclear' }),
    point({ id: 'c', label: 'Missing' }),
  ];

  it('counts labels correctly', () => {
    expect(deriveSummaryCounts(base, 2, 3)).toEqual({
      confirmed: 1,
      unclear: 1,
      missing: 1,
      vague: 3,
      needsReview: 2,
    });
  });

  it('recounts when an Unclear point is edited to Confirmed', () => {
    const edited = base.map((p) =>
      p.id === 'b' ? { ...p, label: 'Confirmed' as const } : p,
    );
    const counts = deriveSummaryCounts(edited, 0, 0);
    expect(counts.confirmed).toBe(2);
    expect(counts.unclear).toBe(0);
    expect(counts.missing).toBe(1);
  });
});

// ---------------------------------------------------------------- 4. confirmed-only checklist

describe('deriveChecklistFromPoints — Missing/Unclear are never confirmed:true', () => {
  it('marks only Confirmed points as confirmed and suffixes the rest', () => {
    const checklist = deriveChecklistFromPoints([
      point({ id: 'x', label: 'Confirmed', point: 'Bakery website', category: 'deliverable' }),
      point({ id: 'y', label: 'Missing', point: 'Deadline', category: 'date', quote: null }),
      point({ id: 'z', label: 'Unclear', point: 'Budget', category: 'budget', quote: 'small budget' }),
    ]);
    expect(checklist.find((c) => c.id === 'c-x')!.confirmed).toBe(true);
    const y = checklist.find((c) => c.id === 'c-y')!;
    const z = checklist.find((c) => c.id === 'c-z')!;
    expect(y.confirmed).toBe(false);
    expect(y.text).toContain('To be confirmed');
    expect(z.confirmed).toBe(false);
    expect(z.text).toContain('To be confirmed');
  });

  it('labels negation constraints as constraints, not positive scope', () => {
    const checklist = deriveChecklistFromPoints([
      point({ id: 'n', label: 'Confirmed', point: 'No e-commerce', category: 'constraint' }),
    ]);
    expect(checklist[0].text).toBe('Constraint: No e-commerce');
    expect(checklist[0].confirmed).toBe(true);
  });
});

// ---------------------------------------------------------------- 5. promotion safety

describe('canPromoteToConfirmed — manual promotion keeps the quote invariant', () => {
  const original = 'We need a 5-page portfolio site. No e-commerce.';

  it('accepts a Confirmed promotion when the quote is verbatim in the source', () => {
    const p = point({ label: 'Missing', quote: null });
    expect(canPromoteToConfirmed({ ...p, quote: '5-page portfolio site' }, original).ok).toBe(true);
  });

  it('rejects a paraphrased quote that is not in the source', () => {
    const check = canPromoteToConfirmed(
      point({ label: 'Missing', quote: 'a small five page website' }),
      original,
    );
    expect(check.ok).toBe(false);
    expect(check.error).toBeDefined();
  });

  it('rejects a null/empty quote', () => {
    expect(canPromoteToConfirmed(point({ label: 'Missing', quote: null }), original).ok).toBe(false);
    expect(canPromoteToConfirmed(point({ label: 'Missing', quote: '  ' }), original).ok).toBe(false);
  });

  it('reply-sourced quotes verify against replyText, not originalText', () => {
    const reply = 'We want 4 pages: Home, Menu, About and Contact.';
    const p = point({ label: 'Missing', quote: '4 pages', quoteSource: 'reply' });
    expect(canPromoteToConfirmed(p, original, reply).ok).toBe(true);
    // same quote against the ORIGINAL text must fail
    expect(canPromoteToConfirmed({ ...p, quoteSource: 'original' }, original, reply).ok).toBe(false);
  });
});

// ---------------------------------------------------------------- 6. live coverage recompute

describe('computeCoverageFromPoints — scorecard stays live after edits', () => {
  it('maps labels + fieldKeys to covered/unclear/missing statuses', () => {
    const cov = computeCoverageFromPoints(
      [
        point({ id: 'c1', label: 'Confirmed', fieldKey: 'pages', quote: '5-page', category: 'deliverable' }),
        point({ id: 'c2', label: 'Unclear', fieldKey: 'deadline', quote: 'soon', category: 'date' }),
      ],
      'We need a 5-page portfolio site, launch soon.',
    );
    const byKey = Object.fromEntries(cov.categories.map((c) => [c.key, c.status]));
    expect(byKey.pages).toBe('covered');
    expect(byKey.deadline).toBe('unclear');
    expect(byKey.budget).toBe('missing');
    expect(cov.total).toBe(7);
    expect(cov.covered).toBe(cov.categories.filter((c) => c.status === 'covered').length);
  });

  it('an edited-unverified Confirmed item does NOT count as covered', () => {
    const cov = computeCoverageFromPoints(
      [
        point({
          id: 'c1',
          label: 'Confirmed',
          fieldKey: 'pages',
          quote: 'seven pages total', // not present in the source
          category: 'deliverable',
        }),
      ],
      'We need a 5-page portfolio site.',
    );
    const pages = cov.categories.find((c) => c.key === 'pages')!;
    expect(pages.status).toBe('unclear'); // not covered — quote fails verification
    expect(cov.covered).toBe(0);
  });
});

// ---------------------------------------------------------------- 7. contract fixtures

describe('contract fixtures — real captured shapes parse with the Zod schemas', () => {
  it('parses the bakery ReviewResult fixture (from docs/API_CONTRACT.md)', () => {
    const parsed = reviewResultSchema.parse(BAKERY_REVIEW);
    expect(parsed.points.length).toBe(5);
  });

  it('parses the ReplyUpdateResult fixture', () => {
    const parsed = replyUpdateResultSchema.parse(REPLY_UPDATE);
    expect(parsed.changes.length).toBe(1);
    expect(parsed.review.originalText).toBe(BAKERY_REVIEW.originalText);
  });

  it('every non-Missing fixture quote verifies against originalText', () => {
    const parsed = reviewResultSchema.parse(BAKERY_REVIEW);
    for (const p of parsed.points) {
      if (p.label === 'Missing') {
        expect(p.quote).toBeNull();
      } else {
        expect(quoteMatchesSource(p.quote, parsed.originalText)).toBe(true);
      }
    }
  });

  it('SAMPLES and SAMPLE_REPLY import cleanly with the contract shape', () => {
    expect(SAMPLES.length).toBe(4);
    for (const s of SAMPLES) {
      expect(typeof s.id).toBe('string');
      expect(typeof s.label).toBe('string');
      expect(typeof s.text).toBe('string');
      expect(s.text.length).toBeGreaterThan(0);
    }
    expect(typeof SAMPLE_REPLY.label).toBe('string');
    expect(SAMPLE_REPLY.text.length).toBeGreaterThan(0);
  });
});
