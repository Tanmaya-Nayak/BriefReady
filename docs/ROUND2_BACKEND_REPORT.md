# BriefReady — Round 2 Backend Report (backend-owned input for the final submission)

**Author/owner:** Sai Tanmaya Nayak — backend & verification lead (`https://github.com/Tanmaya-Nayak`)
**Team:** HOGWARTS_COD3RS — KIIT University, 3rd-year BTech CS.
**Scope of this report:** backend only (`web/src/lib/**`, `web/src/app/api/**`, backend tests, API contract, deployment config). The UI/UX half is reported separately by Sagnik Mukherjee in `docs/UI_UX_REPORT.md`.
**Deployment link:** `https://briefready-neon-alpha.vercel.app` — deployed on Vercel (project `briefready`, deployed from the `web/` directory) with `GEMINI_API_KEY` set as a Vercel Environment Variable (Secret) for both **Production** and **Preview**. Live-verified after deploy: root page HTTP 200; `/api/review` rules-only ~0.9 s; `/api/review` AI mode HTTP 200 with `modeUsed: 'ai'`, `modelUsed: 'gemini-2.5-flash'` (~3.1 s) and no key material in the response; `/api/reply-update` returns the full `review`/`changes`/`changeTrail`/coverage payload (verified 0/7 → 3/7 coverage progression on a live request).

All claims below were verified by running the commands themselves on the Round 2 build (29 Dec 2026). Nothing here is assumed.

---

## 1. Features completed (backend) — mapped to Round 1 F1–F8

| Round 1 feature | Backend delivery | Verified by |
|---|---|---|
| **F1. Single-request input** | `POST /api/review` accepts `{ text, mode }`, validates (empty → 400 exact message, >8,000 chars → 400 trim message), returns `originalText` unchanged for the read-only panel | pipeline tests + live curl (HTTP 200/400 contract strings) |
| **F2. Extraction** | Deterministic rules engine (dates, responsibilities, negations, contradictions, budget, pages, features, deliverables, mobile-friendly) + Gemini AI extraction of stated Confirmed/Unclear candidates; both feed one typed pipeline | rules.test.ts (13 tests), live AI-mode call |
| **F3. Labeling + quotes** | Verification gate: every Confirmed/Unclear quote must verify (normalized-whitespace substring) or the item is removed and listed **unlabeled** in `needsManualReview`; Missing items always `quote: null`; rules override vague quotes to Unclear and negations to constraint category | verifier.test.ts (12 tests) incl. 100% quote-validity invariant across all 4 samples |
| **F4. Vague-term flagging** | 31-term curated dictionary with plain reasons; exact trigger phrase quotes; adjacent style terms merged ("clean and modern") | rules.test.ts (≥90% detection threshold test, passing) |
| **F5. Brief + checklist (backend generation)** | Deterministic builders: `brief.confirmed` ONLY from Confirmed points; `toBeConfirmed` lists Missing + unresolved Unclear with plain category labels; checklist `confirmed:false` items always carry "— To be confirmed" | pipeline/replyMerge tests asserting nothing unresolved appears as fact |
| **F6. Prioritized questions** | Template-based questions from unresolved categories in priority order (pages → features → deadline → budget → content owner → done criteria → hosting/domain), each with a `blocks` tag; sorted ascending | pipeline.test.ts sorting assertion + live response |
| **F7. Edit & copy (backend support)** | `/api/reply-update` accepts `currentPoints` so user label edits are respected; copy itself is UI (Sagnik) | replyMerge.test.ts |
| **F8. Contradiction & negation handling** | "no e-commerce" → Confirmed `constraint` (never a deliverable); "Launch by Friday, no rush though" → Unclear deadline with a conflict reason naming both cues; explicit date wins over vague timing | rules.test.ts + replyMerge negation-removal test |

### The three named improvements — backend share

1. **Evidence highlighting:** the backend guarantees that every `Confirmed`/`Unclear` point's `quote` is a verbatim (whitespace-normalized) substring of its source, marks each with `quoteSource: 'original' | 'reply'`, and never lets unverified quotes reach `points`. `normalize.ts` also exports `findQuoteOffsets` (character-offset mapping) for exact highlighting. This is what makes the UI's `<mark>` highlighting 100% reliable. **Done — verified by the quote-invariant tests.**
2. **Client reply update:** full `/api/reply-update` backend — extraction from the reply (rules + AI), verification against the reply text, deterministic merge by tracked category, negation-removal of superseded features with trail logging, Before/After `changes` (7 rows), human-readable `changeTrail`, before/after coverage, `replyNeedsManualReview` for unverified reply quotes. **Done — verified by 9 replyMerge tests + live curl (0/7 → 7/7 coverage on the sample pair).**
3. **Coverage scorecard:** `coverage` (7 tracked categories; `covered`/`unclear`/`missing` with plain-language reasons) computed only from verified items, plus `beforeCoverage`/`afterCoverage` on reply updates. Never claims "ready" — `coverageCaption()` keeps honest wording even at 7/7. **Done — verified by tests + live response.**

