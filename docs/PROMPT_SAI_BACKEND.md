# PROMPT FOR SAI TANMAYA — BACKEND ONLY (paste into OpenCode on Sai's machine)

You are building the **BACKEND ONLY** of **BriefReady** for the **XH-1 Hackathon — Round 2 (The Build)**.

## 1. Who you are building for and the team split (STRICT BOUNDARIES)

- **Team:** `HOGWARTS_COD3RS` — KIIT University, 3rd-year BTech CS.
- **Member 1 — Sai Tanmaya Nayak** (GitHub: `https://github.com/Tanmaya-Nayak`) — **BACKEND OWNER.**
  - Skills: Next.js, TypeScript, Node.js, rules engines, API integration, Zod validation, testing, Vercel deployment.
  - Owns: requirements/schema, rules engine, quote verification/label logic, AI adapter (Gemini), API routes, reply-merge backend logic, backend unit tests, deployment configuration.
- **Member 2 — Sagnik Mukherjee** (GitHub: `https://github.com/sagnikmukherjeecode`) — **UI/UX OWNER.**
  - Skills: React, Tailwind CSS, UI/UX, wireframing, user research, accessibility testing, technical documentation.
  - **Sagnik is building ALL frontend UI/UX separately** (on his own setup) against the API routes and TypeScript types you expose here.

### STRICT FILE OWNERSHIP — DO NOT TOUCH SAGNIK'S FILES
You MAY create and edit ONLY:
- `web/` scaffold config files: `package.json`, `tsconfig.json`, `next.config.*`, `postcss.config.*`, Tailwind config (v4 or v3 — use whatever current Next.js scaffold sets up cleanly), `vitest.config.ts`, `.gitignore`, `.env.example`, `README.md` inside `web/`.
- `web/src/app/layout.tsx` and `web/src/app/page.tsx` **ONLY for initial minimal scaffold so `npm run build` succeeds**:
  - `layout.tsx`: minimal clean `<html lang="en"><body>{children}</body></html>` importing `./globals.css` with basic metadata (`title: 'BriefReady'`, `description: 'Turn a messy request into a clear brief. No assumptions shown as facts.'`).
  - `globals.css`: minimal Tailwind import (Sagnik will restyle).
  - `page.tsx`: a simple plain placeholder saying BriefReady API is ready (mention `/api/review` and `/api/reply-update`) — **add an HTML/JS comment: `{/* PLACEHOLDER ONLY — Sagnik Mukherjee owns and replaces this file with full UI/UX */}`**.
- Backend code (you own 100% of these):
  - `web/src/lib/schema.ts`, `web/src/lib/normalize.ts`, `web/src/lib/vagueTerms.ts`, `web/src/lib/rulesEngine.ts`, `web/src/lib/verifier.ts`, `web/src/lib/aiAdapter.ts`, `web/src/lib/builders.ts`, `web/src/lib/coverage.ts`, `web/src/lib/replyMerge.ts`, `web/src/lib/pipeline.ts`, `web/src/lib/samples.ts`
  - `web/src/app/api/review/route.ts`
  - `web/src/app/api/reply-update/route.ts`
- Backend tests: `web/tests/backend/**` ONLY (never create/modify `web/tests/ui/**`).
- Docs you own: `docs/API_CONTRACT.md` (exact contract in Section 4 — keep verbatim), `docs/ROUND2_BACKEND_REPORT.md` (backend report for final submission merge).

**NEVER build Sagnik's UI components, highlighting components, modals, Tailwind card layouts, or client-reply diff components.** Do not create `web/src/components/**`. Backend JSON quality + test coverage + clear contract is your job.

## 2. Context files & repo rules

