/**
 * Backend tests — client reply update merge, diff & trail
 * (PROMPT_SAI_BACKEND §7.5).
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { runReplyMerge } from '@/lib/replyMerge';
import { runReview } from '@/lib/pipeline';
import {
  replyUpdateResultSchema,
  reviewResultSchema,
  type ReviewPoint,
} from '@/lib/schema';
import { quoteVerifies } from '@/lib/normalize';
import { SAMPLES, SAMPLE_REPLY } from '@/lib/samples';

const bakery = SAMPLES.find((s) => s.id === 'bakery')!;

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.GEMINI_API_KEY;
});

async function bakeryBaseline() {
  return runReview({ text: bakery.text, mode: 'rules-only' });
}

describe('replyMerge — SAMPLE_REPLY applied to the bakery baseline (rules-only)', () => {
  it('produces a schema-valid ReplyUpdateResult and keeps originalText as the ORIGINAL request', async () => {
    const base = await bakeryBaseline();
    const res = await runReplyMerge({
      originalText: bakery.text,
      replyText: SAMPLE_REPLY.text,
      currentPoints: base.points,
      mode: 'rules-only',
    });
    expect(replyUpdateResultSchema.safeParse(res).success).toBe(true);
    expect(reviewResultSchema.safeParse(res.review).success).toBe(true);
    expect(res.review.originalText).toBe(bakery.text);
  });

  it('confirms pages, deadline and budget from the reply with quotes verified against the REPLY text', async () => {
    const base = await bakeryBaseline();
    const res = await runReplyMerge({
      originalText: bakery.text,
      replyText: SAMPLE_REPLY.text,
      currentPoints: base.points,
      mode: 'rules-only',
    });
    for (const key of ['pages', 'deadline', 'budget', 'features', 'content_owner', 'done_criteria', 'hosting_domain']) {
      const pt = res.review.points.find(
        (p) => p.fieldKey === key && p.label === 'Confirmed',
      );
      expect(pt, `${key} confirmed`).toBeDefined();
      expect(pt!.quoteSource, `${key} quoteSource`).toBe('reply');
      expect(pt!.quote, `${key} quote non-null`).not.toBeNull();
      expect(
        quoteVerifies(SAMPLE_REPLY.text, pt!.quote),
        `${key} quote verifies against reply`,
      ).toBe(true);
    }
  });

  it('turns "no online ordering" into a Confirmed constraint, never a feature', async () => {
    const base = await bakeryBaseline();
    const res = await runReplyMerge({
      originalText: bakery.text,
      replyText: SAMPLE_REPLY.text,
      currentPoints: base.points,
      mode: 'rules-only',
    });
    const constraint = res.review.points.find((p) => p.quote === 'no online ordering');
    expect(constraint).toBeDefined();
    expect(constraint!.category).toBe('constraint');
    expect(constraint!.label).toBe('Confirmed');
    expect(constraint!.quoteSource).toBe('reply');
    expect(
      res.review.points.some(
        (p) => p.category === 'feature' && /ordering/i.test(p.quote ?? ''),
      ),
    ).toBe(false);
  });

  it('emits 7 change rows with correct status transitions and a non-empty change trail', async () => {
    const base = await bakeryBaseline();
    const res = await runReplyMerge({
      originalText: bakery.text,
      replyText: SAMPLE_REPLY.text,
      currentPoints: base.points,
      mode: 'rules-only',
    });
    expect(res.changes).toHaveLength(7);
    for (const change of res.changes) {
      expect(['newly_confirmed', 'updated', 'still_to_confirm', 'unchanged', 'now_unclear']).toContain(change.status);
      if (change.afterLabel === 'Confirmed') {
        expect(change.afterText).not.toBe('To be confirmed');
      } else {
        expect(change.afterText).toBe('To be confirmed');
      }
    }
    const pages = res.changes.find((c) => c.fieldKey === 'pages')!;
    expect(pages.beforeLabel).toBe('Missing');
    expect(pages.afterLabel).toBe('Confirmed');
    expect(pages.status).toBe('newly_confirmed');
    const deadline = res.changes.find((c) => c.fieldKey === 'deadline')!;
    expect(deadline.beforeLabel).toBe('Unclear'); // bakery "quickly"
    expect(deadline.status).toBe('newly_confirmed');
    expect(res.changeTrail.length).toBeGreaterThan(0);
    expect(res.changeTrail.some((l) => l.includes('no online ordering'))).toBe(true);
  });

  it('improves coverage: before 0/7 → after 7/7', async () => {
    const base = await bakeryBaseline();
    const res = await runReplyMerge({
      originalText: bakery.text,
      replyText: SAMPLE_REPLY.text,
      currentPoints: base.points,
      mode: 'rules-only',
    });
    expect(res.beforeCoverage).toEqual({ covered: 0, total: 7 });
    expect(res.beforeCoverage.covered).toBeLessThan(res.afterCoverage.covered);
    expect(res.afterCoverage.covered).toBe(7);
    // rebuilt brief reflects the merged state (builders, not hand-edited)
    expect(res.review.brief.confirmed.length).toBeGreaterThan(0);
    expect(res.review.summaryCounts.confirmed).toBe(
      res.review.points.filter((p) => p.label === 'Confirmed').length,
    );
  });

  it('works without currentPoints (computes a baseline from originalText)', async () => {
    const res = await runReplyMerge({
      originalText: bakery.text,
      replyText: SAMPLE_REPLY.text,
      currentPoints: [],
      mode: 'rules-only',
    });
    expect(replyUpdateResultSchema.safeParse(res).success).toBe(true);
    expect(res.afterCoverage.covered).toBe(7);
  });
});

describe('replyMerge — vague reply creates no new Confirmed facts', () => {
  it('keeps deadline/budget still_to_confirm and adds no reply-Confirmed points', async () => {
    const base = await bakeryBaseline();
    const res = await runReplyMerge({
      originalText: bakery.text,
      replyText: 'Do it soon, budget small.',
      currentPoints: base.points,
      mode: 'rules-only',
    });
    const replyConfirmed = res.review.points.filter(
      (p) => p.quoteSource === 'reply' && p.label === 'Confirmed',
    );
    expect(replyConfirmed).toHaveLength(0);
    const deadline = res.changes.find((c) => c.fieldKey === 'deadline')!;
    expect(deadline.status).toBe('still_to_confirm');
    expect(deadline.afterLabel).toBe('Unclear');
    const budget = res.changes.find((c) => c.fieldKey === 'budget')!;
    expect(budget.status).toBe('still_to_confirm');
    expect(res.beforeCoverage.covered).toBe(res.afterCoverage.covered);
  });
});

describe('replyMerge — negation in reply removes a confirmed feature', () => {
  it('removes "online ordering" from Confirmed features and logs it in the trail', async () => {
    const baselinePoints: ReviewPoint[] = [
      {
        id: 'p1',
        point: 'Feature: online ordering',
        category: 'feature',
        label: 'Confirmed',
        quote: 'online ordering',
        reason: 'Functionality explicitly requested',
        source: 'rules',
        fieldKey: 'features',
        quoteSource: 'original',
      },
    ];
    const res = await runReplyMerge({
      originalText: 'We want an online ordering system for the shop.',
      replyText: 'Actually, no online ordering.',
      currentPoints: baselinePoints,
      mode: 'rules-only',
    });
    expect(
      res.review.points.some(
        (p) => p.category === 'feature' && /online ordering/i.test(p.quote ?? ''),
      ),
    ).toBe(false);
    const constraint = res.review.points.find((p) => p.quote === 'no online ordering');
    expect(constraint?.category).toBe('constraint');
    expect(
      res.changeTrail.some((l) => l.includes('Removed feature "online ordering"')),
    ).toBe(true);
    const features = res.changes.find((c) => c.fieldKey === 'features')!;
    expect(features.beforeLabel).toBe('Confirmed');
    expect(features.status).toBe('now_unclear'); // downgraded: nothing confirmed remains
  });
});

describe('replyMerge — unverified reply quotes never become Confirmed', () => {
  it('routes a failed LLM reply quote to replyNeedsManualReview (mock fetch)', async () => {
    process.env.GEMINI_API_KEY = 'test-key-reply';
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  items: [
                    {
                      point: 'Extra feature',
                      category: 'feature',
                      candidateLabel: 'Confirmed',
                      quote: 'This phrase is not in the reply',
                      reason: 'hallucinated',
                      fieldKey: 'features',
                    },
                  ],
                }),
              },
            },
          ],
        }),
      })),
    );

    const base = await bakeryBaseline();
    const res = await runReplyMerge({
      originalText: bakery.text,
      replyText: SAMPLE_REPLY.text,
      currentPoints: base.points,
      mode: 'ai',
    });
    expect(res.replyNeedsManualReview).toHaveLength(1);
    expect(res.replyNeedsManualReview[0].attemptedQuote).toBe(
      'This phrase is not in the reply',
    );
    expect('label' in res.replyNeedsManualReview[0]).toBe(false);
    expect(
      res.review.points.some(
        (p) => p.quote === 'This phrase is not in the reply' && p.label === 'Confirmed',
      ),
    ).toBe(false);
    expect(
      res.review.points.some((p) => p.quote === 'This phrase is not in the reply'),
    ).toBe(false);
  });
});
