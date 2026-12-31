/**
 * BriefReady — shared contract (backend-owned, see docs/API_CONTRACT.md).
 *
 * These types and Zod schemas are the SINGLE source of truth for both the
 * API routes and Sagnik's UI. Do not rename fields, change types, or change
 * routes without updating docs/API_CONTRACT.md and coordinating with UI.
 */
import { z } from 'zod';

// ---------------------------------------------------------------- primitives

export const labelSchema = z.enum(['Confirmed', 'Unclear', 'Missing']);
export type Label = z.infer<typeof labelSchema>;

export const categorySchema = z.enum([
  'deliverable',
  'feature',
  'constraint',
  'date',
  'budget',
  'responsibility',
  'done_criteria',
  'other',
]);
export type Category = z.infer<typeof categorySchema>;

export const missingFieldKeySchema = z.enum([
  'pages',
  'features',
  'deadline',
  'budget',
  'content_owner',
  'done_criteria',
  'hosting_domain',
]);
export type MissingFieldKey = z.infer<typeof missingFieldKeySchema>;

export const reviewModeSchema = z.enum(['ai', 'rules-only', 'local']);
export type ReviewMode = z.infer<typeof reviewModeSchema>;

// ---------------------------------------------------------------- core shapes

export const reviewPointSchema = z.object({
  id: z.string(),
  point: z.string(),
  category: categorySchema,
  label: labelSchema,
  /** Verbatim substring of the source text for Confirmed/Unclear; MUST be null for Missing. */
  quote: z.string().nullable(),
  reason: z.string(),
  source: z.enum(['ai', 'rules']),
  fieldKey: missingFieldKeySchema.optional(),
  /** Where the quote comes from: 'original' (default) or 'reply' (client reply text). */
  quoteSource: z.enum(['original', 'reply']).optional(),
});
export type ReviewPoint = z.infer<typeof reviewPointSchema>;

export const manualReviewItemSchema = z.object({
  id: z.string(),
  point: z.string(),
  attemptedQuote: z.string().nullable(),
  reason: z.string(),
});
export type ManualReviewItem = z.infer<typeof manualReviewItemSchema>;

export const vagueTermSchema = z.object({
  phrase: z.string(),
  quote: z.string(),
  reason: z.string(),
});
export type VagueTerm = z.infer<typeof vagueTermSchema>;

export const questionItemSchema = z.object({
  question: z.string(),
  priority: z.number(),
  blocks: z.string(),
});
export type QuestionItem = z.infer<typeof questionItemSchema>;

export const coverageItemSchema = z.object({
  key: z.string(),
  label: z.string(),
  status: z.enum(['covered', 'unclear', 'missing']),
  reason: z.string(),
});
export type CoverageItem = z.infer<typeof coverageItemSchema>;

export const reviewResultMetaSchema = z.object({
  modeRequested: reviewModeSchema,
  modeUsed: z.enum(['ai', 'rules-only-fallback', 'rules-only']),
  modelUsed: z.string().optional(),
  /** Human-readable notice to show as a banner when present. */
  warning: z.string().optional(),
  languageWarning: z.boolean().optional(),
  /** True when input > 6000 characters. */
  lengthWarning: z.boolean().optional(),
  processingMs: z.number(),
});

export const reviewResultSchema = z.object({
  /** Exact original request unchanged (UI uses it for quote highlighting). */
  originalText: z.string(),
  points: z.array(reviewPointSchema),
  /** UNLABELED — UI must NOT show Confirmed/Unclear/Missing badges on these. */
  needsManualReview: z.array(manualReviewItemSchema),
  vagueTerms: z.array(vagueTermSchema),
  summaryCounts: z.object({
    confirmed: z.number(),
    unclear: z.number(),
    missing: z.number(),
    vague: z.number(),
    needsReview: z.number(),
  }),
  brief: z.object({
    summary: z.string(),
    /** ONLY from Confirmed points. */
    confirmed: z.array(z.string()),
    /** Missing + unresolved Unclear item labels (never stated as fact). */
    toBeConfirmed: z.array(z.string()),
  }),
  /** confirmed:true ONLY from Confirmed points; confirmed:false = "To be confirmed". */
  checklist: z.array(
    z.object({
      id: z.string(),
      text: z.string(),
      confirmed: z.boolean(),
    }),
  ),
  /** Sorted by priority ascending (1 = highest). */
  questions: z.array(questionItemSchema),
  /** total = 7, covered = count of 'covered' categories. */
  coverage: z.object({
    covered: z.number(),
    total: z.number(),
    categories: z.array(coverageItemSchema),
  }),
  meta: reviewResultMetaSchema,
});
export type ReviewResult = z.infer<typeof reviewResultSchema>;