- Repo path: `/home/xstream/Learn_Coding/Xstream_Hackathon/XH-1`
- **READ FIRST:** `docs/BriefReady_Round1.pdf` (or `README.md`), `BriefReady_Problem_Statement.docx.pdf`, and `docs/ROUND2_BUILD_PROMPT.md` (Sections 4–7 have the full rules/pipeline/AI adapter spec — follow them, except ignore UI-building tasks there since Sagnik owns UI).
- Preserve Round 1 files (`docs/BriefReady_Round1.*`, `BriefReady_Problem_Statement.docx.pdf`, `pyproject.toml`, `uv.lock`, `Containerfile`, root `README.md` Round 1 content).
- Build Next.js in `web/` subfolder (App Router, TypeScript strict, Tailwind, Zod, Vitest, Node runtime route handlers `export const runtime = 'nodejs'`).
- This folder is **not yet a git repo**: run `git init` at repo root, ensure root `.gitignore` ignores `web/node_modules/`, `web/.next/`, `web/.env.local`, `.env*`, `*.key`, `__pycache__/`, `.venv/`, `*.tsbuildinfo`. Commit your scaffold + backend on `main` with clean messages. Set local git user if needed to `Tanmaya-Nayak` / Sai's existing global identity (already configured globally — do not overwrite someone else's identity). Do NOT `git push` without asking the user first.
- **Honesty rules:** never fabricate research/interview/survey results, test numbers, or URLs. Only claim what tests/builds actually pass.

## 3. How Round 2 is scored — what your backend must deliver for these

- **Core workflow end-to-end (30 pts):** your API routes must be so reliable that Sagnik's UI never hits a broken middle — AI failures, 429/503s, timeouts, and malformed LLM outputs MUST return HTTP `200` with a complete rules-only `ReviewResult` and `meta.warning` (never HTTP 500).
- **Technical depth & reliability (25 pts):** deterministic rules + native `json_schema` Gemini extraction + Zod + normalized-whitespace quote verification + rules override for negation/vague/conflict + dedupe + pure deterministic builders. Clean, well-typed, tested.
- **Progress against plan (20 pts):** keep Round 1 hybrid architecture (rules + bounded LLM + verification gate + rules-only fallback) and F1–F8 backend logic. Document the Groq→Gemini change with verified test evidence (Section 8 below).
- **The three improvements (15 pts) — backend share:**
  - Improvement 1 (Evidence highlighting): backend supplies exact verified `quote` strings that are guaranteed substrings of `originalText` for every Confirmed/Unclear point (`quote: null` for Missing) and never puts unverified quotes in `points` — this is what makes Sagnik's `<mark>` highlighting 100% reliable.
  - Improvement 2 (Client reply update): implement the full `/api/reply-update` backend (extraction from reply, verification against reply text, merge with existing points, before/after `changes`, `changeTrail`, updated `review` and before/after coverage) so Sagnik only has to render the JSON.
  - Improvement 3 (Coverage scorecard): implement `coverage` (7 categories, covered/unclear/missing + plain reasons) computed from verified items, plus before/after coverage in reply update.

## 4. SHARED API CONTRACT (VERBATIM — MUST MATCH `docs/API_CONTRACT.md` EXACTLY)

Sagnik's UI is being built against this exact contract at the same time. **Do not rename fields, change types, or change routes.** Export all these types and their Zod schemas from `web/src/lib/schema.ts` so Sagnik can `import type { ReviewResult, ReviewPoint } from '@/lib/schema'`.

