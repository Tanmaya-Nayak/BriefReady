# BriefReady — Round 2 Master Build Prompt (paste into OpenCode)

You are the lead full-stack engineer building **BriefReady** for **Round 2 (The Build)** of the XH-1 hackathon.

## 1. Non-negotiable context, team info, and integrity rules

- **Team name:** `HOGWARTS_COD3RS`
- **Official Round 2 build window:** 29 Dec 2026, 10:00 AM IST → 1 Jan 2027, 10:00 AM IST. (It is currently inside the build window — product code is allowed now.)
- **Repository root:** `/home/xstream/Learn_Coding/Xstream_Hackathon/XH-1`
- **Source of truth documents (READ THESE FIRST before writing code):**
  - `docs/BriefReady_Round1.pdf` (and `README.md`) — Round 1 plan: architecture, wireframe, labels, edge cases, stack, 3 named improvements, roles.
  - `BriefReady_Problem_Statement.docx.pdf` — official problem statement, submission requirements, and General Rules.
- **Preserve Round 1 artifacts:** Do NOT delete or rewrite `docs/BriefReady_Round1.pdf`, `docs/BriefReady_Round1.docx`, `BriefReady_Problem_Statement.docx.pdf`, `pyproject.toml`, `uv.lock`, `Containerfile`, or Round 1 history. Keep the planning workspace intact.
- **Build the Next.js product inside a `web/` subfolder** (`/home/xstream/Learn_Coding/Xstream_Hackathon/XH-1/web`) so Node and the Python planning workspace never collide. Deployment on Vercel will set **Root Directory = `web`**. Update the root `README.md` only to add clear links to `web/` (product), how to run it, and the Round 2 architecture/deployment/disclosure docs (keep Round 1 content intact below, or in `docs/`).

### Team & contribution details to put in README and submission/about docs
Use this exact information (never invent emails, awards, or results):

- **Team:** HOGWARTS_COD3RS — KIIT University, 3rd-year BTech CS.
- **Member 1 — Sai Tanmaya Nayak**
  - GitHub: `https://github.com/Tanmaya-Nayak`
  - Skills: Next.js, TypeScript, Node.js, rules engines, API integration, Zod validation, testing, Vercel deployment.
  - Round 2 ownership (matches Round 1 Section 9): extraction/verification/deploy lead — rules engine (vague terms, negation, contradictions, missing categories), quote verification & label logic, AI adapter integration, Zod schemas, API route, unit tests, deployment.
- **Member 2 — Sagnik Mukherjee**
  - GitHub: `https://github.com/sagnikmukherjeecode`
  - Skills: React, Tailwind CSS, UI/UX, wireframing, user research, accessibility testing, technical documentation.
  - Round 2 ownership (matches Round 1 Section 9): UI/research/testing/docs lead — Next.js/Tailwind UI from wireframe, editable brief/checklist/questions UX, evidence highlighting UI & keyboard accessibility, copy/edit states & clipboard fallback, usability/scenario testing, disclosures, documentation, demo script.
- **Product decisions:** shared by both (final call together). Both members must be able to explain extraction, labeling, and safety rules.
- **Honesty / General Rules compliance (critical):**
  - Never fabricate interview counts, survey results, user-test outcomes, or accuracy stats. Round 1 PDF explicitly says *“We will not claim interview or survey results until they are collected.”* Where research/15-request evaluation is still being collected, mark it honestly as “In progress” with the test harness ready (`npm run evaluate` or Vitest evaluation script over local JSON fixtures).
  - Disclose all significant AI assistance and external services (General Rule 7 & Submission Integrity): Google AI Studio models used in the product, AI coding assistance used during the build (OpenCode + AI models), libraries/frameworks, and any reused code/boilerplate (with links/licenses where applicable).
  - Each team member commits only their own work under their own git identity during the build window. Do not fabricate commits or backdate anything.

---

## 2. How Round 2 is scored — optimize every feature for this (100 points)

1. **The core workflow runs end to end — 30 points**
   - *“A judge opens your link and completes the main journey without being talked through it. Rough edges are expected this early; a broken middle is not.”*
   - A non-builder must open the deployed link → paste (or click a sample) → see Confirmed/Unclear/Missing + quotes + brief + checklist + questions → edit → click items to highlight quotes → paste a client reply and see what changed → copy outputs, **all working with zero dead buttons, zero blank screens, and zero unhandled errors**.
   - **Broken middle is forbidden:** if the LLM fails, times out, or rate-limits, the API still returns a complete, valid result (rules-only fallback + clear notice) and the UI keeps working. Never show a raw stack trace or crash the page.
2. **Technical depth and reliability — 25 points**
   - *“How well have you used what you chose? Do the integrations, data flows and AI components hold together under ordinary use?”*
   - Deterministic rules engine + strict Zod validation + normalized-whitespace quote verification + AI adapter with native JSON Schema output + timeout + automatic model fallback + rules-only fallback. Data flows cleanly through one typed pipeline shared by initial review, rules-only mode, and client reply update.
3. **Progress against the plan — 20 points**
   - *“How much of what Round 1 proposed is real rather than stubbed? Where you changed direction, is the change explained and is it the better call?”*
   - Implement F1–F8 from Round 1 for real (no stubs). Keep the exact Round 1 architecture (paste UI → AI adapter OR rules → rules checks + quote verification gate → brief/checklist/questions builder → edit/copy). **The ONE model/provider change (Groq `openai/gpt-oss-20b` → Google AI Studio Gemini) must be documented clearly with evidence** (see Section 10).
4. **The three improvements you named — 15 points**
   - *“Are the three you committed to for Round 3 substantial work on the product, or cosmetic changes chosen because they are easy to deliver?”*
   - The official Round 2 submission also requires: *“The three major improvements you will make in Round 3 — substantial work on the product, not cosmetic tweaks, and you are judged on delivering them.”*
   - Therefore do BOTH:
     (a) Build real working Round 2 versions of all three named improvements (**Evidence highlighting**, **Client reply update**, **Coverage scorecard**) to their **Round 2 targets** (Section 8) — sharing real state with the review/verifier, never fake static widgets.
     (b) Write a concrete, non-cosmetic **Round 3 commitment** for those exact three tracks (Section 11, item 7) describing **substantial work that is genuinely NOT already finished in Round 2** — because in Round 3 (3–6 Jan) you are judged on actually delivering them. Never list something already built in Round 2 as future Round 3 work, and never promise features the team cannot realistically deliver in 4 days.
5. **Usability so far — 10 points**
   - *“Can someone who did not build it find their way through the part that works? Polish is not expected yet; comprehensibility is.”*
   - Clean, readable layout matching the Round 1 wireframe, plain-language labels, helper text explaining Confirmed/Unclear/Missing in one line each, clear primary button (“Review brief”), obvious edit/copy actions, loading states, and accessible contrast/focus.

---

## 3. Tech stack & project setup (`web/`)

- **Framework:** Next.js (App Router, stable version) + React + TypeScript (strict mode).
- **Styling:** Tailwind CSS. Clean light theme, high contrast, responsive two-column layout on desktop and stacked on mobile.
- **Backend:** Next.js Route Handlers (`web/src/app/api/review/route.ts` and `web/src/app/api/reply-update/route.ts`), Node.js runtime (`export const runtime = 'nodejs'`), server-only LLM calls.
- **Validation:** Zod for every LLM response and API input/output boundary.
- **Testing:** Vitest for unit/integration tests of rules, verifier, builders, merge logic, and AI-adapter fallback behavior (mock fetch for failure cases). Add a Playwright smoke test if time allows, or a documented manual judge walkthrough script.
- **Deploy target:** Vercel Free Plan, Root Directory `web`, no database, no auth, no external integrations.
- Keep dependencies minimal and stable (e.g. `next`, `react`, `react-dom`, `zod`; dev: `typescript`, `tailwindcss`, `vitest`, `@types/react`, `@types/node`, `@types/react-dom`). Use Node's built-in `fetch` for LLM HTTP calls (no heavy SDK needed unless you prefer `openai` pointed at Google's OpenAI-compatible base URL — plain `fetch` is fewer moving parts).

