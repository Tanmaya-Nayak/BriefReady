/**
 * Backend tests — Gemini AI adapter fallback chain & key safety
 * (PROMPT_SAI_BACKEND §7.4). global.fetch is mocked with vi.stubGlobal.
 */
import { describe, it, expect, afterEach, vi, beforeEach } from 'vitest';
import { extractStatedPoints, AIFallbackError, AI_MODELS } from '@/lib/aiAdapter';
import { runReview } from '@/lib/pipeline';
import { reviewResultSchema } from '@/lib/schema';
import { SAMPLES } from '@/lib/samples';

const TEST_KEY = 'test-key-abc123';
const bakery = SAMPLES.find((s) => s.id === 'bakery')!;

const validItems = [
  {
    point: 'Modern bakery website',
    category: 'deliverable',
    candidateLabel: 'Unclear',
    quote: 'modern website',
    reason: 'vague',
    fieldKey: 'none',
  },
];

function geminiOk(items: unknown[] = validItems) {
  return {
    ok: true,
    status: 200,
    json: async () => ({
      choices: [{ message: { content: JSON.stringify({ items }) } }],
    }),
  };
}

function geminiStatus(status: number) {
  return { ok: false, status, json: async () => ({ error: { message: 'mock' } }) };
}

function geminiGarbage() {
  return {
    ok: true,
    status: 200,
    json: async () => ({ choices: [{ message: { content: 'not json at all {' } }] }),
  };
}

function geminiWrongSchema() {
  return {
    ok: true,
    status: 200,
    json: async () => ({
      choices: [{ message: { content: JSON.stringify({ items: [{ wrong: 'shape' }] }) } }],
    }),
  };
}

interface CallRecord {
  model: string;
  body: Record<string, unknown>;
  authHeader: string | null;
}

function trackingMock(impl: (model: string, callIndex: number) => unknown) {
  const calls: CallRecord[] = [];
  const fn = vi.fn(async (_url: unknown, init: RequestInit | undefined) => {
    const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    const headers = init?.headers as Record<string, string> | undefined;
    calls.push({
      model: String(body.model),
      body,
      authHeader: headers?.Authorization ?? null,
    });
    return impl(String(body.model), calls.length - 1) as ReturnType<typeof geminiOk>;
  });
  return { fn, calls };
}

beforeEach(() => {
  process.env.GEMINI_API_KEY = TEST_KEY;
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.GEMINI_API_KEY;
});