```ts
export type Label = 'Confirmed' | 'Unclear' | 'Missing';
export type Category =
  | 'deliverable' | 'feature' | 'constraint' | 'date'
  | 'budget' | 'responsibility' | 'done_criteria' | 'other';
export type MissingFieldKey =
  | 'pages' | 'features' | 'deadline' | 'budget'
  | 'content_owner' | 'done_criteria' | 'hosting_domain';

export interface ReviewPoint {
  id: string;
  point: string;
  category: Category;
  label: Label;
  quote: string | null;        // verbatim substring of source text for Confirmed/Unclear; MUST be null for Missing
  reason: string;
  source: 'ai' | 'rules';
  fieldKey?: MissingFieldKey;
  quoteSource?: 'original' | 'reply'; // where quote comes from ('original' default; 'reply' if confirmed/updated from reply text)
}

export interface ManualReviewItem {
  id: string;
  point: string;
  attemptedQuote: string | null;
  reason: string;
}

export interface VagueTerm { phrase: string; quote: string; reason: string; }
export interface QuestionItem { question: string; priority: number; blocks: string; }
export interface CoverageItem {
  key: string;
  label: string;
  status: 'covered' | 'unclear' | 'missing';
  reason: string;
}

export interface ReviewResult {
  originalText: string;        // exact original request unchanged (UI uses it for quote highlighting)
  points: ReviewPoint[];
  needsManualReview: ManualReviewItem[]; // UNLABELED — UI must NOT show Confirmed/Unclear/Missing badges on these
  vagueTerms: VagueTerm[];
  summaryCounts: { confirmed: number; unclear: number; missing: number; vague: number; needsReview: number };
  brief: {
    summary: string;
    confirmed: string[];       // ONLY from Confirmed points
    toBeConfirmed: string[];   // Missing + unresolved Unclear item labels (never stated as fact)
  };
  checklist: { id: string; text: string; confirmed: boolean }[]; // confirmed:true ONLY from Confirmed; confirmed:false = show 'To be confirmed'
  questions: QuestionItem[];   // sorted by priority ascending (1 = highest)
  coverage: { covered: number; total: number; categories: CoverageItem[] }; // total = 7, covered = count of 'covered'
  meta: {
    modeRequested: 'ai' | 'rules-only';
    modeUsed: 'ai' | 'rules-only-fallback' | 'rules-only';
    modelUsed?: string;        // e.g. 'gemini-2.5-flash' or 'gemini-3.1-flash-lite'
    warning?: string;          // human-readable notice to show as banner when present
    languageWarning?: boolean; // UI shows 'Language support may be limited. Quotes remain original.'
    lengthWarning?: boolean;   // true when input > 6000 chars
    processingMs: number;
  };
}

export interface FieldChange {
  fieldKey: string;
  label: string;               // plain label e.g. 'Deadline / launch date'
  beforeLabel: Label;
  afterLabel: Label;
  beforeText: string;
  afterText: string;           // use 'To be confirmed' when unresolved
  status: 'newly_confirmed' | 'updated' | 'still_to_confirm' | 'unchanged' | 'now_unclear';
}

export interface ReplyUpdateResult {
  review: ReviewResult;        // full updated ReviewResult (review.originalText stays the ORIGINAL request!)
  beforeCoverage: { covered: number; total: number };
  afterCoverage: { covered: number; total: number };
  changes: FieldChange[];      // one entry per tracked category (7 rows) for the Before/After table
  changeTrail: string[];       // human-readable log lines e.g. 'Deadline: Missing → Confirmed ("by 20 Feb 2027")'
  replyNeedsManualReview: ManualReviewItem[]; // unverified quotes from reply (never merged into Confirmed)
}
```

### Endpoint 1: `POST /api/review`
- **Request JSON:** `{ "text": string, "mode": "ai" | "rules-only" }` (`mode` optional, default `'ai'`).
- **Validation errors (HTTP 400 JSON `{ "error": string }`):**
  - empty/whitespace `text` → `{ "error": "Paste a project request to review." }`
  - `text.length > 8000` → `{ "error": "Request is too long (max 8,000 characters). Please trim and try again." }`
  - malformed JSON / wrong types → `{ "error": "Invalid request body." }`
- **Success:** HTTP `200`, body = `ReviewResult` (conforms to Zod `reviewResultSchema`). Even on AI failure, returns HTTP `200` with `meta.modeUsed: "rules-only-fallback"` and `meta.warning`.

### Endpoint 2: `POST /api/reply-update`
- **Request JSON:** `{ "originalText": string, "replyText": string, "currentPoints"?: ReviewPoint[], "mode"?: "ai" | "rules-only" }`
  - `currentPoints` is optional: Sagnik's UI passes current `result.points` (so user label edits are respected). If omitted, compute baseline from `originalText` (rules-only baseline is fine if AI not called twice — document behavior: if `currentPoints` omitted, run `runReview({ text: originalText, mode })` for baseline).
- **Validation errors (HTTP 400 JSON `{ "error": string }`):**
  - empty `replyText` → `{ "error": "Paste the client's reply to update the brief." }`
  - empty `originalText` → `{ "error": "Paste a project request to review." }`
  - `originalText.length > 8000` or `replyText.length > 8000` → HTTP 400 clear length error.
- **Success:** HTTP `200`, body = `ReplyUpdateResult` (conforms to Zod `replyUpdateResultSchema`).