### Rules-only mode & resilience

- `mode: 'rules-only'` skips the LLM completely — measured **4 ms** server-side for the bakery sample (contract target <50 ms).
- AI failures (429/5xx/timeout/malformed output/missing key) **never** produce HTTP 500: the API returns HTTP 200 with a complete rules-only `ReviewResult`, `meta.modeUsed: 'rules-only-fallback'` and a plain-English `meta.warning`. Verified with mocked 503/429/garbage/schema-mismatch and a real no-key run.

### Honestly partial / not in Round 2 scope

- **Multi-turn reply chains** (reply #2 on top of reply #1, cross-message contradiction detection): deliberately NOT built — this is a committed Round 3 improvement. Round 2 supports one reply at a time, applied robustly.
- **Consent-based anonymised request evaluation (15-request target):** collection still **in progress**; no results are claimed. The test harness (Vitest suites + quote-invariant checks over sample fixtures) is ready to run over a collected set when it exists.
- **Playwright smoke test:** not built; replaced by the documented manual curl walkthrough (all steps below actually run).
- **Vercel deployment:** **done** — project `briefready` on Vercel, deployed from `web/`, `GEMINI_API_KEY` configured as Production + Preview environment variables (encrypted/Secret, never exposed to the client), production URL `https://briefready-neon-alpha.vercel.app` live-verified (see deployment link above).

---

## 2. Technology and implementation details (backend)

### Stack (exact versions installed)

| Package | Version | Role |
|---|---|---|
| Next.js | 15.5.31 | App Router route handlers (`export const runtime = 'nodejs'`), production server |
| React / React DOM | 19.3.1 | (UI half owned by Sagnik) |
| TypeScript | 5.9.3 | strict mode, `tsc --noEmit` → 0 errors |
| Zod | 3.25.76 | every API input/output boundary + LLM response validation |
| Vitest | 3.2.7 | 76 tests, 6 files (55 backend + 21 UI, 31 Dec) |
| Tailwind CSS | 3.4.19 | (styling owned by Sagnik) |

### End-to-end data flow (`runReview`)

paste → input validation (empty/8,000-char/6,000-char/ non-Latin-ratio checks) → **deterministic rules pass (always)** → AI extraction (AI mode only; stated Confirmed/Unclear candidates with native strict `json_schema`) → **verification gate** (Zod shape + normalized-whitespace quote verification; failed quotes → unlabeled `needsManualReview`; rules override: vague quote → Unclear, negation → constraint, conflict → Unclear) → merge/dedupe (one item per single-value tracked category, stricter label wins; features may keep multiple distinct items) → deterministic **Missing-category resolution** (a category is Missing only if no verified Confirmed/Unclear item covers it — an Unclear mention is never duplicated as Missing) → deterministic builders (brief/checklist/questions/summaryCounts) → coverage scorecard → typed `ReviewResult`.

`runReplyUpdate` reuses the same pipeline pieces on the reply text (quotes verified against the reply), then merges per tracked category, rebuilds everything with the same builders, and emits `changes`/`changeTrail`/before-after coverage.

### Gemini integration (exact)

- Endpoint: `POST https://generativelanguage.googleapis.com/v1beta/openai/chat/completions` (OpenAI-compatible), `Authorization: Bearer <GEMINI_API_KEY>`.
- Primary: **`gemini-2.5-flash`** with `reasoning_effort: "low"`; fallback: **`gemini-3.1-flash-lite`** (no `reasoning_effort`), attempted immediately on HTTP 429/5xx, timeout/network error, invalid JSON, empty content, or Zod mismatch.
- `temperature: 0`, `max_tokens: 3000`, native `response_format` `{ type: 'json_schema', json_schema: { name: 'stated_points', strict: true, … } }` with `additionalProperties: false` everywhere; LLM `fieldKey: 'none'` maps to `undefined` in code.
- 15 s `AbortController` timeout per attempt; both models failing → typed `AIFallbackError` → pipeline converts to a rules-only fallback result (HTTP 200).
- The LLM only extracts **stated** items (Confirmed/Unclear). Missing categories are computed deterministically by rules (`quote: null` by construction) — this keeps Missing labels 100% deterministic and shrinks LLM output.

### `GEMINI_API_KEY` handling (server-only)

- Read from `process.env.GEMINI_API_KEY` at call time inside `aiAdapter.ts` only. Never `NEXT_PUBLIC_`, never logged, never returned, never hardcoded.
- `web/.env.example` contains only the placeholder `GEMINI_API_KEY=YOUR_GOOGLE_AI_STUDIO_KEY_HERE`. `.env.local`/`.env*.local`/`*.key` are git-ignored (root `.gitignore`); `git ls-files` contains no `.env.local` and no `*.key` files. Google-key-prefix scan over tracked files: **0 real keys** (the only literal matches of the scan token are inside the team's own prompt documents, which quote the scan command itself — no credential material anywhere in source, docs, responses, or logs).
- Missing/empty key at runtime → rules-only fallback with warning (HTTP 200), no crash, and **no fetch call is made**.

### Test results (real, from the actual run)

```
✓ tests/backend/rules.test.ts       (13 tests)
✓ tests/backend/verifier.test.ts    (12 tests)
✓ tests/backend/aiAdapter.test.ts    (9 tests)
✓ tests/backend/pipeline.test.ts    (12 tests)
✓ tests/backend/replyMerge.test.ts   (9 tests)

Test Files  5 passed (5)
     Tests  55 passed (55)
```

*(31 Dec: Sagnik's UI suite adds 21 tests in `web/tests/ui/uiLogic.test.ts` → **76/76 total** across 6 files; `npx tsc --noEmit` 0 errors; clean production build — see `docs/UI_UX_REPORT.md` §3.)*

Plus: `npx tsc --noEmit` → 0 errors; `npm run build` → clean production build (routes `/api/review`, `/api/reply-update` registered as dynamic Node handlers).

### Live smoke results (production build, real `curl`, all captured in `docs/API_CONTRACT.md`)

- `POST /api/review` bakery, `rules-only` → HTTP 200 in **4 ms**; every Confirmed/Unclear quote verified as a substring of the original; counts consistent; coverage total 7; questions sorted.
- `POST /api/review` bakery, `ai` → HTTP 200, **`modeUsed: 'ai'`, `modelUsed: 'gemini-2.5-flash'`, 1,701 ms**; quote invariant held on AI-sourced points; no key material in the response body.
- `POST /api/reply-update` (SAMPLE_REPLY over the bakery baseline) → HTTP 200; **beforeCoverage 0/7 → afterCoverage 7/7**; all 7 categories `newly_confirmed`; `changeTrail` logged each transition incl. `Added constraint from reply: "no online ordering"`; reply quotes verified against the reply text; `originalText` preserved as the original request.
- Empty text → HTTP 400 with the exact contract string `"Paste a project request to review."`

### Privacy & security model

- Pasted text is processed in server memory for that request only — no database, no accounts, no stored history, no auto-send.
- Rules-only mode makes zero external AI calls; AI mode discloses Google AI Studio usage (`gemini-2.5-flash`, fallback `gemini-3.1-flash-lite`).
- No secrets in client code, responses, logs, or git history (scan above).

---

## 3. Changes from the original proposal (backend explanation — ready to paste, ~210 words)

Round 1 planned the LLM slot as Groq API Free Plan (`openai/gpt-oss-20b`), explicitly marked "availability and exact limits to confirm before enabling". Pre-enablement testing found `openai/gpt-oss-20b` was no longer served by the team's Groq account (only `qwen/qwen3.8-27b` was live as a chat model). Candidate tests showed `gpt-oss-20b` wrapped quotes in extra quote characters (0/5 verbatim substring matches on a negation test), labeled "simple and user-friendly" as Confirmed, and omitted Missing categories — failing BriefReady's core "no assumptions shown as facts" rule. Groq's available `qwen/qwen3.8-27b` was fast (1.7–2.6 s) with verbatim quotes, but hit Groq Free's 1,000 output-tokens/min cap after one ~922-token response (HTTP 429 on the next paste), carries a 100 requests/day free cap, returns the string "None" instead of `null` for Missing quotes, mis-tags Missing categories, and has no ZDR route. We therefore switched the AI-adapter slot to Google AI Studio Free Plan: `gemini-2.5-flash` (primary, native strict `json_schema` outputs, verified verbatim quotes in ~1.7–4.9 s in our tests, higher token headroom for interactive judge use) with `gemini-3.1-flash-lite` as automatic fallback, and a direct key with no third-party relay between user text and the model. The Round 1 hybrid architecture is unchanged: deterministic rules still gate every item, the verification gate still removes unverified quotes, and rules-only fallback still guarantees HTTP 200. One refinement within Round 1's design: Missing categories are now computed deterministically by the rules layer (Round 1's Missing-category check) while the LLM only extracts stated Confirmed/Unclear candidates, making Missing labels 100% deterministic and cutting output size/latency.

*(AI & external services disclosure: runtime optional extraction via Google AI Studio Gemini API; OpenCode + AI coding models assisted code generation during the official build window — all code reviewed and tested by the team; libraries: Next.js, React, Tailwind CSS, Zod, Vitest (open-source, respective licenses); ISO/IEC/IEEE 29148-2018 remains a background reference on requirement quality only.)*

---

## 4. Draft certificate role lines for Sai (personalize in his own words before submitting)

> **Rules require these in Sai's own words.** Review and edit each line so it matches what he personally built and can explain live to judges; keep only module names that match his real commits.

- Option 1 (~133 chars): `Sai Tanmaya Nayak — Backend & verification lead: built the rules engine, quote-verification gate, Gemini AI adapter and API routes.`
- Option 2 (~133 chars): `Sai Tanmaya Nayak — Built BriefReady's extraction and verification pipeline, rules engine, Zod validation, API routes and deployment.`
- Option 3 (~135 chars): `Sai Tanmaya Nayak — Backend: deterministic rules engine, verification gate, Gemini adapter with fallback, reply-merge API and 55 tests.`

**Backend module ownership (backed by git commits on this identity):** `web/src/lib/schema.ts`, `normalize.ts`, `vagueTerms.ts`, `rulesEngine.ts`, `verifier.ts`, `aiAdapter.ts`, `builders.ts`, `coverage.ts`, `replyMerge.ts`, `pipeline.ts`, `samples.ts`, `web/src/app/api/review/route.ts`, `web/src/app/api/reply-update/route.ts`, `web/tests/backend/**`, `docs/API_CONTRACT.md`, deployment configuration.

---

## 5. How this maps to Round 2 judging (100 points — from `BriefReady_Problem_Statement.docx.pdf`)

| Criterion | Pts | Where it is evidenced | Backend status (29 Dec) |
|---|---|---|---|
| Core workflow runs end to end | 30 | Full journey live-verified on `https://briefready-neon-alpha.vercel.app`: paste → validation → labeled points with verified quotes (highlighted in the original panel) → editable brief/checklist/questions → reply update with diff/trail → coverage. UI shipped 31 Dec (`web/src/app/page.tsx` + `web/src/components/**`, Sagnik) and auto-deployed; live APIs re-verified 31 Dec (rules 9 ms · AI `gemini-2.5-flash` ~1 s · Local). | ✅ Full journey live (UI + backend) |
| Technical depth and reliability | 25 | §1–§2 of this report: exact stack versions, end-to-end data flow, Gemini adapter (strict `json_schema`, 15s timeout, two-model fallback), verification gate, 3-mode extraction (AI / Local / Rules), 76/76 Vitest tests (55 backend + 21 UI), `tsc --noEmit` 0 errors, clean build, AI-failure never yields HTTP 500 (rules-only fallback verified with mocked 429/503/garbage + real no-key run). | ✅ Documented and machine-verified; deploy rebuilds automatically from GitHub on every push. |
| Progress against the plan | 20 | §1 maps Round 1 features F1–F8 to delivered backend code with the test/curl proof for each; §3 explains the one direction change (Groq → Gemini) with measured evidence and why it is the better call; deferred items (multi-turn chains) are named with rationale instead of stubbed silently. | ✅ |
| The three improvements you named | 15 | Named in `README.md` §10 ("Three named improvements: Round 2 and Round 3 targets") — evidence highlighting, client reply update, coverage scorecard — each with a concrete Round 2 delivery **and** a substantial Round 3 target (offset-refresh after edits; full re-verification + visible change trail; coverage validated on the 15-request set). Round 2 level: §1 "The three named improvements — backend share" + `docs/UI_UX_REPORT.md` §1 (UI share) — all three Done, test-verified. | ✅ Named with R2+R3 targets; R2 complete (both halves). R3 targets are planned, not cosmetic. |
| Usability so far | 10 | UI shipped 31 Dec: welcome card + 3-step mini guide, 4 sample chips, 3-mode switch (AI / Local / Rules), icon+text labels, highlighted quotes, copy feedback + fallback, privacy/About modals, responsive layout; `docs/API_CONTRACT.md` + `docs/ROUND2_USABILITY_WALKTHROUGH.md` give a judge everything needed unaided. | ✅ Live UI + documented walkthrough |

**Round 2 submission-requirements coverage (backend half):** functional MVP ✅ (backend live) · public repo ✅ `https://github.com/Tanmaya-Nayak/BriefReady` · deployed link ✅ · architecture + technical decisions ✅ (§2–§3) · APIs/AI models/libraries details ✅ (§2) · user-testing evidence ⏳ (15-request collection in progress; nothing fabricated) · per-member contribution ✅ for Sai (§4 + README role table); **Sagnik's contribution statement and `docs/UI_UX_REPORT.md` remain his to write.**