describe('aiAdapter — fallback chain', () => {
  it('falls back to gemini-3.1-flash-lite when the primary returns 503', async () => {
    const { fn, calls } = trackingMock((model) =>
      model === AI_MODELS.primary ? geminiStatus(503) : geminiOk(),
    );
    vi.stubGlobal('fetch', fn);

    const result = await extractStatedPoints(bakery.text, 'initial');
    expect(result.modelUsed).toBe(AI_MODELS.fallback);
    expect(result.items).toHaveLength(1);
    expect(calls).toHaveLength(2);
    expect(calls[0].model).toBe(AI_MODELS.primary);
    expect(calls[1].model).toBe(AI_MODELS.fallback);
  });

  it('pipeline reports modeUsed "ai" with the fallback model after a primary 503', async () => {
    const { fn } = trackingMock((model) =>
      model === AI_MODELS.primary ? geminiStatus(503) : geminiOk(),
    );
    vi.stubGlobal('fetch', fn);

    const review = await runReview({ text: bakery.text, mode: 'ai' });
    expect(review.meta.modeUsed).toBe('ai');
    expect(review.meta.modelUsed).toBe(AI_MODELS.fallback);
    expect(review.meta.warning).toBeUndefined();
  });

  it('both models 429 → rules-only-fallback with warning, never throws', async () => {
    const { fn, calls } = trackingMock(() => geminiStatus(429));
    vi.stubGlobal('fetch', fn);

    const review = await runReview({ text: bakery.text, mode: 'ai' });
    expect(reviewResultSchema.safeParse(review).success).toBe(true);
    expect(review.meta.modeUsed).toBe('rules-only-fallback');
    expect(review.meta.modeRequested).toBe('ai');
    expect(review.meta.warning).toMatch(/unavailable or rate-limited/i);
    expect(review.points.length).toBeGreaterThan(0);
    expect(calls).toHaveLength(2); // primary + fallback, then stop
  });

  it('missing GEMINI_API_KEY → fallback WITHOUT calling fetch, no throw', async () => {
    delete process.env.GEMINI_API_KEY;
    const { fn, calls } = trackingMock(() => geminiOk());
    vi.stubGlobal('fetch', fn);

    await expect(extractStatedPoints(bakery.text, 'initial')).rejects.toBeInstanceOf(
      AIFallbackError,
    );
    expect(calls).toHaveLength(0);

    const review = await runReview({ text: bakery.text, mode: 'ai' });
    expect(review.meta.modeUsed).toBe('rules-only-fallback');
    expect(review.meta.warning).toMatch(/AI key not configured/);
  });

  it('garbage JSON on primary → fallback model retried; both garbage → rules-only fallback', async () => {
    const { fn, calls } = trackingMock(() => geminiGarbage());
    vi.stubGlobal('fetch', fn);
    const review = await runReview({ text: bakery.text, mode: 'ai' });
    expect(calls).toHaveLength(2);
    expect(review.meta.modeUsed).toBe('rules-only-fallback');
  });

  it('wrong-schema JSON on primary → falls back cleanly', async () => {
    const { fn } = trackingMock((model) =>
      model === AI_MODELS.primary ? geminiWrongSchema() : geminiOk(),
    );
    vi.stubGlobal('fetch', fn);
    const result = await extractStatedPoints(bakery.text, 'initial');
    expect(result.modelUsed).toBe(AI_MODELS.fallback);
  });
});

describe('aiAdapter — request shape & key safety', () => {
  it('sends the documented request shape (temperature 0, max_tokens, json_schema, reasoning_effort rules)', async () => {
    const { fn, calls } = trackingMock(() => geminiOk());
    vi.stubGlobal('fetch', fn);

    await extractStatedPoints(bakery.text, 'initial');
    const primary = calls[0];
    expect(primary.body.model).toBe(AI_MODELS.primary);
    expect(primary.body.temperature).toBe(0);
    expect(primary.body.max_tokens).toBe(3000);
    expect(primary.body.reasoning_effort).toBe('low');
    const rf = primary.body.response_format as {
      type: string;
      json_schema: { name: string; strict: boolean };
    };
    expect(rf.type).toBe('json_schema');
    expect(rf.json_schema.name).toBe('stated_points');
    expect(rf.json_schema.strict).toBe(true);
    // user message embeds the request text verbatim
    const messages = primary.body.messages as { role: string; content: string }[];
    expect(messages[1].content).toContain(bakery.text);
  });

  it('does NOT send reasoning_effort to the fallback model', async () => {
    const { fn, calls } = trackingMock((model) =>
      model === AI_MODELS.primary ? geminiStatus(500) : geminiOk(),
    );
    vi.stubGlobal('fetch', fn);

    await extractStatedPoints(bakery.text, 'initial');
    expect(calls[1].body.model).toBe(AI_MODELS.fallback);
    expect(calls[1].body.reasoning_effort).toBeUndefined();
  });

  it('sends Authorization: Bearer <key> and NEVER leaks the key into results', async () => {
    const { fn, calls } = trackingMock(() => geminiOk());
    vi.stubGlobal('fetch', fn);

    const review = await runReview({ text: bakery.text, mode: 'ai' });
    expect(calls[0].authHeader).toBe(`Bearer ${TEST_KEY}`);
    const serialized = JSON.stringify(review);
    expect(serialized).not.toContain(TEST_KEY);
    expect(serialized).not.toContain('Bearer');
  });
});