### `web/src/lib/samples.ts` exports (shared with UI — export `SAMPLES` constant)
Export `SAMPLES` (array of `{ id: string; label: string; text: string }`) and `SAMPLE_REPLY` (`{ label: string; text: string }`) with these exact fixtures so Sagnik's UI imports the exact same samples (`import { SAMPLES, SAMPLE_REPLY } from '@/lib/samples'`):
- `SAMPLES`:
  1. `{ id: 'bakery', label: 'Sample: Bakery (vague)', text: "Hi! Can you build a modern website for my bakery quickly? I need it to look nice and work on phones. Budget is small. Let me know." }`
  2. `{ id: 'negation', label: 'Sample: Negation & dates', text: "Need a 5-page portfolio site, no e-commerce. I will provide all text and logo. Must launch by 12 May. Make it clean and modern." }`
  3. `{ id: 'contradiction', label: 'Sample: Contradiction', text: "Build a booking app for my salon. Launch by Friday, no rush though. Budget around $500-$800. Make it simple and user-friendly." }`
  4. `{ id: 'detailed', label: 'Sample: Detailed brief', text: "We need a 6-page website for our accounting firm (Home, Services, About, Pricing, Blog, Contact). Features: contact form, appointment booking, and FAQ section. Must launch by 15 Feb 2027. Budget is $2,000-$2,500 USD. I will provide logo and all text by 20 Jan. Hosting and domain are already on our Cloudflare account — you handle setup. We expect 2 rounds of revisions and sign-off when all pages match the approved design." }`
- `SAMPLE_REPLY`:
  `{ label: 'Sample: Client reply', text: "Thanks! We want 4 pages: Home, Menu, About and Contact. Please include a contact form and a menu download — no online ordering. Launch date is 20 Feb 2027. Our budget is $1,200 USD. I will provide the logo, photos and all text by next Monday. We need 2 rounds of revisions and will approve when the pages match the Figma mockup. For hosting, we already have a domain and hosting account you can use." }`

## 5. `GEMINI_API_KEY` + Gemini AI adapter spec (exact — tested settings)

- Read `process.env.GEMINI_API_KEY` **server-side only** in `aiAdapter.ts`. Never `NEXT_PUBLIC_`, never log it, never return it in API responses, never hardcode.
- Create `web/.env.example` with `GEMINI_API_KEY=YOUR_GOOGLE_AI_STUDIO_KEY_HERE` (never write the real key into `.env.example`). Ensure `.env.local` is git-ignored.
- Base URL: `https://generativelanguage.googleapis.com/v1beta/openai`
- Endpoint: `POST https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`
- Headers: `{ 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + process.env.GEMINI_API_KEY }`
- Timeout: **15s** per attempt via `AbortController`.
- Primary model: **`gemini-2.5-flash`** with `"reasoning_effort": "low"`, `"temperature": 0`, `"max_tokens": 3000`.
- Fallback model: **`gemini-3.1-flash-lite`** with `"temperature": 0`, `"max_tokens": 3000` (**do NOT send `reasoning_effort`** on this model).
- `response_format`:
  ```json
  { "type": "json_schema", "json_schema": { "name": "stated_points", "strict": true, "schema": { "type": "object", "additionalProperties": false, "required": ["items"], "properties": { "items": { "type": "array", "items": { "type": "object", "additionalProperties": false, "required": ["point", "category", "candidateLabel", "quote", "reason", "fieldKey"], "properties": { "point": { "type": "string" }, "category": { "type": "string", "enum": ["deliverable", "feature", "constraint", "date", "budget", "responsibility", "done_criteria", "other"] }, "candidateLabel": { "type": "string", "enum": ["Confirmed", "Unclear"] }, "quote": { "type": "string" }, "reason": { "type": "string" }, "fieldKey": { "type": "string", "enum": ["pages", "features", "deadline", "budget", "content_owner", "done_criteria", "hosting_domain", "none"] } } } } } } } }
  ```
  (Build this object in TS typed cleanly; convert `"none"` fieldKey to `undefined`.)
- System prompt rules:
  - Use ONLY the provided text; never invent facts.
  - Extract explicitly stated deliverables, features, constraints, dates, budgets, responsibilities as `candidateLabel: 'Confirmed'`. Negations (`no e-commerce`, `without a blog`) are `'Confirmed'` with `category: 'constraint'` (never deliverable).
  - Vague/unquantified terms (`modern`, `look nice`, `quickly`, `ASAP`, `small budget`, `simple`, `user-friendly`, `high quality`) and contradictions (`by Friday` + `no rush`) → `candidateLabel: 'Unclear'`.
  - `quote` must be copied **character-for-character as a contiguous substring** of the input text — never add quote marks, never paraphrase, never use ellipses to join separate spans.
  - Do NOT output Missing items (rules compute Missing).