---

## 4. `GEMINI_API_KEY` rules (VERY IMPORTANT)

- The server reads **`process.env.GEMINI_API_KEY`**.
- **Never** use `NEXT_PUBLIC_GEMINI_API_KEY`. **Never** expose the key to client components, API responses, logs, or error messages. **Never** hardcode a key value in source code or commit `.env.local`.
- Create `web/.env.example` containing only:
  `GEMINI_API_KEY=your_google_ai_studio_key_here`
- Ensure `.env.local`, `.env*.local`, `node_modules/`, `.next/`, and `.vercel` are in `.gitignore` (root and `web/`).
- In README and deployment docs, clearly state two setup steps:
  1. Local dev: create `web/.env.local` with `GEMINI_API_KEY=<your key>`.
  2. Vercel production: add `GEMINI_API_KEY` under **Vercel → Project → Settings → Environment Variables** (Production and Preview), then redeploy.
- If `process.env.GEMINI_API_KEY` is missing/empty at runtime: **do not crash and do not return HTTP 500.** Run rules-only extraction and return HTTP 200 with `meta.modeUsed: "rules-only-fallback"` and `meta.warning: "AI key not configured — showing rules-only result. Review items manually."`

---

## 5. Exact pipeline & shared data contract

Implement everything in `web/src/lib/` with clean, pure, unit-testable modules:

### File map (suggested — keep these responsibilities exact)
- `web/src/lib/schema.ts` — Zod schemas + inferred TypeScript types + LLM JSON Schema for `response_format`.
- `web/src/lib/vagueTerms.ts` — curated vague-term dictionary with plain reasons.
- `web/src/lib/normalize.ts` — whitespace normalization, case handling where appropriate, character-offset finder for verified quotes.
- `web/src/lib/rulesEngine.ts` — deterministic stated-item cues (vague, date, responsibility, negation, contradiction) + the **7 Missing-category checks**.
- `web/src/lib/verifier.ts` — quote verification gate, Zod validation, label assignment, failed-quote routing to `needsManualReview`, dedupe/merge of rules + AI candidates.
- `web/src/lib/aiAdapter.ts` — server-only Gemini client (`gemini-2.5-flash` → `gemini-3.1-flash-lite` → throws typed `AIFallbackError`).
- `web/src/lib/builders.ts` — deterministic brief builder, checklist builder, prioritized questions builder, vague-term summary.
- `web/src/lib/coverage.ts` — rules-based coverage scorecard with plain-language reasons.
- `web/src/lib/replyMerge.ts` — client-reply update: merge verified answers from reply into previous review, field diff, change trail, coverage before/after.
- `web/src/lib/pipeline.ts` — single orchestrator `runReview(input, options)` used by `/api/review`, and `runReplyUpdate(...)` used by `/api/reply-update`.
- `web/src/lib/samples.ts` — sample requests & sample client reply (for one-click judge demos, clearly labeled “Sample”).

### Types (use Zod equivalents in `schema.ts`)
- `Label = 'Confirmed' | 'Unclear' | 'Missing'`
- `Category = 'deliverable' | 'feature' | 'constraint' | 'date' | 'budget' | 'responsibility' | 'done_criteria' | 'other'`
- `MissingFieldKey = 'pages' | 'features' | 'deadline' | 'budget' | 'content_owner' | 'done_criteria' | 'hosting_domain'`
- `ReviewPoint`:
  - `id: string` (stable id, e.g. `p1`, `m-deadline`)
  - `point: string` (short plain-language description, e.g. `"Mobile-friendly website"`, `"Deadline"`)
  - `category: Category`
  - `label: Label`
  - `quote: string | null` (`string` for verified Confirmed/Unclear; **must be `null` for Missing**)
  - `reason: string` (plain reason — e.g. `"Vague term: no measurable design criteria"` or `"Not stated in the request → To be confirmed"`)
  - `source: 'ai' | 'rules'`
  - `fieldKey?: MissingFieldKey` (set for Missing items and stated items covering one of the 7 tracked categories)
  - `matchStatus?: 'verified' | 'edited-unverified'` (if user edits text/quote so quote no longer matches original, reflect honestly in UI)
- `ManualReviewItem` (**unlabeled — “Needs manual review”**):
  - `id: string`
  - `point: string`
  - `attemptedQuote: string | null`
  - `reason: string` (e.g. `"Quote could not be verified against the original request — removed from results"`)
- `VagueTerm`: `{ phrase: string; quote: string; reason: string }` (`quote` is exact matched phrase from original text)
- `QuestionItem`: `{ question: string; priority: number; blocks: string }` (`blocks` e.g. `"blocks scope"`, `"blocks timeline"`, `"blocks feasibility"`, `"blocks delivery"`, `"blocks acceptance"`)
- `CoverageItem`: `{ key: string; label: string; status: 'covered' | 'unclear' | 'missing'; reason: string }`
- `ReviewResult`:
  - `originalText: string`
  - `points: ReviewPoint[]`
  - `needsManualReview: ManualReviewItem[]` (NEVER given a Confirmed/Unclear/Missing label in UI)
  - `vagueTerms: VagueTerm[]`
  - `summaryCounts: { confirmed: number; unclear: number; missing: number; vague: number; needsReview: number }`
  - `brief: { summary: string; confirmed: string[]; toBeConfirmed: string[] }` (built ONLY from Confirmed points + unresolved field names)
  - `checklist: { id: string; text: string; confirmed: boolean }[]` (`confirmed: true` items only come from Confirmed points; unresolved shown separately as `To be confirmed`)
  - `questions: QuestionItem[]` (prioritized 1..N)
  - `coverage: { covered: number; total: number; categories: CoverageItem[] }`
  - `meta: { modeRequested: 'ai' | 'rules-only'; modeUsed: 'ai' | 'rules-only-fallback' | 'rules-only'; modelUsed?: string; warning?: string; languageWarning?: boolean; lengthWarning?: boolean; processingMs: number }`

### Pipeline order (`runReview`) — follow this exact order
1. **Validate input (server-side too):**
   - Trim check: if empty/whitespace → HTTP 400 with `{ error: 'Paste a project request to review.' }` (UI also blocks before calling API).
   - Limit 8,000 characters (`0/8000` counter in UI). If > 8,000, reject with a clear message asking to trim (or warn at >6,000 chars per plan and hard-cap at 8,000). Set `lengthWarning` when > 6,000.
   - Basic non-English script ratio check (e.g. heavy non-Latin characters) → set `meta.languageWarning = true` and show *“Language support may be limited. Quotes remain in the original language.”*
2. **Run deterministic rules pass on the original text (ALWAYS runs — in both AI mode and rules-only mode):**
   - Produce `vagueTerms` (exact trigger phrase + reason).
   - Produce rules-based candidate Confirmed/Unclear points for explicit cues (dates, responsibilities, negation constraints, contradictions, explicit deliverables/pages/budget numbers) with exact verified quotes from the original text.
   - Compute **all 7 Missing-category checks** (see Section 6). Missing items are generated by rules only — never ask the LLM to list Missing items.
3. **AI extraction (only when `modeRequested === 'ai'`):**
   - Call `aiAdapter.extractStatedPoints(originalText, track)` — track is `'initial'` or `'reply'` so quotes for a reply are verified against the reply text.
   - LLM returns **only stated candidate items** intended as Confirmed or Unclear, each with `point`, `category`, `candidateLabel` (`Confirmed` | `Unclear`), `quote` (exact verbatim substring, never wrapped in extra quotes), `reason`, and optional `fieldKey` if it clearly answers one of the 7 tracked categories.
   - On any AI failure/timeout/429/503/Zod failure → `aiAdapter` internally tries fallback model once; if both fail, orchestrator falls back to rules-only result with `meta.modeUsed = 'rules-only-fallback'` and a clear human-readable `meta.warning`. **Never throw a 500 to the client.**