// ---------------------------------------------------------------- reply update

export const fieldChangeSchema = z.object({
  fieldKey: z.string(),
  /** Plain label, e.g. 'Deadline / launch date'. */
  label: z.string(),
  beforeLabel: labelSchema,
  afterLabel: labelSchema,
  beforeText: z.string(),
  /** 'To be confirmed' when unresolved. */
  afterText: z.string(),
  status: z.enum([
    'newly_confirmed',
    'updated',
    'still_to_confirm',
    'unchanged',
    'now_unclear',
  ]),
});
export type FieldChange = z.infer<typeof fieldChangeSchema>;

export const replyUpdateResultSchema = z.object({
  /** Full updated ReviewResult (review.originalText stays the ORIGINAL request!). */
  review: reviewResultSchema,
  beforeCoverage: z.object({ covered: z.number(), total: z.number() }),
  afterCoverage: z.object({ covered: z.number(), total: z.number() }),
  /** One entry per tracked category (7 rows) for the Before/After table. */
  changes: z.array(fieldChangeSchema),
  /** Human-readable log lines, e.g. 'Deadline: Missing → Confirmed ("by 20 Feb 2027")'. */
  changeTrail: z.array(z.string()),
  /** Unverified quotes from the reply (never merged into Confirmed). */
  replyNeedsManualReview: z.array(manualReviewItemSchema),
});
export type ReplyUpdateResult = z.infer<typeof replyUpdateResultSchema>;

// ---------------------------------------------------------------- request bodies

export const reviewRequestSchema = z.object({
  text: z.string(),
  mode: reviewModeSchema.default('ai'),
  /** Local-mode candidates extracted on-device; re-verified server-side. */
  currentPoints: z.array(reviewPointSchema).default([]),
  /** Optional user-supplied Gemini API key (AI mode only; never logged or returned). */
  apiKey: z.string().trim().max(200).optional(),
});
export type ReviewRequest = z.infer<typeof reviewRequestSchema>;

export const replyUpdateRequestSchema = z.object({
  originalText: z.string(),
  replyText: z.string(),
  /** Current UI points (respects user label edits). Omitted → baseline from originalText. */
  currentPoints: z.array(reviewPointSchema).default([]),
  mode: reviewModeSchema.default('ai'),
  /** Optional user-supplied Gemini API key (AI mode only; never logged or returned). */
  apiKey: z.string().trim().max(200).optional(),
});
export type ReplyUpdateRequest = z.infer<typeof replyUpdateRequestSchema>;

// ---------------------------------------------------------------- LLM output (internal)

/**
 * Quote safety: the LLM occasionally returns the string "None"/"" instead of
 * omitting a quote. Preprocess those to null so a stated item with no usable
 * quote fails verification and routes to needsManualReview instead of
 * polluting points.
 */
const quoteSafety = z.preprocess(
  (v) =>
    typeof v === 'string' && ['none', ''].includes(v.trim().toLowerCase())
      ? null
      : v,
  z.string().nullable(),
);

/** One stated candidate extracted by the LLM (Confirmed or Unclear only — never Missing). */
export const llmStatedItemSchema = z.object({
  point: z.string(),
  category: categorySchema,
  candidateLabel: z.enum(['Confirmed', 'Unclear']),
  quote: quoteSafety,
  reason: z.string(),
  fieldKey: z
    .enum([
      'pages',
      'features',
      'deadline',
      'budget',
      'content_owner',
      'done_criteria',
      'hosting_domain',
      'none',
    ])
    .transform((v) => (v === 'none' ? undefined : (v as MissingFieldKey)))
    .optional(),
});
export type LlmStatedItem = z.infer<typeof llmStatedItemSchema>;

export const llmStatedItemsSchema = z.object({ items: z.array(llmStatedItemSchema) });
export type LlmStatedItems = z.infer<typeof llmStatedItemsSchema>;

/** Native strict JSON Schema sent as Gemini `response_format` (OpenAI-compatible endpoint). */
export const LLM_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['items'],
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['point', 'category', 'candidateLabel', 'quote', 'reason', 'fieldKey'],
        properties: {
          point: { type: 'string' },
          category: {
            type: 'string',
            enum: [
              'deliverable',
              'feature',
              'constraint',
              'date',
              'budget',
              'responsibility',
              'done_criteria',
              'other',
            ],
          },
          candidateLabel: { type: 'string', enum: ['Confirmed', 'Unclear'] },
          quote: { type: 'string' },
          reason: { type: 'string' },
          fieldKey: {
            type: 'string',
            enum: [
              'pages',
              'features',
              'deadline',
              'budget',
              'content_owner',
              'done_criteria',
              'hosting_domain',
              'none',
            ],
          },
        },
      },
    },
  },
} as const;