- Fallback chain inside orchestrator/adapter:
  1. `mode === 'ai'` and key present → try `gemini-2.5-flash`. On HTTP 429, 5xx, timeout/network error, invalid JSON, or Zod mismatch → immediately try `gemini-3.1-flash-lite` once.
  2. If fallback model also fails (or key missing) → return rules-only result with HTTP `200`, `meta.modeUsed: 'rules-only-fallback'`, `meta.modeRequested: 'ai'`, and `meta.warning` explaining fallback in plain English (no internal stack traces or key material).
  3. `mode === 'rules-only'` → skip LLM completely, `meta.modeUsed: 'rules-only'`, fast (<50ms).

## 6. Rules, verifier, builders & reply-merge requirements

Follow `docs/ROUND2_BUILD_PROMPT.md` Sections 5–8 for exact rules semantics — summarized non-negotiables:
- `normalize(s) = s.replace(/\s+/g, ' ').trim()`. Quote verifies iff `normalize(quote)` is non-empty and included in `normalize(sourceText)`.
- Failed quote (from LLM or reply extraction) → move to `needsManualReview` / `replyNeedsManualReview` with NO label — never keep in `points`, never in brief/checklist confirmed lists.
- Rules override on candidates even when LLM says Confirmed: quote containing curated vague terms → `Unclear`; negation → `Confirmed` constraint; conflict cues → `Unclear` with conflict explanation.
- 7 Missing categories computed deterministically by rules: `pages`, `features`, `deadline`, `budget`, `content_owner`, `done_criteria`, `hosting_domain` with plain labels and reasons. A category that has an Unclear mention (e.g. `budget` from `"Budget is small"`, `deadline` from `"quickly"`) is labeled **`Unclear`** (not duplicated as Missing), and STILL appears in `brief.toBeConfirmed` and unresolved checklist (`confirmed: false`). A category with a verified specific Confirmed statement is covered and NOT Missing.
- Brief uses ONLY Confirmed points; `toBeConfirmed` lists all Missing + unresolved Unclear items cleanly labeled (e.g. `"Number of pages — To be confirmed"` or plain item strings — keep strings simple like `"Pages (To be confirmed)"` or item `point` names; keep consistent and clean for UI rendering).
- Questions: deterministic prioritized questions for Missing + Unclear categories (pages → features → deadline → budget → content_owner → done_criteria → hosting_domain priority order, only for unresolved categories, deduped, copy-ready strings, with `blocks` tags like `"blocks scope"`, `"blocks timeline"`, `"blocks feasibility"`, `"blocks delivery"`, `"blocks acceptance"`).
- Coverage: 7 categories; `covered` only when verified Confirmed item covers category; `unclear` when only Unclear item covers it; `missing` when Missing/unstated; plain-language `reason` on each; never claim project is "ready" (wording like `"All 7 tracked categories stated — still review quotes and open items"` if 7/7).
- Reply merge (`replyMerge.ts`):
  - Run extraction + verification on `replyText` (verified quotes against `replyText`, `quoteSource: 'reply'`, `source: 'ai'` or `'rules'`).
  - Match verified reply items to tracked categories via `fieldKey` / category inference (if LLM didn't tag `fieldKey` but quote/category clearly maps e.g. date → `deadline`, infer conservatively only when unambiguous).
  - For each of the 7 tracked categories, compare baseline (`currentPoints` if passed, else baseline review) vs after merge:
    - Reply item has specific verified non-vague statement and is `Confirmed` → category becomes `Confirmed` (`newly_confirmed` if was Missing/Unclear, `updated` if was Confirmed with different value/quote, `unchanged` if same quote).
    - Reply item is vague/Unclear (`"soon"`, `"small"`) → category becomes/remains `Unclear` (`now_unclear` if was Confirmed and now contradicted/softened — safer: if reply conflicts with existing Confirmed value with two different specific values, flag `Unclear (conflicting)`! Keep simple: if was Missing/Unclear and reply vague → stays `Unclear` / `still_to_confirm`).
    - Reply contains negation (`"no online ordering"`) → add Confirmed `constraint` point with verified quote from reply (`quoteSource: 'reply'`), and remove/mark-superseded matching positive deliverable/feature (log in `changeTrail`, e.g. `Removed feature "online ordering" (client reply: "no online ordering")`).
    - No new info for category → carry forward existing item unchanged (`unchanged` if Confirmed, `still_to_confirm` if Missing/Unclear; `afterText` = `'To be confirmed'` when label is Missing or unresolved Unclear).
  - Rebuild `review` (brief, checklist, questions, summaryCounts, coverage) from merged points using the same builders — never hand-edit brief inconsistently with `points`.
  - Fill `changes` (all 7 categories with `beforeLabel`, `afterLabel`, `beforeText`, `afterText`, `status`) and `changeTrail` (human-readable strings for every changed field + manual-review notes).

## 7. Required backend tests (`web/tests/backend/**`, Vitest) — must all pass

Write thorough Vitest tests (≥35 assertions across files) and RUN them:
1. `rules.test.ts` — negation → Confirmed constraint not deliverable; explicit date `"by 12 May"` → Confirmed not Missing; vague `"quickly"`/`"Budget is small"` → Unclear not Confirmed; contradiction (`"by Friday"` + `"no rush"`) → Unclear; curated vague list ≥90% detected with exact trigger quote; explicit `5-page` + `I will provide...` Confirmed with exact quotes.
2. `verifier.test.ts` — failed quote moved to `needsManualReview` (not `points`, not `brief.confirmed`, not confirmed checklist); quote with added outer quotes fails exact verification; whitespace/newline differences still match via normalization; Missing items always `quote === null`; 0 Missing/needsManualReview in confirmed brief across all 4 `SAMPLES` (100% quote validity invariant on all points).
3. `pipeline.test.ts` — bakery sample result matches expected shape (Confirmed has bakery website & mobile-friendly; `toBeConfirmed` non-empty; `summaryCounts` equal actual array counts; questions sorted by priority; coverage has 7 categories). Non-English/mixed sample sets `languageWarning` or still returns valid schema. Over-8000 rejected at route/schema level.
4. `aiAdapter.test.ts` — mock `global.fetch` with `vi.stubGlobal`:
   - primary 503 → fallback `gemini-3.1-flash-lite` succeeds (`modelUsed: 'gemini-3.1-flash-lite'`, `modeUsed: 'ai'`).
   - both 429 → `modeUsed: 'rules-only-fallback'`, warning set, full valid `ReviewResult`, HTTP layer returns 200.
   - missing `GEMINI_API_KEY` → fallback without calling fetch, no throw.
   - LLM returns garbage text / wrong schema on primary → fallback or rules-only fallback cleanly.
   - Assert `Authorization` header is `Bearer ${process.env.GEMINI_API_KEY}` and serialized `ReviewResult` does NOT contain the key string.
5. `replyMerge.test.ts` — from bakery baseline (`runReview` with `mode: 'rules-only'` or mocked AI), apply `SAMPLE_REPLY.text` with mocked AI or rules → pages/deadline/budget become Confirmed with `quoteSource: 'reply'` and quotes verified against `SAMPLE_REPLY.text`; `no online ordering` becomes Confirmed constraint not feature; `review.originalText` still equals bakery original; `changes` has 7 entries with correct `status` transitions; `changeTrail` non-empty; `beforeCoverage.covered < afterCoverage.covered`. Vague reply `"Do it soon, budget small."` does NOT create new Confirmed facts from reply. Reply with unverified LLM quote (mock fetch) puts item in `replyNeedsManualReview` and never in Confirmed.

## 8. Docs to write (backend-owned only)

1. `docs/API_CONTRACT.md` — copy Section 4 of this prompt **verbatim** (types, both endpoints, request/response examples with real JSON captured from running routes via `curl`), plus a short “How Sagnik's UI calls this” section:
   - Example `fetch('/api/review', ...)` and `fetch('/api/reply-update', ...)` code snippets.
   - Note that UI derives displayed Confirmed/Unclear/Missing lists and live counts from its current `points` state when the user edits labels client-side, and initializes editable brief/checklist text from `brief`/`checklist` on new review.
   - Note `quoteSource === 'original'` quotes exist in `review.originalText` (highlight there); `quoteSource === 'reply'` quotes exist in the pasted reply text (badge them `"From client reply"` and don't try to highlight in original panel).
   - Note typical response times (rules-only <0.1s, AI ~3–8s, worst-case fallback up to ~30s) so Sagnik sets proper loading states.
2. `docs/ROUND2_BACKEND_REPORT.md` — ready-to-merge backend inputs for final submission (leave Vercel URL out / placeholder):
   - **Features completed (backend)** — verified list + honest partial items if any, mapped to F1–F8 + backend share of the 3 improvements.
   - **Technology and implementation details (backend)** — Node/Next.js route handlers, TypeScript, Zod schemas, Gemini OpenAI-compatible API with `response_format` `json_schema` (`gemini-2.5-flash` + `gemini-3.1-flash-lite`), `temperature: 0`, timeouts, fallback chain, `GEMINI_API_KEY` server-only handling, verification algorithm, deterministic builders, reply-merge algorithm, real test results (exact test files & assertion/test counts from Vitest run).
   - **Changes from original proposal (backend explanation, ready to paste ~200 words)** — explain Groq `openai/gpt-oss-20b` → Google AI Studio `gemini-2.5-flash` (+ `gemini-3.1-flash-lite` fallback) with verified reasons: Round 1 said “availability to confirm before enabling”; `gpt-oss-20b` no longer served on team's Groq account; candidate tests showed `gpt-oss-20b` wrapped quotes in extra quote marks (0/5 verbatim match on negation test), labeled `"simple and user-friendly"` Confirmed and skipped Missing categories; Groq's available `qwen/qwen3.8-27b` hit Groq Free's 1,000 output-tokens/min limit on a single ~922-token response (429 on next paste) + 100 RPD cap, returned string `"None"` and mis-tagged Missing categories, and had no ZDR route. Gemini supports native strict `json_schema`, ~2.3–5s, higher token headroom, direct key without relay, and keeps Round 1 hybrid + verifier + rules-only fallback unchanged. Also note refinement: rules compute Missing categories (Round 1 Section 4 Missing-category check) while LLM extracts stated Confirmed/Unclear candidates only.
   - **Draft certificate role lines for Sai (drafts to personalize in his own words)** — 3 short options (~120–160 chars each), plus note to keep only what matches real git commits.

## 9. Execution order & finish line

1. Scaffold `web/` (Next.js + TS + Tailwind + Zod + Vitest). Confirm `npm run build` works on placeholder page. Write `schema.ts` + `samples.ts` first so types are frozen and pushed/committed early (`git init`, initial commit).
2. Implement rules, normalizer, verifier, builders, coverage → write & pass `rules.test.ts` and `verifier.test.ts`.
3. Implement `aiAdapter.ts`, `pipeline.ts`, `replyMerge.ts`, both API routes → write & pass `aiAdapter.test.ts`, `replyMerge.test.ts`, `pipeline.test.ts`.
4. Run `npx tsc --noEmit` and `npm run build` — 0 errors.
5. Start production server (`npm run build && npm run start` on a free port in background) and run real `curl` smoke tests:
   - `POST /api/review` with bakery sample `mode: "rules-only"` → HTTP 200, verify `quote` values exist in text with a small script.
   - `POST /api/review` with bakery sample `mode: "ai"` (if `GEMINI_API_KEY` present in env — read from `~/.config/opencode/google.key` only to export into the background shell env for the test, NEVER write it into code or commit) → verify HTTP 200 and check whether `modeUsed` is `'ai'` or fallback; report actual result.
   - `POST /api/reply-update` with `SAMPLE_REPLY` → HTTP 200, `changes` and `changeTrail` populated, verify JSON parses and conforms to `replyUpdateResultSchema`.
   - Empty text → HTTP 400 with exact error string. Kill background server when done.
6. Write `docs/API_CONTRACT.md` and `docs/ROUND2_BACKEND_REPORT.md`. Commit backend on `main` (check `git status` — `.env.local` MUST NOT be committed; run `git grep "AIza"` → 0 matches).
7. Final message to user: report real test counts, build status, curl smoke results (AI mode real status vs fallback), exact list of committed files, and exact commands to push to GitHub and share with Sagnik (so Sagnik pulls and builds UI against `docs/API_CONTRACT.md`).