4. **Verification gate (`verifier.ts`) — runs on EVERY candidate (AI and rules):**
   - Validate candidate shape with Zod (preprocess string `"None"`/`"none"`/`""` → `null` for quote safety).
   - **Quote verification:** normalize whitespace on both quote and source text (`text.replace(/\s+/g, ' ').trim()`). Also check case-insensitive exact phrase match only as fallback for locating offsets, but require the phrase words to appear contiguously in the original. If no match → **remove from `points` and push to `needsManualReview`** (no label, no fake highlight).
   - **Label assignment & rules override:**
     - Any item whose quote contains curated vague terms (`modern`, `simple`, `quickly`, `ASAP`, `nice`, `small budget`, etc.), or that rules flagged as vague/unclear, cannot be `Confirmed` → set `Unclear` with clear reason.
     - Negation phrases (`no X`, `not X`, `without X`, `don't need X`, `except X`) → `Confirmed` with `category: 'constraint'` (never `deliverable`).
     - Contradictory cues (e.g. two deadlines/budgets, or deadline + “no rush”/“whenever”) → `Unclear` (`reason` explains conflict, mentions both conflicting parts) with verified quote from the original.
     - Verified explicit non-vague statement → `Confirmed`.
   - **Merge/dedupe AI + rules items:** if AI and rules refer to the same statement/field (overlapping verified quote spans or same `fieldKey` + close text), merge into one item keeping verified quote and stricter label (`Unclear` beats `Confirmed` when vague/conflict is detected). Never duplicate “modern” three times.
5. **Missing-category resolution (deterministic — after merging stated items):**
   - A tracked Missing category is marked `Missing` **only if** no verified Confirmed or Unclear item covers that `fieldKey` (e.g. if `"by 12 May"` is verified as a Confirmed date covering `deadline`, do NOT also create a Missing `deadline` item; if only `"quickly"` is present, `deadline` is `Unclear` from `"quickly"` and optionally note timeline needs an exact date — follow the PDF rule: explicit dates Confirmed, vague “quickly/ASAP/soon” Unclear, and deadline remains `To be confirmed` in brief because it is not Confirmed!).
   - Every Missing item has `label: 'Missing'`, `quote: null`, `fieldKey` set, and UI displays **“To be confirmed”**.
6. **Deterministic builders (`builders.ts` & `coverage.ts`):**
   - `brief` built ONLY from `Confirmed` points. `toBeConfirmed` lists unresolved categories/items (Missing + open Unclear decisions labeled clearly as To be confirmed — never state Missing/Unclear as fact).
   - `checklist` confirmed items from `Confirmed` points only; unresolved checklist lines render unchecked with `— To be confirmed` and never count as confirmed scope.
   - `questions` generated from Missing + Unclear + conflicting items (template-based from category + reason so they always exist and are specific to gaps, e.g. `What pages do you need (e.g., Home, Menu, About, Contact)?`, `When do you need it live (specific date)? "Quickly" is unclear.`), prioritized by impact: scope/pages (1) → features (2) → deadline/timeline (3) → budget (4) → content ownership (5) → done criteria/revisions (6) → hosting/domain (7). Copy-ready one by one and all at once.

---

## 6. Exact Gemini AI Adapter specification

- Base URL: `https://generativelanguage.googleapis.com/v1beta/openai`
- Endpoint: `POST https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`
- Headers: `{ "Content-Type": "application/json", "Authorization": "Bearer " + process.env.GEMINI_API_KEY }`
- Timeout per attempt: **15 seconds** via `AbortController` (`setTimeout` + `controller.abort()`; clear timeout in `finally`).
- **Primary model:** `gemini-2.5-flash` with `"reasoning_effort": "low"` (tested working, ~2.5–5s).
- **Fallback model:** `gemini-3.1-flash-lite` (do NOT send `reasoning_effort` for this model).
- Request body shape:
  - `model`: model id
  - `messages`:
    - system prompt (below)
    - user message: `Request:\n"""\n<original request text>\n"""`
  - `temperature`: `0`
  - `max_tokens`: `3500` (output is only stated points — compact, fast)
  - `response_format`:
    `{ "type": "json_schema", "json_schema": { "name": "stated_points", "strict": true, "schema": <JSON Schema> } }`
- JSON Schema for `response_format` (strict subset — use `type: ["string", "null"]` only if needed; since all LLM items are stated candidates, `quote` is just `"type": "string"` in the LLM schema so `quote` is always a string!):
  - Root: `type: "object"`, `additionalProperties: false`, `required: ["items"]`, `properties.items` = `{ type: "array", items: { type: "object", additionalProperties: false, required: ["point","category","candidateLabel","quote","reason","fieldKey"], properties: { point: {type:"string"}, category: {type:"string", enum:[...8 categories]}, candidateLabel: {type:"string", enum:["Confirmed","Unclear"]}, quote: {type:"string"}, reason: {type:"string"}, fieldKey: {type:"string", enum:["pages","features","deadline","budget","content_owner","done_criteria","hosting_domain","none"]} } } }` (use `"none"` instead of null for `fieldKey` in LLM schema so strict mode has plain strings, map `"none"` → `undefined` in code).
- System prompt (use essentially verbatim):
  - “You are BriefReady's extraction assistant. Use ONLY the provided request text. Never invent facts, numbers, dates, or requirements that are not written.”
  - “Extract every explicitly stated deliverable, feature, constraint, date, budget, and responsibility. Include negations ('no e-commerce', 'without a blog') as candidateLabel='Confirmed' with category='constraint'. Do not list negated things as deliverables.”
  - “Mark vague terms or unquantified wishes ('modern', 'look nice', 'quickly', 'ASAP', 'small budget', 'simple', 'user-friendly', 'high quality') as candidateLabel='Unclear'. Mark contradictory statements ('by Friday' and 'no rush') as candidateLabel='Unclear' and explain the conflict in reason.”
  - “For every item, copy quote EXACTLY character-for-character as a contiguous substring from the request text. Do NOT add quotation marks around the quote. Do NOT paraphrase, shorten with ellipses, or reorder words.”
  - “Do NOT output Missing items — missing categories are handled separately by code. Only output items mentioned in the text.”
  - “If fieldKey applies, pick one of pages/features/deadline/budget/content_owner/done_criteria/hosting_domain; otherwise use 'none'.”
- Retry/fallback logic in `aiAdapter.ts`:
  - Attempt 1: `gemini-2.5-flash` (+ `reasoning_effort: 'low'`). Treat HTTP 429, 5xx, network/timeout errors, non-JSON content, empty items on non-trivial input, or Zod/schema mismatch as failure.
  - Attempt 2 (immediately): `gemini-3.1-flash-lite` with same payload minus `reasoning_effort`.
  - If both fail → return/throw typed failure that `pipeline.ts` converts to rules-only result with `modeUsed: 'rules-only-fallback'` and `meta.warning: 'AI service unavailable or rate-limited — showing rules-only extraction. Please review items manually.'`

---

## 7. Deterministic rules & the 7 Missing categories (must pass unit tests)

Curated vague terms (at least these — aim for ≥90% detection on a curated test set): `modern`, `simple`, `nice`, `look nice`, `high quality`, `user-friendly`, `clean`, `quickly`, `ASAP`, `as soon as possible`, `soon`, `small budget`, `low budget`, `budget-friendly`, `fast`, `easy`, `professional`, `sleek`, `intuitive`, `etc.`, `and so on`, `no rush` (as conflict signal when paired with deadline).

