/**
 * BriefReady — Gemini AI adapter (backend-owned, server-only).
 *
 * Google AI Studio via the OpenAI-compatible endpoint with native strict
 * `json_schema` structured outputs. Primary: gemini-2.5-flash
 * (reasoning_effort: low). Fallback: gemini-3.1-flash-lite (no
 * reasoning_effort). 15s AbortController timeout per attempt.
 *
 * The key is taken from the optional user-supplied key (request body) if
 * present, else process.env.GEMINI_API_KEY at call time; it is never logged,
 * never returned, and never appears in error messages.
 */
import {
  LLM_JSON_SCHEMA,
  llmStatedItemsSchema,
  type LlmStatedItem,
} from './schema';

const ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';
const PRIMARY_MODEL = 'gemini-2.5-flash';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';
const TIMEOUT_MS = 15_000;
const MAX_TOKENS = 3000;

export class AIFallbackError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AIFallbackError';
  }
}

export interface AiExtractionResult {
  items: LlmStatedItem[];
  modelUsed: string;
}

const SYSTEM_PROMPT = [
  "You are BriefReady's extraction assistant. Use ONLY the provided request text. Never invent facts, numbers, dates, or requirements that are not written.",
  "Extract every explicitly stated deliverable, feature, constraint, date, budget, and responsibility as candidateLabel='Confirmed'. Include negations ('no e-commerce', 'without a blog') as candidateLabel='Confirmed' with category='constraint'. Do not list negated things as deliverables.",
  "Mark vague terms or unquantified wishes ('modern', 'look nice', 'quickly', 'ASAP', 'small budget', 'simple', 'user-friendly', 'high quality') as candidateLabel='Unclear'. Mark contradictory statements ('by Friday' and 'no rush') as candidateLabel='Unclear' and explain the conflict in reason.",
  'For every item, copy quote EXACTLY character-for-character as a contiguous substring from the request text. Do NOT add quotation marks around the quote. Do NOT paraphrase, shorten with ellipses, or reorder words.',
  'Do NOT output Missing items — missing categories are handled separately by code. Only output items mentioned in the text.',
  "If fieldKey applies, pick one of pages/features/deadline/budget/content_owner/done_criteria/hosting_domain; otherwise use 'none'.",
].join(' ');

interface AttemptOptions {
  model: string;
  withReasoningEffort: boolean;
  text: string;
  apiKey: string;
}

async function callGemini(opts: AttemptOptions): Promise<LlmStatedItem[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const body: Record<string, unknown> = {
      model: opts.model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Request:\n"""\n${opts.text}\n"""` },
      ],
      temperature: 0,
      max_tokens: MAX_TOKENS,
      response_format: {
        type: 'json_schema',
        json_schema: { name: 'stated_points', strict: true, schema: LLM_JSON_SCHEMA },
      },
    };
    if (opts.withReasoningEffort) {
      body.reasoning_effort = 'low';
    }

    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${opts.apiKey}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!res.ok) {
      // HTTP 429 / 5xx / other — treat as failure, never expose details
      throw new Error(`HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || content.trim().length === 0) {
      throw new Error('empty content');
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(content);
    } catch {
      throw new Error('invalid JSON');
    }

    const parsed = llmStatedItemsSchema.safeParse(parsedJson);
    if (!parsed.success) {
      throw new Error('schema mismatch');
    }
    return parsed.data.items;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Extract stated Confirmed/Unclear candidate items from `text`.
 * `track` distinguishes the initial request from a client reply (quotes for a
 * reply are verified against the reply text by the caller).
 * Throws AIFallbackError when the key is missing or BOTH models fail — the
 * pipeline converts that into a rules-only fallback result (HTTP 200).
 */
export async function extractStatedPoints(
  text: string,
  _track: 'initial' | 'reply',
  apiKeyOverride?: string,
): Promise<AiExtractionResult> {
  const apiKey = apiKeyOverride?.trim() || process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new AIFallbackError(
      'AI key not configured — showing rules-only result. Review items manually.',
    );
  }

  // Attempt 1: primary model
  try {
    const items = await callGemini({
      model: PRIMARY_MODEL,
      withReasoningEffort: true,
      text,
      apiKey,
    });
    return { items, modelUsed: PRIMARY_MODEL };
  } catch {
    // Attempt 2: fallback model (immediately, once)
  }

  try {
    const items = await callGemini({
      model: FALLBACK_MODEL,
      withReasoningEffort: false,
      text,
      apiKey,
    });
    return { items, modelUsed: FALLBACK_MODEL };
  } catch {
    throw new AIFallbackError(
      'AI service unavailable or rate-limited — showing rules-only extraction. Please review items manually.',
    );
  }
}

export const AI_MODELS = { primary: PRIMARY_MODEL, fallback: FALLBACK_MODEL } as const;
