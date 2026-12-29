/**
 * Backend tests — pipeline orchestration & input validation
 * (PROMPT_SAI_BACKEND §7.3).
 */
import { describe, it, expect, afterEach } from 'vitest';
import { runReview, validateRequestText, InputError } from '@/lib/pipeline';
import { reviewResultSchema } from '@/lib/schema';
import { SAMPLES } from '@/lib/samples';

const bakery = SAMPLES.find((s) => s.id === 'bakery')!;

afterEach(() => {
  delete process.env.GEMINI_API_KEY;
});

describe('pipeline — bakery sample (rules-only)', () => {
  it('returns a schema-valid ReviewResult with the expected shape', async () => {
    const result = await runReview({ text: bakery.text, mode: 'rules-only' });
    expect(reviewResultSchema.safeParse(result).success).toBe(true);
    expect(result.originalText).toBe(bakery.text);
    expect(result.meta.modeUsed).toBe('rules-only');
    expect(result.meta.modeRequested).toBe('rules-only');
    expect(result.meta.processingMs).toBeGreaterThanOrEqual(0);
  });

  it('Confirms the bakery website and mobile-friendly items', async () => {
    const result = await runReview({ text: bakery.text, mode: 'rules-only' });
    const confirmed = result.points.filter((p) => p.label === 'Confirmed');
    expect(
      confirmed.some((p) => /bakery/i.test(p.quote ?? p.point) && /website/i.test(p.quote ?? p.point)),
    ).toBe(true);
    expect(confirmed.some((p) => /mobile/i.test(p.point))).toBe(true);
  });

  it('fills toBeConfirmed and never states Missing/Unclear as fact in brief.confirmed', async () => {
    const result = await runReview({ text: bakery.text, mode: 'rules-only' });
    expect(result.brief.toBeConfirmed.length).toBeGreaterThan(0);
    for (const line of result.brief.confirmed) {
      expect(line).not.toMatch(/To be confirmed/i);
    }
    // the 7 tracked gaps appear in toBeConfirmed in some clean form
    const joined = result.brief.toBeConfirmed.join(' | ').toLowerCase();
    for (const kw of ['pages', 'features', 'deadline', 'budget', 'content owner', 'done criteria', 'hosting']) {
      expect(joined, `toBeConfirmed mentions ${kw}`).toContain(kw);
    }
  });

  it('summaryCounts equal the actual array counts', async () => {
    const result = await runReview({ text: bakery.text, mode: 'rules-only' });
    const c = result.summaryCounts;
    expect(c.confirmed).toBe(result.points.filter((p) => p.label === 'Confirmed').length);
    expect(c.unclear).toBe(result.points.filter((p) => p.label === 'Unclear').length);
    expect(c.missing).toBe(result.points.filter((p) => p.label === 'Missing').length);
    expect(c.vague).toBe(result.vagueTerms.length);
    expect(c.needsReview).toBe(result.needsManualReview.length);
  });

  it('questions are sorted by priority ascending and copy-ready', async () => {
    const result = await runReview({ text: bakery.text, mode: 'rules-only' });
    for (let i = 1; i < result.questions.length; i += 1) {
      expect(result.questions[i - 1].priority).toBeLessThanOrEqual(result.questions[i].priority);
    }
    for (const q of result.questions) {
      expect(q.question.length).toBeGreaterThan(5);
      expect(q.blocks).toMatch(/^blocks /);
    }
    // first-priority question is about pages (scope) for the bakery sample
    expect(result.questions[0].question).toMatch(/pages/i);
  });

  it('coverage has exactly 7 categories with plain reasons', async () => {
    const result = await runReview({ text: bakery.text, mode: 'rules-only' });
    expect(result.coverage.total).toBe(7);
    expect(result.coverage.categories).toHaveLength(7);
    expect(result.coverage.covered).toBe(
      result.coverage.categories.filter((c) => c.status === 'covered').length,
    );
    for (const cat of result.coverage.categories) {
      expect(cat.reason.length).toBeGreaterThan(3);
    }
    // bakery has no verified Confirmed tracked category → 0 covered
    expect(result.coverage.covered).toBe(0);
  });

  it('rules-only mode never calls external AI and has zero manual-review items', async () => {
    const result = await runReview({ text: bakery.text, mode: 'rules-only' });
    expect(result.needsManualReview).toHaveLength(0);
    expect(result.meta.warning).toBeUndefined();
    expect(result.meta.modelUsed).toBeUndefined();
  });
});

describe('pipeline — input validation (route-level contract)', () => {
  it('rejects empty/whitespace text with the exact contract message', () => {
    expect(() => validateRequestText('   ')).toThrowError(
      'Paste a project request to review.',
    );
    expect(() => validateRequestText('')).toThrow(InputError);
  });

  it('rejects >8000 characters with the exact contract message', () => {
    expect(() => validateRequestText('a'.repeat(8001))).toThrowError(
      'Request is too long (max 8,000 characters). Please trim and try again.',
    );
    // exactly 8000 is allowed
    expect(() => validateRequestText('a'.repeat(8000))).not.toThrow();
  });

  it('sets lengthWarning above 6000 characters', () => {
    const flags = validateRequestText('a'.repeat(6500));
    expect(flags.lengthWarning).toBe(true);
  });

  it('flags non-English/mixed scripts with languageWarning and stays schema-valid', async () => {
    const mixed =
      'मुझे एक वेबसाइट चाहिए। बजट $500 है। लांच 12 May तक होना चाहिए। कृपया बताएं।';
    const result = await runReview({ text: mixed, mode: 'rules-only' });
    expect(result.meta.languageWarning).toBe(true);
    expect(reviewResultSchema.safeParse(result).success).toBe(true);
  });
});

describe('pipeline — AI mode resilience (no key configured)', () => {
  it('returns HTTP-200-compatible rules-only-fallback instead of throwing', async () => {
    delete process.env.GEMINI_API_KEY;
    const result = await runReview({ text: bakery.text, mode: 'ai' });
    expect(reviewResultSchema.safeParse(result).success).toBe(true);
    expect(result.meta.modeRequested).toBe('ai');
    expect(result.meta.modeUsed).toBe('rules-only-fallback');
    expect(result.meta.warning).toMatch(/AI key not configured/);
    // still a complete, useful review
    expect(result.points.length).toBeGreaterThan(0);
  });
});