Rules cues to implement and test:
- **Dates/deadlines:** regex for explicit dates (`\b\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b`, `\b(Jan|...)\s+\d{1,2}\b`, ISO dates `\d{4}-\d{2}-\d{2}`, `by <date>`, `before <date>`, `launch by ...`) → Confirmed date candidate with exact quote. Vague timing (`quickly`, `ASAP`, `soon`, weekday-only like `by Friday` combined with `no rush` or alone) → Unclear candidate.
- **Responsibilities:** `I will provide...`, `we will provide...`, `you will...`, `client provides...`, `who will provide` (latter is a question = unclear) → Confirmed responsibility with exact quote.
- **Negations:** `\b(no|not|without|don't need|do not need|exclude|excluding|except)\b[^.!?\n]{1,60}` → Confirmed constraint (`category: 'constraint'`), quote verified, never added to deliverables checklist as a positive deliverable.
- **Budget:** explicit currency/amount (`$500`, `$500-$800`, `₹50,000`, `USD 1200`, `EUR ...`, `budget of ...`) → Confirmed budget; `budget is small` / `small budget` / `cheap` → Unclear budget.
- **Pages & features:** page counts/lists (`5-page`, `five pages`, `Home, About, Contact`) → Confirmed pages (`fieldKey: 'pages'`); named functional features (`contact form`, `booking`, `ordering`, `payment`, `login`, `blog`, `gallery`, `map`) → Confirmed features (`fieldKey: 'features'`) unless negated.
- **The 7 Missing categories** — each has a deterministic detector + plain-language question:
  1. `pages` — “Number and list of pages” — question: `What pages do you need (e.g., Home, Menu, About, Contact)?` (`blocks scope`)
  2. `features` — “Features / functionality” — question: `What must the site/app do (contact form, map, online ordering, bookings)?` (`blocks scope`)
  3. `deadline` — “Deadline / launch date” — question: `When do you need it live (a specific date)?` (`blocks timeline`)
  4. `budget` — “Budget range and currency” — question: `What is your budget range and currency?` (`blocks feasibility`)
  5. `content_owner` — “Who provides text, images, and logo” — question: `Who will provide logo, text, and photos, and by when?` (`blocks delivery`)
  6. `done_criteria` — “Definition of done / revisions” — question: `What does "done" mean (which pages/features are accepted, and how many revisions)?` (`blocks acceptance`)
  7. `hosting_domain` — “Hosting and domain responsibility” — question: `Who handles hosting and the domain name?` (`blocks delivery`)

   Note: do not mark a category `Missing` if it is already `Unclear` from a vague mention (e.g. `budget` is Unclear from `"Budget is small"` and `deadline` is Unclear from `"quickly"`). In brief/checklist `To be confirmed` list, include BOTH Missing items and unresolved Unclear items so nothing vague is treated as settled. This matches the PDF bakery example (`To be confirmed: pages, features, design direction, content owner, deadline, budget number, done criteria, hosting/domain, revisions`).

---

## 8. The 3 named improvements — build all three for real

### Improvement 1 — Evidence highlighting (Round 2 scope)
- Every Confirmed/Unclear item card is a keyboard-focusable control (`<button>` or `role="button" tabIndex={0}` handling Enter/Space, with visible focus ring).
- Clicking an item highlights its exact verified quote in the **read-only Original Request panel** using character offsets computed on the original text (wrap matched range in `<mark>` with distinct accessible styling, scroll into view smoothly). `Escape` or clicking elsewhere clears the highlight.
- Clicking another Confirmed/Unclear item moves the highlight to that item's verified quote.
- **Missing items and “Needs manual review” items never show fake evidence highlights.** Clicking them shows a clear inline note: Missing → “Not stated in the original request — no quote.” Needs manual review → “Unverified quote — check against original text.”
- **User editing of items in Round 2 (keep simple and honest):** user can edit an item's text, label (`Confirmed`/`Unclear`), and quote inline via an `Edit` control. On save, re-check the quote against the original text: if it fails verification, mark the item as needing review (`matchStatus: 'edited-unverified'`), show a visible warning badge, and exclude it from Confirmed brief facts until its quote verifies. Never show a stale highlight when offsets no longer match (recompute highlight offsets fresh on each click from current original text; if not found, show “Quote not found in original — no highlight”).
- Keep multi-span simultaneous callouts and full offset-re-anchoring/multi-turn history for Round 3 (Section 11, item 7) — do not fake them in Round 2.

### Improvement 2 — Client reply update (real extraction + verification + merge + diff)
- Dedicated section/tab (visible on main page below results or step 2 panel — must be obvious to a judge, with a one-click **“Load sample client reply”** button).
- Input: textarea for client reply + button **“Apply client reply”** (disabled while loading, shows spinner).
- Server route `/api/reply-update` (or unified action in pipeline):
  1. Runs AI extraction on the **reply text** (fallback to rules on reply if AI fails — never crashes).
  2. **Verifies every reply quote against the reply text** (normalized whitespace). Failed quotes go to a `replyNeedsManualReview` list (never merged as Confirmed).
  3. Runs rules checks on the reply too (negation, dates, budget, responsibilities, vague words) so e.g. client saying “make it modern” is still Unclear, not Confirmed.
  4. Deterministic merge by `fieldKey` / category + semantic match:
     - A previously `Missing` or `Unclear` tracked category becomes **`Confirmed`** ONLY IF the reply provides a specific, non-vague statement with a **verified quote** and no unresolved conflict (e.g. reply `"Launch is 20 Feb 2027"` verifies → `deadline` becomes Confirmed; reply `"soon"` verifies as quote but is vague → stays `Unclear`, remains `To be confirmed`).
     - Negations in reply update constraints (e.g. `"no online ordering"` → Confirmed constraint, and removes `online ordering` from Confirmed features — record in change trail as removed/changed by client!).
     - Fields already Confirmed stay Confirmed unless the reply contradicts/updates them → mark as updated with new verified quote and log old → new value in change trail.
     - Original verified quotes from unchanged fields carry forward unchanged and remain verified against the original text.
  5. Rebuild brief, checklist, questions (remove questions already answered, re-prioritize remaining gaps), and coverage scorecard.
- UI shows:
  - Side-by-side **Before vs After** table/cards per tracked field (`Field | Before (label + value) | After (label + verified quote or To be confirmed) | Status: Newly Confirmed / Updated / Still To be confirmed / Unchanged`).
  - Visible **change trail** list for this reply update (human-readable entries: e.g. `✔ Deadline: Missing → Confirmed ("by 20 Feb 2027")`, `✎ Features: removed "online ordering" (client: "no online ordering")`, `! 1 item from reply needs manual review (unverified quote)`).
- **Round 2 scope boundary:** Round 2 supports applying **one client reply at a time** against the current review state (plus a “Reset to original review” button to clear the update). Multi-turn reply chains (reply #2 on top of reply #1) and cross-message contradiction detection are the substantial **Round 3** commitments (Section 11, item 7) — keep Round 2 single-reply merge rock-solid instead of half-baked multi-turn logic.

### Improvement 3 — Coverage scorecard (rules-based, live, honest)
- Computes coverage over the 7 tracked categories (`pages`, `features`, `deadline`, `budget`, `content_owner`, `done_criteria`, `hosting_domain` — label them plainly: Scope/pages, Features, Timeline/deadline, Budget, Content ownership, Done criteria & revisions, Hosting/domain).
- Each category status:
  - `covered` — verified Confirmed item covers it (with quote).
  - `unclear` — mentioned but Unclear (vague/conflicting quote).
  - `missing` — not stated (Missing).
- Score = `covered / 7` shown as fraction + simple progress bar + breakdown counts. Each category row shows plain-language reason (e.g. `Covered: "5-page portfolio site"` vs `Missing: not stated in request` vs `Unclear: "quickly" gives no date`).
- Updates **live** after edits and after client reply update, and on reply update also shows **before → after** coverage (e.g. `Coverage before reply: 1/7 → after reply: 6/7`).
- **Never claims “ready” without evidence:** even at 7/7 covered, label as “All tracked categories stated — review quotes & open conflicts before quoting” (and if open Unclear items exist, state count of open Unclear items).

---

## 9. UI layout & usability (match Round 1 wireframe, make judge-proof)

Follow the Round 1 wireframe structure on a single page:
1. **Header bar:**
   - App title **BriefReady** + team tag `HOGWARTS_COD3RS` (small, tidy).
   - `[Rules-only mode: ON/OFF]` toggle (default OFF = AI hybrid with fallback; switching ON runs instant deterministic review without calling LLM).
   - `[Privacy note]` button → modal/drawer explaining: text processed in memory on server, not stored by default, no accounts/database; when AI mode is ON text is sent to Google AI Studio (Gemini API) for extraction; Rules-only mode sends nothing to any LLM.
   - Tagline: *“Turn a messy request into a clear brief. No assumptions shown as facts.”*
2. **Top input + original panel (side-by-side on desktop):**
   - Left: label **“Paste project request”**, textarea with `0/8000` live character counter, primary button **“Review brief”** (loading spinner + disabled while reviewing), secondary **“Clear”** button.
   - One-click sample chips above/below textarea labeled clearly as samples:
     - `Sample: Bakery (vague)` → `Hi! Can you build a modern website for my bakery quickly? I need it to look nice and work on phones. Budget is small. Let me know.`
     - `Sample: Negation & dates` → `Need a 5-page portfolio site, no e-commerce. I will provide all text and logo. Must launch by 12 May. Make it clean and modern.`
     - `Sample: Contradiction` → `Build a booking app for my salon. Launch by Friday, no rush though. Budget around $500-$800. Make it simple and user-friendly.`
   - Right: **“Original request (read-only)”** panel showing exact unmodified pasted text with `<mark>` highlight when a verified item is clicked (preserve whitespace/line breaks with `whitespace-pre-wrap`, highlight by character index ranges). Below it: short legend explaining Confirmed (green), Unclear (amber), Missing (gray/blue, To be confirmed).
3. **Review summary bar:** `Confirmed X | Unclear Y | Missing Z | Vague W | Needs review N` (computed from actual state). When `meta.modeUsed !== 'ai'` in AI mode or warnings exist, show a calm, non-alarming banner with `meta.warning` / language warning / length warning. Also show small badge like `Mode: AI (gemini-2.5-flash)` or `Mode: Rules-only` and time taken (`processingMs`).
4. **Labeled points (editable cards):**
   - Label pill (`Confirmed` / `Unclear` / `Missing`) + category tag + `point` (click to edit inline) + `Quote: "..."` (or `To be confirmed` for Missing) + plain `reason` + `Edit` button (inline edit point text, quote, label dropdown for Confirmed/Unclear) + evidence click behavior per Improvement 1.
   - Group or sort cleanly: Confirmed first, then Unclear, then Missing (or grouped by label with clear subheadings).
5. **Needs manual review box (only shown when non-empty — and show a clean “0 items hidden” or count 0 state so judges see the guardrail works):**
   - Heading: `Needs manual review (no label)` with 1-line explanation: `These quotes could not be verified in the original text and were removed from the brief.`
   - List items with attempted quote and reason — NO Confirmed/Unclear/Missing badge.
6. **Draft brief (editable) & Checklist (editable) side-by-side:**
   - Draft brief textarea/editable fields: Project summary, Confirmed deliverables/constraints list, and `To be confirmed:` list. Editable by user.
   - Checklist: checked items = Confirmed deliverables/constraints; unchecked items = unresolved `To be confirmed` items (visually distinct — e.g. italic/gray with “To be confirmed” suffix, never mixed as facts).
   - Buttons: `[Copy brief]` `[Copy checklist]` with “Copied!” feedback and clipboard fallback (selectable text + message “Clipboard blocked — press Ctrl+C / Cmd+C to copy”).
7. **Client questions (prioritized, copy-ready):**
   - Numbered list ordered by `priority`, showing `(blocks scope)` style reason tag and `[Copy]` button per question + `[Copy all questions]` button.
8. **Three improvements area — clearly labeled and easy to find:**
   - Evidence highlighting is built into items + original panel (with helper hint “Click any Confirmed/Unclear item to see its exact words highlighted above”).
   - Section: **“Client reply update”** (textarea, Load sample client reply button, Apply button, Before/After diff + change trail + before/after coverage).
   - Section: **“Coverage scorecard”** (7 categories with covered/unclear/missing status and reasons; always visible once review exists).
9. **Footer + About/Disclosures modal:**
   - Footer text: `Draft review — verify before sending. No integrations. No auto-send. Built by HOGWARTS_COD3RS (Sai Tanmaya Nayak & Sagnik Mukherjee).`
   - About/Disclosures modal shows team members, GitHub links, model/providers used, and link/summary of AI disclosure.

---

## 10. Explain the ONE plan change (for Progress against the plan — 20 pts)

Create `docs/ROUND2_ARCHITECTURE_AND_DECISIONS.md` (linked prominently from README and referenced in submission notes) with:

1. **What stayed identical to Round 1:** Hybrid rules + bounded LLM + strict Zod + quote-verification gate + deterministic builders + rules-only fallback; same wireframe, labels, F1–F8 features, and same 3 named improvements; rules still gate every item.
2. **What changed:** Planned LLM `Groq API — openai/gpt-oss-20b` → **Google AI Studio Free Plan (`gemini-2.5-flash` primary, `gemini-3.1-flash-lite` fallback)** via OpenAI-compatible API with native `json_schema` structured outputs.
3. **Why it is the better call (use only these verified facts — do not invent numbers):**
   - Round 1 PDF explicitly marked the model *“availability and exact limits to confirm before enabling”*.
   - Pre-enablement testing found `openai/gpt-oss-20b` was **no longer served by the team’s Groq account** (Groq served only `qwen/qwen3.8-27b` as a chat model at check time).
   - Testing `gpt-oss-20b` (via Vaaya free route) showed it wrapped quotes in extra quote characters (0/5 exact quote matches on a negation test), labeled `"simple and user-friendly"` as Confirmed, and omitted Missing categories — failing BriefReady’s core “no assumptions shown as facts” rule.
   - Testing Groq’s available `qwen/qwen3.8-27b` showed good speed (1.7–2.6s) and verbatim quotes, but hit Groq Free’s **1,000 output-tokens/min cap** after one ~922-token response (causing HTTP 429 on the next paste), had 100 requests/day free cap, returned string `"None"` instead of `null` for Missing quotes, mis-tagged all Missing categories as `feature`, and had no ZDR route available on Groq.
   - `gemini-2.5-flash` on Google AI Studio Free Plan supports native strict `json_schema` outputs, returned verified verbatim quotes in ~2.3–4.9s with negation → constraint and conflict → Unclear handled correctly, and has far higher token throughput for interactive judge testing. Google AI Studio direct key also avoids a third-party relay between user text and the model.
   - Design improvement paired with the swap: **Missing categories are computed deterministically by rules** (`quote: null` by construction) and the LLM only extracts stated Confirmed/Unclear candidates, which makes output smaller/faster and Missing labels 100% deterministic.
4. **Privacy & data handling:** processed in memory per request, no database, no storage of pasted text, AI mode clearly disclosed to user before enabling, Rules-only mode available with zero third-party calls, no auto-send.

Also include an **AI & external services disclosure table** in README and `docs/`:
- Google AI Studio Gemini API (`gemini-2.5-flash`, `gemini-3.1-flash-lite`) — runtime optional extraction.
- OpenCode + AI coding models — assisted with code generation during build window (all code reviewed/tested by team; state honestly).
- Libraries: Next.js, React, Tailwind CSS, Zod, Vitest (open-source, respective licenses).
- ISO/IEC/IEEE 29148-2018 (cited in Round 1 plan as background standard on requirement quality — keep attribution, do not claim it measures freelancer request stats).

---

## 11. Official Round 2 submission package — ALL 8 required items

The official Round 2 “What you submit” list is exactly these 8 items:
1. A link to the functioning project
2. The source-code repository
3. An updated project PDF
4. The list of features you completed
5. Technology and implementation details
6. An explanation of anything you changed from the original proposal
7. The three major improvements you will make in Round 3 — substantial work on the product, not cosmetic tweaks, and you are judged on delivering them
8. Your own role on the project, and the part you built, in your own words — these are the two lines your certificate prints

Create **three deliverables** in `docs/` (outside `web/` so they sit with project docs and never ship publicly inside the web bundle):

### A. `docs/ROUND2_SUBMISSION.md` — copy-ready form answers for all 8 items
Use the exact official item titles as headings. Provide short, paste-ready text blocks suitable for submission form fields, plus checklists where user action is required.

- **Item 1 — A link to the functioning project:**
  - Put `DEPLOYED_LINK: [PASTE YOUR LIVE VERCEL URL HERE BEFORE SUBMITTING]` — **never invent or guess a deployment URL.**
  - Include the exact commands/steps for the user to deploy `web/` to Vercel Free (Root Directory `web`, `GEMINI_API_KEY` set in Vercel env vars for Production & Preview), and a 5-step verification checklist to run on the live URL in an incognito window before pasting it.
- **Item 2 — The source-code repository:**
  - Put `REPOSITORY_LINK: [PASTE YOUR GITHUB REPOSITORY URL HERE — must be public or judge-accessible]` (do not guess a URL). Provide exact `git remote add origin ...` / `git push` (or `gh repo create`) commands, and a pre-submit checklist: `.env.local` untracked, no API keys anywhere in git history, `web/README.md` run instructions work from a fresh clone (`npm install && npm run build && npm run test`), both team members have commits on their own git identities during the build window.
- **Item 3 — An updated project PDF:**
  - State path: `docs/BriefReady_Round2.pdf` (generated by script — see B below) and list its section titles. Remind user to **re-run `python3 docs/build_round2_pdf.py`** after filling the real Vercel and GitHub URLs into `docs/BriefReady_Round2.md` so the final uploaded PDF contains working links.
- **Item 4 — The list of features you completed:**
  - Concrete bullet list of what actually works in Round 2 (F1–F8 mapped explicitly, plus the 3 named improvements at their Round 2 scope, Rules-only mode toggle, AI→model-fallback→rules-only resilience, edge cases implemented, tests passing). **Every feature listed as “completed” must be verified working by running tests and smoke-checking the app.** Anything not finished goes under a separate honest subheading `Partially completed / not in Round 2 scope` — never claim unbuilt features as done.
- **Item 5 — Technology and implementation details:**
  - Ready-to-paste structured text: stack with exact versions read from `web/package.json` (Next.js, React, TypeScript, Tailwind CSS, Zod, Vitest; Vercel hosting); architecture & end-to-end data flow (paste → input validation → rules pass + 7 Missing-category checks → AI adapter when AI mode on → Zod + normalized-whitespace quote verification gate + negation/vague/conflict rules override + dedupe → deterministic brief/checklist/questions/coverage builders → editable UI, highlight, reply update, copy with fallback); exact Gemini integration (`https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`, `gemini-2.5-flash` with `reasoning_effort: 'low'` primary, `gemini-3.1-flash-lite` automatic fallback on 429/5xx/timeout/parse failure, `temperature: 0`, native `response_format` `json_schema`, 15s `AbortController` timeout); `GEMINI_API_KEY` server-only handling (`.env.local` locally, Vercel Environment Variables in production, never `NEXT_PUBLIC_`); in-memory/no-DB privacy design; test counts and real test results.
- **Item 6 — An explanation of anything you changed from the original proposal:**
  - Provide a concise **form-ready paragraph (~220–280 words)** AND a full change table (Original proposal → What changed → Evidence/reason → Why it is better).
  - Include at minimum:
    - **LLM provider/model change:** Round 1 planned `Groq API Free Plan — openai/gpt-oss-20b` (explicitly noted as “availability to confirm before enabling”). Changed to Google AI Studio Free Plan `gemini-2.5-flash` + `gemini-3.1-flash-lite` fallback using the already-existing architecture's AI Adapter slot. Verified reasons: (i) `openai/gpt-oss-20b` is no longer served on the team's Groq account (only `qwen/qwen3.8-27b` chat model was live); (ii) in our pre-build candidate tests `gpt-oss-20b` added extra quote marks around quotes (0/5 verbatim substring matches on negation test), labeled `"simple and user-friendly"` as Confirmed, and skipped Missing categories; (iii) Groq's available `qwen/qwen3.8-27b` hit Groq Free's **1,000 output-tokens/min cap** on a single ~922-token response (HTTP 429 on the next request, ~40s cooldown) plus a 100 requests/day free cap, returned string `"None"` instead of `null`, mis-tagged Missing categories, and had no ZDR route on Groq; (iv) `gemini-2.5-flash` supports native strict `json_schema`, produced verified exact quotes in ~2.3–4.9s with correct negation/contradiction labels, avoids a third-party proxy relay, and tolerates multiple judge requests without instant OTPM lockout. Round 1's hybrid rules + verifier + rules-only fallback architecture is unchanged.
    - **Extraction responsibility refinement (within Round 1 PDF Section 4 workflow design):** Missing categories (`pages`, `features`, `deadline`, `budget`, `content_owner`, `done_criteria`, `hosting_domain`) are computed **deterministically by the rules layer** (Round 1's “Missing-category check”), while the LLM only extracts stated Confirmed/Unclear candidates. Prevents LLM Missing omissions/mis-categorization and cuts LLM output size/latency.
    - Add any **other real changes made during this Round 2 build** (for example building in `web/` subfolder to preserve the Round 1 planning workspace, adding clearly-labeled one-click sample fixtures for judges, specific UI choices) — only list real changes.
- **Item 7 — The three major improvements you will make in Round 3:**
  - Keep the **same three named improvement tracks from Round 1** (consistency = progress against plan), framed as substantial next-stage engineering work that is **not already built in Round 2** and is realistic for 2 people during 3–6 Jan. Use these three commitments (clearly specified deliverables + how they are verified):

  1. **Evidence highlighting → Multi-source, edit-resilient evidence mapping & accessibility audit.**
     - Deliver character-offset re-anchoring that stays accurate after partial edits to the request/reply text (verified substring re-location + explicit “unanchored — quote edited” state instead of stale highlight boxes), and **simultaneous multi-quote highlighting** for contradictions showing both conflicting spans from different parts of the text (and from original vs client reply) at once with source labels (`Original request` vs `Client reply`). Complete a keyboard-only and screen-reader accessibility pass (`aria-live` polite announcements when highlight/label changes, WCAG AA contrast check).
     - How tested: ≥20 automated offset/edit-mutation unit cases + documented keyboard-only walkthrough and contrast check results.
  2. **Client reply update → Multi-turn reply chains with cross-message conflict detection.**
     - Support applying **multiple sequential client replies** (reply #2 on top of reply #1, all in memory, user-controlled reset and step-by-step undo). Run the **full verification gate over the combined context** (original + all replies), store **per-quote source attribution** (which message each verified quote came from), and detect **contradictions across messages** (e.g. earlier confirmed `"no e-commerce"` vs later reply `"add online ordering"` → flagged as `Unclear (conflicting)` with both verified quotes shown instead of silently overwriting).
     - How tested: Vitest suites for 3-turn sequences, cross-source contradictions, failed-quote isolation (no failed quote from any turn enters Confirmed facts), and step-by-step undo accuracy.
  3. **Coverage scorecard → Deliverable-type coverage profiles + measured validation on anonymised test requests.**
     - Make coverage **deliverable-type aware** with explicit, disclosed category profiles (e.g. website, web/mobile app, design/branding request → relevant checklist categories per type while keeping core scope/timeline/budget/content/done checks transparent — always labeled as “checklist coverage”, never “project readiness”). Build and run a **repeatable evaluation script (`npm run evaluate`)** over the team's consent-based anonymised request set (target 15 requests per Round 1 plan; if fewer have been collected, report the exact real count and never invent requests or labels), measuring verified-quote rate, Missing-category precision/recall against human-reviewed expected labels, and before/after coverage change after sample client replies — published as an honest metrics table in the Round 3 report.
     - How tested: profile unit tests + `npm run evaluate` output committed to `docs/` with raw per-category results (honestly labeled with actual sample size N).
  - Add a short paragraph explaining why each is **substantial product work (not cosmetic)**: each modifies core verification/merge/data-model algorithms and backend-to-UI state, and each has objective pass/fail acceptance tests.

- **Item 8 — Your own role on the project, and the part you built, in your own words (certificate lines):**
  - Include this exact notice at the top of the block:
    > **Team action required:** The rules require these **in your own words**. Below are accurate drafts matched to assigned modules. Sai Tanmaya and Sagnik must each review and edit their own line to reflect what they personally built and their own voice before submitting. Only keep module names you actually built/reviewed and can explain to judges.
  - Make module ownership in code match the team split so git history backs it up (and commit each person's assigned modules under their own git identity — never commit someone else's identity for them):
    - **Sai Tanmaya Nayak's backend ownership:** `schema.ts`, `rulesEngine.ts`, `verifier.ts`, `aiAdapter.ts`, `builders.ts`, `coverage.ts` (rules logic), `replyMerge.ts`, `pipeline.ts`, `app/api/review/route.ts`, `app/api/reply-update/route.ts`, backend Vitest suites, `GEMINI_API_KEY`/Vercel deployment config.
    - **Sagnik Mukherjee's frontend/UX/docs ownership:** `web/src/app/page.tsx` and `web/src/components/*` (paste/original panels, `<mark>` evidence highlighting UI, editable labeled point cards, Needs-manual-review box, editable brief/checklist/questions + copy/clipboard fallback UI, coverage scorecard UI, client-reply before/after diff & change-trail UI, sample buttons, privacy/about/disclosure modals, loading/error/banner states), Tailwind styling & responsive layout, keyboard/focus accessibility, scenario & usability walkthrough scripts, documentation/disclosures sections of README and PDF.
  - Provide **2 candidate one-line options per member** (each short enough for one printed certificate line, ~100–165 characters, naming role + concrete part built) to adapt:
    - Sai option 1: `Sai Tanmaya Nayak — Backend & verification lead: built the rules engine, quote-verification gate, Gemini AI adapter and API routes.`
    - Sai option 2: `Sai Tanmaya Nayak — Built BriefReady's extraction and verification pipeline, rules engine, Zod validation, API routes and deployment.`
    - Sagnik option 1: `Sagnik Mukherjee — Frontend & UX lead: built the interactive brief UI, evidence highlighting, reply-diff view and accessibility.`
    - Sagnik option 2: `Sagnik Mukherjee — Built BriefReady's React and Tailwind interface, editable brief and checklist UX, copy flows and usability docs.`
  - Remind: if during the real build a member's actual work differs (e.g. pairs on a module or builds an extra part), edit the line to state what they **truly** did — truthfulness is required by General Rules 14 & 17.

### B. Updated project PDF — `docs/BriefReady_Round2.md` → `docs/BriefReady_Round2.pdf`
- Write `docs/BriefReady_Round2.md` as a polished, standalone **Round 2 updated project document** (builds on Round 1 — clear title page header block: `BriefReady — Round 2 (The Build): Updated Project Report`, team `HOGWARTS_COD3RS`, members Sai Tanmaya Nayak (`https://github.com/Tanmaya-Nayak`) and Sagnik Mukherjee (`https://github.com/sagnikmukherjeecode`), KIIT University BTech CS 3rd year, date, build window, links placeholders `[DEPLOYED_URL]` and `[GITHUB_URL]` to be replaced with real URLs before final export).
- Sections of the PDF (use all 8 submission items prominently so judges find every required item instantly, plus core project depth):
  1. Overview & current live status (one-line pitch from Round 1, what runs end-to-end now, links box)
  2. Features completed (Item 4 — complete vs partial clearly separated) + mapping table to Round 1 F1–F8
  3. Technology and implementation details (Item 5 — stack versions, ASCII architecture/data-flow diagram, verification pipeline algorithm, Gemini integration & fallback chain, reply-merge design, privacy/security model, deployment & env vars)
  4. Changes from the original proposal & why (Item 6 — full change table + evidence summary)
  5. The three named improvements: Round 2 delivered + substantial Round 3 commitments (Item 7 + Round 2 working evidence)
  6. Testing, reliability & responsible design (real Vitest test count and results from actual run, quote-validity invariant result, fallback tests with mocked 429/503, manual judge walkthrough results actually performed, privacy/in-memory design, limitations honestly stated; research/user-interview results only if real data exists — otherwise state honestly that collection is in progress)
  7. Team roles, individual contributions & certificate role lines (both members' GitHub links, ownership, AI/tool disclosures, and the draft role lines clearly noted for personal review)
- Create `docs/build_round2_pdf.py` (uses Python's installed `markdown` module + embedded clean print CSS: A4 `@page` margins, readable font, styled tables, `pre { white-space: pre-wrap }`, page-break avoidance on headings/table rows, header/footer-friendly spacing) that writes HTML and calls headless Chromium:
  `chromium --headless --disable-gpu --no-sandbox --print-to-pdf=<abs path to docs/BriefReady_Round2.pdf> file://<abs path to temp html>`
  (Escape `--no-sandbox` only if needed in container; normal user environment should work without it — try without first, fall back with `--no-sandbox` if Chromium refuses to run.)
- Run the script and verify with `pdfinfo` (valid PDF, reasonable page count ~6–12 pages) and `pdftotext -layout docs/BriefReady_Round2.pdf -` (all sections present, no raw HTML tags visible, tables readable).

### C. Judge walkthrough & smoke script — `docs/ROUND2_JUDGE_WALKTHROUGH.md`
- 2-minute click-by-click path a judge or the team can follow on the deployed URL (no talking needed): open link → click `Sample: Bakery (vague)` → click `Review brief` → verify Confirmed (bakery, phones), Unclear (modern, quickly, budget), Missing (pages, features, etc.) → click Confirmed item to see quote highlighted in Original panel → click Missing item and confirm no fake highlight → open Needs manual review info → click `Load sample client reply` → `Apply client reply` → verify Before/After diff, change trail, and coverage before → after → edit a brief line / checklist item → click Copy brief / Copy all questions (verify clipboard or fallback text) → toggle `Rules-only mode` ON and click Review brief (instant, no external LLM call). Include exact expected observations per step.

---

## 12. Required tests & verification (must pass before you finish)

Write Vitest unit tests in `web/src/__tests__/` (or `web/tests/`) covering at least:

1. **Quote validity invariant:** on a suite of ≥8 diverse sample texts (including bakery, negation, contradiction, detailed spec, very short `"build a website"`, non-English/mixed sample, multi-deadline conflict, budget-only sample), for every item returned with label `Confirmed` or `Unclear`, `quote !== null` and normalized quote is a substring of normalized source text → **100% pass**.
2. **Failed-quote rule:** feed verifier a mock LLM candidate with quote `"We need 10 pages"` when original says `"5-page site"` → item is NOT in `points`, appears in `needsManualReview` with no label, and does NOT appear in brief or confirmed checklist.
3. **Negation rule:** `"Need a 5-page portfolio site, no e-commerce. I will provide all text and logo. Must launch by 12 May. Make it clean and modern."` → `no e-commerce` is Confirmed with `category === 'constraint'` and is NOT listed as a deliverable; `5-page portfolio site`, `I will provide all text and logo`, `by 12 May` Confirmed with verified quotes; `clean and modern` Unclear.
4. **Contradiction rule:** `"Launch by Friday, no rush though"` → deadline/timeline is `Unclear` with reason noting conflict, verified quote, not Confirmed.
5. **Vague-term detection:** curated vague-term test set → ≥90% flagged with exact trigger phrase quote.
6. **Missing & Confirmed-only brief rule:** for bakery sample, Missing items have `quote === null` and UI string `To be confirmed`; **0 Missing and 0 needsManualReview items appear in `brief.confirmed` or confirmed checklist items**. For bakery sample specifically: Confirmed includes bakery website and mobile-friendly; brief To-be-confirmed includes pages, features, deadline, budget, content owner, done criteria, hosting.
7. **Missing-category consistency:** when deadline is explicitly `"by 12 May"`, `deadline` is NOT Missing; when budget is `"Budget is small"`, budget is NOT marked `Missing` (it is `Unclear` and still appears under `To be confirmed`).
8. **AI adapter fallback (mock global `fetch`):**
   - Simulate primary `gemini-2.5-flash` returning HTTP 503 → adapter calls `gemini-3.1-flash-lite` → returns valid result with `modeUsed: 'ai'` and `modelUsed: 'gemini-3.1-flash-lite'`.
   - Simulate both returning HTTP 429 → `pipeline.runReview` returns HTTP-200-compatible result with `modeUsed: 'rules-only-fallback'`, non-empty rules-based review, and warning message (never throws).
   - Simulate missing `GEMINI_API_KEY` → rules-only fallback with warning, no crash.
   - Simulate LLM returning malformed JSON / Zod mismatch on primary → falls back cleanly.
   - Assert `Authorization` header uses `process.env.GEMINI_API_KEY` and key value never appears in returned `ReviewResult` JSON.
9. **Client reply update tests:**
   - Starting from bakery review (`pages` Missing, `deadline` Unclear/Missing, budget Unclear), apply reply `"We need Home, Menu and Contact pages. Launch on 20 Feb 2027. Budget is $1,500 USD. No online ordering."` (or sample from `samples.ts`) → pages and deadline become Confirmed with quotes verified against reply text; `no online ordering` becomes a Confirmed constraint, not a feature; `brief` and `checklist` update accordingly; `needsManualReview` from reply never leaks into Confirmed; before/after diff and change trail entries are non-empty and accurate.
   - Apply vague reply `"We will do it soon, budget is flexible."` → those fields do NOT become Confirmed facts (remain Unclear / To be confirmed).
10. **Coverage scorecard tests:** covered + unclear + missing statuses match underlying verified items; `covered` count equals number of `covered` categories; never marks covered when quote verification failed.

Run and pass:
- `cd web && npm run test` (all Vitest tests green)
- `cd web && npx tsc --noEmit` (0 TypeScript errors)
- `cd web && npm run build` (clean production build)
Also test the running app locally (`npm run dev` or `npm run start` after build) by hitting `/api/review` with `curl` (both rules-only and AI mode if `GEMINI_API_KEY` is present in `web/.env.local`) and verify actual JSON fields (not just HTTP 200).

**Submission-package checks (must run before reporting done):**
- Secret-leak scan: `git status --ignored` shows `.env.local` ignored; `git ls-files` contains NO `.env.local` and NO `*.key` files; run `git grep -n "AIza" -- .` and confirm zero real API keys in tracked files (matches in docs placeholders like `AIza...` examples must not be real keys — better use `YOUR_KEY_HERE` placeholders so `git grep "AIza"` is 0 matches).
- PDF generation & integrity: run `python3 docs/build_round2_pdf.py` → exit code 0; `pdfinfo docs/BriefReady_Round2.pdf` shows valid pages; `pdftotext -layout docs/BriefReady_Round2.pdf /tmp/brief_round2_check.txt` succeeds and contains headings for features completed, technology and implementation details, changes from proposal, Round 3 improvements, and team/role info, with no raw `<div>`/`<table>` HTML tags visible.
- Truthfulness audit of `docs/ROUND2_SUBMISSION.md` and `docs/BriefReady_Round2.md`:
  - Every feature in “Features completed” is backed by a passing test or a manual check you actually performed just now (never mark something “tested” that you only assumed works).
  - No invented Vercel/GitHub URLs, no invented interview/survey numbers, no claim of multi-turn reply history (that's Round 3 scope).
  - All 8 official submission items appear under their exact headings, and certificate role lines are present with the “review & personalize in your own words” note.

---

## 13. Execution phases (work in this order; keep build green at every phase)

1. **Phase 1 — Scaffold & contracts:** create `web/` Next.js + TS + Tailwind + Zod + Vitest setup, `.gitignore` entries, `.env.example`, `schema.ts`, `samples.ts`. Run `npm run build` to confirm scaffold compiles.
2. **Phase 2 — Core brain (rules + verifier + builders + coverage):** implement `normalize.ts`, `vagueTerms.ts`, `rulesEngine.ts`, `verifier.ts`, `builders.ts`, `coverage.ts` + unit tests for all invariants above. Run tests — do not proceed until rules/verifier tests pass.
3. **Phase 3 — AI adapter & pipeline & API routes:** implement `aiAdapter.ts`, `pipeline.ts`, `replyMerge.ts`, `/api/review` and `/api/reply-update` routes + mocked-fetch fallback tests + reply-merge tests. Run full test suite + `tsc --noEmit`.
4. **Phase 4 — Full UI:** build the single-page UI matching Section 9 with all states (empty, loading, error banner with retry, fallback banner, edited state, copied state, clipboard fallback), evidence highlighting, editable brief/checklist/points, client reply update panel with diff & change trail, coverage scorecard, privacy & about/disclosure modals, sample buttons.
5. **Phase 5 — Submission package, PDF, disclosures, team info & final checks:**
   - Write `web/README.md` (setup, `.env.local` with `GEMINI_API_KEY`, scripts, Vercel deploy steps with Root Directory `web` and `GEMINI_API_KEY` env var, architecture summary).
   - Write `docs/ROUND2_ARCHITECTURE_AND_DECISIONS.md` (Section 10 content — model change rationale with verified test evidence + AI disclosures).
   - Update root `README.md` top section with Round 2 product links, team info (both members, GitHub links, skills, Round 2 ownership per Section 1), and run/deploy instructions without deleting Round 1 plan content (link to `docs/`).
   - Produce all three deliverables from Section 11:
     - `docs/ROUND2_SUBMISSION.md` — copy-ready answers for **all 8 official submission items** (with exact official headings), including completed features (verified only), tech details, change explanation, the 3 substantial Round 3 improvement commitments, and the 2 certificate role lines per member with the personalize-in-your-own-words note.
     - `docs/BriefReady_Round2.md` + `docs/build_round2_pdf.py` → generate `docs/BriefReady_Round2.pdf` and verify with `pdfinfo` and `pdftotext`.
     - `docs/ROUND2_JUDGE_WALKTHROUGH.md` — 2-minute judge click-by-click walkthrough.
   - Run full test suite, `tsc --noEmit`, `npm run build`, secret-leak scan, and PDF verification one final time — all must pass.
6. **Git commits:** make clean, well-described commits per phase during the build window (never commit `.env.local` or keys). Remind the team that **each member should commit their own assigned modules under their own git identity** (Sai Tanmaya Nayak / Sagnik Mukherjee) so commit history backs their individual contribution statements. Do not `git push` or deploy to Vercel without user confirmation — print exact `git push` / Vercel deploy commands at the end for the user to run (or ask user before pushing/deploying).

## 14. Final output to user when done
End by reporting concisely:
- Exact test/typecheck/build results (real command outputs — never claim tests passed if you didn't run them), and PDF verification result (page count + path to `docs/BriefReady_Round2.pdf`).
- Exact path to `docs/ROUND2_SUBMISSION.md` containing all **8 copy-ready submission items**, and print the current draft **certificate role lines** in your final message so the user sees them immediately.
- What works end-to-end and any honest known gaps / partially completed items.
- Exact steps the user must do before submitting:
  1. Put `GEMINI_API_KEY` in `web/.env.local` for local testing.
  2. Push repo to GitHub and import into Vercel with Root Directory `web`, then add `GEMINI_API_KEY` in Vercel Environment Variables and redeploy.
  3. Test the live Vercel link in an incognito window using `docs/ROUND2_JUDGE_WALKTHROUGH.md`.
  4. Paste the real Vercel URL and GitHub repo URL into both `docs/ROUND2_SUBMISSION.md` and `docs/BriefReady_Round2.md`, then re-run `python3 docs/build_round2_pdf.py` so the final PDF has working links.
  5. Have Sai Tanmaya and Sagnik each review and rewrite their certificate role line **in their own words** based on what they personally built, and review all claims before submitting.
