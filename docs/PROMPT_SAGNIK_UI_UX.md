# PROMPT FOR SAGNIK MUKHERJEE — UI / UX ONLY (paste into OpenCode on Sagnik's machine)

You are building the **FRONTEND UI / UX ONLY** of **BriefReady** for the **XH-1 Hackathon — Round 2 (The Build)**.

## 1. Who you are building for and the team split (STRICT BOUNDARIES)

- **Team:** `HOGWARTS_COD3RS` — KIIT University, 3rd-year BTech CS.
- **Member 1 — Sai Tanmaya Nayak** (GitHub: `https://github.com/Tanmaya-Nayak`) — **BACKEND OWNER.**
  - Owns: Next.js scaffold, `web/src/lib/**` (schema, rules engine, verifier, Gemini AI adapter, builders, coverage, reply-merge, pipeline, samples), `web/src/app/api/**` routes, backend tests in `web/tests/backend/**`, and `docs/API_CONTRACT.md`.
- **Member 2 — Sagnik Mukherjee** (GitHub: `https://github.com/sagnikmukherjeecode`) — **UI / UX OWNER (you).**
  - Skills: React, Tailwind CSS, UI/UX, wireframing, user research, accessibility testing, technical documentation.
  - **You own ALL user-facing screens, components, styling, interactive states, accessibility, copy/edit/highlight UX, and UI logic helpers.**

### STRICT FILE OWNERSHIP — DO NOT TOUCH SAI'S FILES
You MAY create and edit ONLY:
- `web/src/app/page.tsx` (replace Sai's placeholder — it has a comment `{/* PLACEHOLDER ONLY — Sagnik Mukherjee owns and replaces this file with full UI/UX */}`).
- `web/src/components/**` (all your UI components — create this folder).
- `web/src/utils/**` (your pure UI helper functions, e.g. `web/src/utils/uiLogic.ts` for quote highlight ranges, deriving counts/brief from edited points, label formatting — create this folder; do NOT put files in `web/src/lib/`).
- `web/src/app/globals.css` (Tailwind styles, custom highlight/badge styles — keep the Tailwind import working with the installed Tailwind version).
- `web/src/app/layout.tsx` (you may set nice fonts via `next/font` and page metadata/title — keep `<html lang="en"><body>...</body></html>` simple and compatible with Tailwind).
- `web/tests/ui/**` (your Vitest unit tests for UI helpers — never touch `web/tests/backend/**`).
- `docs/UI_UX_REPORT.md` and `docs/ROUND2_USABILITY_WALKTHROUGH.md` (your docs — never overwrite Sai's `docs/API_CONTRACT.md` or `docs/ROUND2_BACKEND_REPORT.md`).

**NEVER create or edit (Sai owns these 100%):**
- `web/src/lib/**` (including `schema.ts` and `samples.ts` — **import types and samples from them, never edit them**).
- `web/src/app/api/**`
- `web/tests/backend/**`
- `web/package.json` dependencies (use only packages already installed by Sai: `next`, `react`, `react-dom`, `zod`, `tailwindcss`; tests use `vitest` already in devDependencies). Do NOT add new npm packages. If you must run scripts, use existing `npm run dev`, `npm run build`, `npm run test`, `npx tsc --noEmit` (if `test` script is missing, run `npx vitest run tests/ui` without editing `package.json`, or only append a script key after `git pull` — never delete existing keys).

## 2. Prerequisite & Git workflow (so Sai and Sagnik never overwrite each other)

1. **Sai's scaffold must exist in GitHub first.** Clone the repo (or if already cloned, `git pull origin main`) and verify these files exist:
   - `web/package.json`, `web/src/lib/schema.ts`, `web/src/lib/samples.ts`, `docs/API_CONTRACT.md`.
   - If `web/src/lib/schema.ts` or `web/package.json` does NOT exist yet → **STOP** and tell the user: *"Sai's scaffold isn't pushed yet. Ask Sai to push Phase 1 scaffold first, then re-run me."* Do NOT invent your own `schema.ts`.
2. Install dependencies: `cd web && npm install`.
3. Git identity on Sagnik's machine — MUST be Sagnik's own identity (never Sai's):
   - Run `git config user.name "Sagnik Mukherjee"` and set `git config user.email "<Sagnik's own GitHub email>"` (ask user for Sagnik's email if not already set in `git config user.email`; never use `saitanmayanayak2006@gmail.com`).
4. Work on `main` (files are 100% disjoint from Sai's so merges are clean). Before every push:
   - `git add <only your owned files>` (never `git add -A` blindly without checking `git status` — never commit `.env.local`, `.next/`, `node_modules/`).
   - Commit with clear messages like `feat(ui): build review dashboard, evidence highlight and reply-diff UI`.
   - `git pull --rebase origin main` then `git push origin main` (ask user before the first `git push` if they haven't authorized pushing).
5. **Developing while Sai's backend is still being built (or without burning Gemini API quota):**
   - Once Sai's API routes exist in your checkout, `cd web && npm run dev` runs BOTH your UI and `/api/review` + `/api/reply-update` locally in one server.
   - Use **`mode: "rules-only"`** during most UI testing so tests run in <50ms and use zero Gemini quota. Test `mode: "ai"` only a couple of times for final integration (if `GEMINI_API_KEY` is not set on Sagnik's machine, backend returns a valid `rules-only-fallback` response with `meta.warning` — your UI must display that banner cleanly!).
   - For unit tests of `uiLogic.ts` and for early UI component testing before routes exist, use real example JSON responses from `docs/API_CONTRACT.md` (Sai includes real captured JSON responses there) as local mock fixtures inside `web/tests/ui/` (never modify `web/src/lib/`).

## 3. READ FIRST (context & scoring)

- Read `docs/API_CONTRACT.md` (authoritative contract + real JSON examples), `web/src/lib/schema.ts` and `web/src/lib/samples.ts` (import from here), `README.md` / `docs/BriefReady_Round1.pdf` (wireframe, labels, edge cases), and `BriefReady_Problem_Statement.docx.pdf` (rules & submission integrity).
- **How Round 2 is scored — your UI directly drives these points:**
  1. **Core workflow runs end to end (30 pts):** *"A judge opens your link and completes the main journey without being talked through it. Rough edges are expected this early; a broken middle is not."*
     → Judge can open the deployed link with ZERO instructions and: pick a one-click sample (or paste text) → click **Review brief** → understand Confirmed/Unclear/Missing immediately → click an item to highlight its quote → edit an item → load & apply a sample client reply and understand what changed → copy brief/questions → toggle Rules-only mode. **No dead buttons, no console crashes, no blank panels, no raw error traces.**
  2. **Technical depth & reliability (25 pts):** clean typed React state flow from `ReviewResult` / `ReplyUpdateResult` → local editable state → live derived counts/brief/highlight offsets; proper loading/error/fallback banners; verification re-check on user edits.
  3. **Progress against plan (20 pts):** match the Round 1 PDF wireframe and features F1–F8 faithfully (see Section 7). Nothing fake or static.
  4. **The three improvements (15 pts) — UI share is huge:**
     - Evidence highlighting: real `<mark>` character-offset highlights in the Original Request panel, keyboard accessible, honest handling for Missing/reply/unverified items.
     - Client reply update: real Before/After table from `changes`, visible change trail from `changeTrail`, before→after coverage, unverified reply quotes box, updates main review state.
     - Coverage scorecard: live 7-category scorecard with reasons and covered/unclear/missing status that updates with edits and reply updates.
  5. **Usability so far (10 pts):** *"Can someone who did not build it find their way through the part that works?"* → plain-English microcopy, 1-line legend for each label, helper hint `"Click any Confirmed/Unclear item to see its exact words in the original"`, clear visual hierarchy, obvious primary CTA, accessible contrast & focus states.

## 4. SHARED API CONTRACT (VERBATIM — READ TYPES FROM `@/lib/schema`, NEVER REDECLARE DIFFERENTLY)

`web/src/lib/schema.ts` (owned by Sai) exports these exact types and Zod schemas (`reviewResultSchema`, `replyUpdateResultSchema`). In TypeScript UI code use `import type { ReviewResult, ReviewPoint, Label, ReplyUpdateResult, ManualReviewItem } from '@/lib/schema'` and `import { SAMPLES, SAMPLE_REPLY } from '@/lib/samples'`.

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

### How to call the backend endpoints
1. **`POST /api/review`**
   - Body: `{ text: inputText, mode: rulesOnly ? 'rules-only' : 'ai' }`
   - Non-2xx → parse `{ error }` JSON and show `error` in a friendly inline error banner with a **Retry** button (never throw unhandled).
   - `200` → `reviewResultSchema.parse(await res.json())` (or safeParse — on mismatch show friendly error banner, never white-screen).
   - Empty input / >8,000 chars: block in UI *before* fetching with a helpful inline message (`"Paste a project request to review."` / `"Max 8,000 characters — please trim."`).
2. **`POST /api/reply-update`**
   - Body: `{ originalText: review.originalText, replyText: replyInput, currentPoints: points, mode: rulesOnly ? 'rules-only' : 'ai' }` (passing current UI `points` respects any label edits the user made).
   - Non-2xx → show `{ error }` in reply panel's error banner with Retry.
   - `200` → parse with `replyUpdateResultSchema`; update main `review`, `points` from `data.review.points`, reset brief/checklist edit state from `data.review`, and render diff panel (`changes`, `changeTrail`, `beforeCoverage`, `afterCoverage`, `replyNeedsManualReview`).
   - Response time can be 3–30s in AI mode → keep `isApplyingReply` spinner state and clear status text `"Extracting and verifying client's reply…"`.

### Sample fixtures from `@/lib/samples`
- `SAMPLES` is `{ id: string; label: string; text: string }[]` with ids `bakery`, `negation`, `contradiction`, `detailed`. Render a button chip per sample labeled `s.label` (clicking fills the input textarea AND optionally auto-runs review — best UX: clicking a sample chip fills textarea immediately; have a clearly visible primary **Review brief** button. Even better for judges: clicking a sample chip fills the text, and if you auto-run, show loading state immediately. Choose one consistent behavior and label it clearly — recommended: click chip fills text + focuses/highlights Review button, plus a small `"Try sample"` one-click auto-run or just fill; simplest & foolproof: click chip fills textarea, user clicks big **Review brief** — and write that in the 1-line hint `"Pick a sample or paste your own request, then click Review brief"`).
- `SAMPLE_REPLY` is `{ label: string; text: string }` → button `"Load sample client reply"` sets reply textarea to `SAMPLE_REPLY.text`.

## 5. `GEMINI_API_KEY` — UI RULES
- The browser **never** sees or touches `GEMINI_API_KEY`. Never use `process.env.NEXT_PUBLIC_GEMINI_API_KEY`, never read env keys in client components, never render keys in UI.
- All LLM calls happen on the server via `/api/review` and `/api/reply-update`. Your `fetch` calls go only to those relative same-origin endpoints.
- Privacy modal must accurately explain: AI mode sends the pasted text to the server which calls Google AI Studio (`gemini-2.5-flash`, fallback `gemini-3.1-flash-lite`) for extraction; Rules-only mode makes **zero** external AI calls; nothing is stored in a database; no auto-send.

## 6. Pure UI helper module (`web/src/utils/uiLogic.ts`) — unit-test this thoroughly

Write clean pure functions here and import them in components (makes UI logic testable with Vitest in `web/tests/ui/uiLogic.test.ts` without needing a browser):

1. `normalizeText(s: string): string` → `s.replace(/\s+/g, ' ').trim()`.
2. `findQuoteRange(sourceText: string, quote: string | null | undefined): { start: number; end: number } | null`
   - Finds the quote in `sourceText` and returns **exact character indices into the original `sourceText`** (so `<mark>` slices `sourceText.slice(start, end)` and preserves original newlines/formatting!).
   - How to map normalized positions back to original indices: iterate original chars, build `normChars` and `origIndex[]` where runs of whitespace collapse to a single `' '` (mapped to the first whitespace char's index), trimmed of leading/trailing space. Find `normalizeText(quote)` in normalized string (case-sensitive first; if not found, try case-insensitive match only if exact contiguous words match). Convert normalized start/end back via `origIndex` (end = `origIndex[normEnd - 1] + 1`). Return `null` if `quote` is empty/null or not found.
   - Also export `findAllQuoteRanges(sourceText: string, quotes: string[]): { start: number; end: number; quote: string }[]` that merges overlapping ranges so you never render broken overlapping `<mark>` tags.
3. `quoteMatchesSource(quote: string | null, sourceText: string): boolean` → uses `findQuoteRange` !== null.
4. `deriveSummaryCounts(points: ReviewPoint[], needsReviewCount: number, vagueCount: number)` → computes `{ confirmed, unclear, missing, vague, needsReview }` from the **current (possibly user-edited)** `points` array so summary numbers stay truthful after edits.
5. `deriveChecklistFromPoints(points: ReviewPoint[]): { id: string; text: string; confirmed: boolean }[]` → for rebuilding/syncing checklist from points after user edits labels: Confirmed non-constraint-deliverable items → `{ confirmed: true, text: p.point }` (exclude negated constraints from positive deliverables or mark them clearly as constraints — keep negation constraints labeled `"Constraint: ..."` and not as positive scope), Missing and Unclear items → `{ confirmed: false, text: `${p.point} — To be confirmed` }`.
6. `canPromoteToConfirmed(point: ReviewPoint, originalText: string, replyText?: string): { ok: boolean; error?: string }` → a point (or edited quote) can be `Confirmed` ONLY IF `quote` is non-null and verifies against `originalText` (when `quoteSource !== 'reply'`) or against `replyText` (when `quoteSource === 'reply'`) and does not contain blatant vague terms if user edited it? Keep simple: verify quote exists in source; also warn if quote is shorter than 3 chars. If user changes label to `Confirmed` on an item whose quote doesn't verify → block and return `{ ok: false, error: 'Quote must appear word-for-word in the source text before marking Confirmed.' }`.
7. `copyTextToClipboard(text: string): Promise<'copied' | 'fallback'>` → tries `navigator.clipboard.writeText(text)` (when available & secure context) → returns `'copied'`; on rejection/unavailability, tries fallback hidden/visible textarea select + `document.execCommand('copy')` → returns `'copied'` if true, else `'fallback'`. UI on `'fallback'` shows a pre-filled selectable modal/inline box with text selected and message `"Clipboard access was blocked by the browser — press Ctrl+C (or Cmd+C on Mac) to copy."`

## 7. Exact page layout & component breakdown (match Round 1 wireframe, judge-proof)

Build `web/src/app/page.tsx` as a clean client-orchestrated page (`'use client'` where state lives, or stateful child components imported into a server `page.tsx` — either is fine, keep `'use client'` components self-contained). Use clean semantic components under `web/src/components/`:

Suggested components (you may adjust file names inside `web/src/components/` freely):
- `HeaderBar.tsx` — Title **BriefReady**, small badge `HOGWARTS_COD3RS`, tagline *“Turn a messy request into a clear brief. No assumptions shown as facts.”* Right side: `Rules-only mode: ON/OFF` switch (accessible `<button role="switch" aria-checked={...}>` or labeled checkbox styled cleanly; default OFF = AI hybrid). Toggling ON when a result already exists → automatically re-runs review with `mode: 'rules-only'` so judge immediately sees rules-only output; `Privacy note` button → opens `PrivacyModal.tsx`; `About & AI disclosure` button → opens `AboutModal.tsx`.
- `RequestInputPanel.tsx` — Left column:
  - Label **“Paste project request”**, sample chips from `SAMPLES` (wrap or flex row, clearly labeled “Try a sample:”).
  - `<textarea>` bound to `inputText`, `maxLength` soft warning at >6,000 chars (`"Getting long (6,500/8,000)"` in amber) and hard block at >8,000 (`maxLength={8000}` plus counter `0/8000` turning amber near limit).
  - Primary button **“Review brief”** (large, high-contrast, disabled when `inputText.trim() === ''` or `isLoading`), loading spinner + text `"Reviewing & verifying quotes…"` (in AI mode also show subtle hint `"AI extraction usually takes 3–8 seconds"`).
  - Secondary **“Clear”** button (clears input, results, highlights, reply update state).
  - Inline error banner with message + Retry button if last request failed.
- `OriginalRequestPanel.tsx` — Right column (read-only):
  - Heading **“Original request (read-only)”**.
  - Renders `review.originalText` inside a `<div className="whitespace-pre-wrap ...">` with `<mark>` highlights computed via `findQuoteRange(review.originalText, activeQuote)` (and optionally faint background highlights for other verified quotes, with active selected item's quote highlighted in strong yellow/green and scrolled into view via `scrollIntoView({ behavior: 'smooth', block: 'nearest' })`).
  - If selected item has `quoteSource === 'reply'`: show a calm note box under/above original panel: `"This quote comes from the client's reply, not the original request:"` + `<blockquote>` of the quote, and do NOT fake-highlight nonexistent text in the original panel.
  - If selected item is `Missing` (`quote === null`): inline note `"Not stated in the request — To be confirmed (no quote to highlight)."`
  - If selected item's quote fails to match current `originalText` (e.g. user edited quote to something unverified): inline warning `"Quote no longer matches the original text — highlight disabled until verified."`
  - Legend below panel with colored dot + pill + 1-line explanation:
    - **Confirmed** (green) — Stated clearly in the request and quote verified.
    - **Unclear** (amber) — Vague or conflicting wording — needs a specific answer.
    - **Missing** (slate/blue) — Not stated — shown as “To be confirmed” with no quote.
- `SummaryBar.tsx` — Visible once `review` exists:
  - Live counts from `deriveSummaryCounts(points, ...)`: `Confirmed X` · `Unclear Y` · `Missing Z` · `Vague terms W` · `Needs manual review N`.
  - Mode & reliability badges:
    - `modeUsed === 'ai'` → green/neutral badge `AI mode · {meta.modelUsed}`.
    - `modeUsed === 'rules-only'` → badge `Rules-only mode · no external AI called`.
    - `modeUsed === 'rules-only-fallback'` → amber info banner with `meta.warning` (or default `"AI service unavailable — showing rules-only result. Please review items manually."`).
    - `meta.languageWarning` → info banner `"Language support may be limited. Quotes remain in the original language."`
    - `meta.lengthWarning` → subtle note `"Long request (>6,000 characters) — double-check coverage."`
    - Small muted text: `Processed in {(meta.processingMs / 1000).toFixed(1)}s`.
- `ReviewPointsSection.tsx` + `PointCard.tsx` — Labeled points (the heart of the app):
  - Group or filter cleanly: filter tabs `All` / `Confirmed` / `Unclear` / `Missing` (default All grouped with subheadings: Confirmed, then Unclear, then Missing).
  - Each card:
    - Colored label pill (`Confirmed` / `Unclear` / `Missing`) — text always shown (never rely on color alone). Category chip (e.g. `constraint`, `date`, `budget`).
    - `point` title (bold, readable).
    - If `quote !== null`: `Quote: “{point.quote}”` in mono/quote style + `Quote verified` small badge (green check) when it matches source, or `Edited — unverified` warning badge if user edited it and it fails check. If `quoteSource === 'reply'` also show badge `From client reply`.
    - If `label === 'Missing'` (or `quote === null`): show **`To be confirmed`** badge/text instead of a quote — never render `"null"` or `"None"`.
    - `reason` in plain text (muted).
    - Source tag tiny (`rules` or `AI`).
    - Click card (or click `"Highlight evidence"` button on card — make the card a keyboard-focusable control or put a real `<button>` for highlight so nested Edit button doesn't cause nested-button HTML issues! **Important HTML validity rule:** do NOT nest `<button>` inside `<button>`. Make card a `<div>` with a real `<button>` for the main select/highlight area and separate sibling `<button>` for `Edit`, or make whole card clickable `div role="button" tabIndex={0}` with `onKeyDown` for Enter/Space and stopPropagation on inner Edit button. Prefer the cleanest valid-HTML approach).
    - Behavior on click/highlight: set `selectedPointId` and active highlight in Original panel (per rules above); for Missing show the `"Not stated..."` note (no fake highlight); `Escape` clears selection.
    - `Edit` button → inline edit form: edit `point` text, edit `quote` (shown for Confirmed/Unclear, or input when promoting Missing to Confirmed/Unclear), label `<select>` (`Confirmed`, `Unclear`, `Missing`). On **Save**:
      - If label `Missing` → force `quote: null`.
      - If label `Confirmed` or `Unclear` → verify quote against its source (`originalText` or reply text if `quoteSource === 'reply'`). For `Confirmed`, enforce `canPromoteToConfirmed`; if fails → show inline error and keep form open (do not save invalid Confirmed). For `Unclear` with a non-matching quote → either reject with `"Quote must be copied exactly from the source text"` (cleanest — keeps 100% quote invariant!) and keep form open. **Recommended: always require quote to match source verbatim for any non-Missing saved item.** This guarantees Sagnik's UI *also* keeps the 100% verified-quote invariant after manual edits.
      - On successful save → update `points` state; update summary counts via `deriveSummaryCounts`; offer/auto-run `"Sync brief & checklist from points"` (see Draft Brief below).
- `ManualReviewBox.tsx` — Always visible when `review` exists:
  - Heading: `Needs manual review` + count badge (`0` green/neutral when empty).
  - 1-line explainer: `"AI suggestions whose quotes could not be found word-for-word in the original text are removed from your brief and listed here without labels."`
  - When 0 items → calm line: `"All extracted quotes were verified against the source text (0 unverified items)."`
  - When items exist → amber-bordered list showing `point` and `attemptedQuote` (if any) and `reason` — **NO Confirmed/Unclear/Missing pill anywhere in this box**.
- `BriefAndChecklist.tsx` — Side-by-side two cards:
  - **Draft brief (editable):** render clean formatted brief from state initialized from `review.brief` (`summary` textarea/input, `confirmed` bullet list with per-item text edit & delete, `toBeConfirmed` list under clear heading **“To be confirmed”** — plus a single **“Copy brief”** button that formats a clean plain-text brief with headings `Summary`, `Confirmed`, `To be confirmed`). Also a **“Rebuild from current labeled points”** button that regenerates brief text from current `points` (Confirmed only in Confirmed section; Missing/Unclear in To be confirmed) so after a user changes a label they can refresh the brief in one click. Mention in small helper text: `"Brief facts come only from Confirmed items. Edits here are local to your draft."`
  - **Checklist (editable):** list from state initialized from `review.checklist` (and rebuildable from points via same button or its own sync). `confirmed: true` items render checked/normal; `confirmed: false` render with `To be confirmed` suffix badge and unchecked box, visually muted — never presented as agreed scope. Users can toggle check locally and edit item text. **Copy checklist** button formats plain text (`[x]` for confirmed, `[ ]` for to-be-confirmed with `(To be confirmed)` label).
  - Both Copy buttons use `copyTextToClipboard` and show `"Copied!"` toast/button feedback for 2s or fallback modal per Section 6.
- `QuestionsSection.tsx` — **Client questions (prioritized, copy-ready):**
  - Ordered list by `priority` (show `1.`, `2.`, … with rank badge `#1` etc.), question text in clear font, `blocks` chip (e.g. `blocks scope`, `blocks timeline`, `blocks feasibility` — format nicely replacing `blocks ` or keep exact string cleanly).
  - Per-question `[Copy]` button + top-right `[Copy all questions]` button (numbered plain-text list). Feedback `"Copied!"` / clipboard fallback.
- `CoverageScorecard.tsx` — Improvement 3, visible whenever `review` exists:
  - Header: **Coverage scorecard** + big fraction `{coverage.covered}/{coverage.total} covered` + accessible progress bar (`role="progressbar"` with `aria-valuenow` etc.).
  - 7 rows (or responsive grid cards) for `coverage.categories`: category `label`, status pill (`Covered` green / `Unclear` amber / `Missing` gray — map from `'covered' | 'unclear' | 'missing'`), and plain `reason` text.
  - Honest caption at bottom: `"Coverage measures which tracked categories are explicitly stated with verified quotes — it does not guarantee the project is ready. Always review open Unclear items."`
  - When a reply update has just been applied, show a comparison banner: `Coverage before reply: {beforeCoverage.covered}/{beforeCoverage.total} → after reply: {afterCoverage.covered}/{afterCoverage.total}`.
  - Note on live updates after local point label edits: recompute displayed category statuses locally in `uiLogic.ts` if simple, OR keep server `review.coverage` as baseline and add a small `"Re-run review to refresh scorecard"` hint after manual edits (acceptable — just don't show contradictory numbers without explanation; simplest accurate option: recompute coverage locally from current `points` by `fieldKey` using same rule — Confirmed covering `fieldKey` → covered, Unclear → unclear, else missing — and test it). Choose local recompute from `points` so scorecard is truly live after edits too!
- `ReplyUpdatePanel.tsx` — Improvement 2, prominent section below brief/questions (or step-2 card with subtle accent border so judges immediately notice it):
  - Header: **Client reply update** + subtitle `"Paste what the client replied. We verify quotes against the reply and show exactly what changed — nothing unverified becomes fact."`
  - `<textarea>` for `replyText` + character counter (`0/8000`) + buttons: `[Load sample client reply]` (fills `SAMPLE_REPLY.text`), `[Apply client reply]` (primary, disabled while `isApplyingReply` or `replyText.trim() === ''` or no `review`), and once a reply update is applied: `[Reset to original review]` (secondary — restores saved `initialReviewSnapshot` React state in memory instantly, clears diff/trail/reply errors, shows confirmation `"Restored original review"` — zero extra API call).
  - Inline error banner + Retry on failure; loading spinner on Apply.
  - Results of `ReplyUpdateResult` (`replyResult` state):
    - **Before vs After table** (responsive: real `<table>` on desktop with horizontal scroll wrapper on mobile, or stacked cards on small screens):
      Columns: `Category` (`c.label`), `Before` (label pill + `c.beforeText`), `After` (label pill + `c.afterText`), `Change` (status badge mapped nicely: `newly_confirmed` → `"Newly confirmed"` green, `updated` → `"Updated"` blue, `still_to_confirm` → `"Still to be confirmed"` amber, `unchanged` → `"Unchanged"` gray, `now_unclear` → `"Now unclear"` amber).
      Highlight rows where `status !== 'unchanged'` subtly so changes pop out visually.
    - **Change trail** card: bulleted/numbered list of `changeTrail` strings (render text as-is from backend — never invent extra claims; if empty, show `"No tracked fields changed."`).
    - **Unverified quotes from reply** (`replyNeedsManualReview`): amber box, same unlabeled treatment as `ManualReviewBox` — show `point`, `attemptedQuote`, `reason`, explainer `"These quotes from the reply could not be verified word-for-word and were NOT added to the brief."` Show clean `"0 unverified reply quotes"` state when empty.
- `PrivacyModal.tsx` & `AboutModal.tsx` — accessible `<div role="dialog" aria-modal="true" aria-labelledby="...">`, close button + Escape key closes + backdrop click closes, focus moves into modal on open.
  - **Privacy modal:** what happens to pasted text (processed in server memory for that request, no database, no account, no stored history on server; AI mode ON sends text to Google AI Studio Gemini API for extraction; Rules-only mode ON sends text only to your own Next.js server and calls no external AI; original text never auto-sent to any client — copying is manual by user). Include tip: *"Avoid pasting confidential personal data; use anonymised requests for testing."*
  - **About / Disclosures modal:**
    - Team **HOGWARTS_COD3RS** — KIIT University, 3rd-year BTech CS.
    - **Sai Tanmaya Nayak** (`https://github.com/Tanmaya-Nayak`) — Backend & verification (rules engine, quote verification, Gemini AI adapter, API routes).
    - **Sagnik Mukherjee** (`https://github.com/sagnikmukherjeecode`) — Frontend & UI/UX (interactive review dashboard, evidence highlighting, reply update & diff views, accessibility, usability testing & documentation).
    - AI models used in product: `gemini-2.5-flash` (primary) and `gemini-3.1-flash-lite` (fallback) via Google AI Studio API when AI mode is on.
    - AI coding assistance disclosure: built with AI-assisted coding tools during the official build window; reviewed and tested by team members.
    - Standard reference note (from Round 1 plan): informed by ISO/IEC/IEEE 29148-2018 requirement-quality concepts (background reference only).
- `Footer.tsx` — Exact text: `Draft review — verify before sending. No integrations. No auto-send. Built by HOGWARTS_COD3RS (Sai Tanmaya Nayak & Sagnik Mukherjee).`

### State & edge cases you MUST handle cleanly
- Initial empty state (before any review): friendly welcome card with 3-step mini guide (`1. Paste or pick a sample request` → `2. Click Review brief` → `3. Check evidence, fill gaps or apply a client reply`) and disabled/hidden results-only sections so the page never looks broken or empty-broken.
- Re-running review on new text resets `replyResult`, `replyText` (or keeps reply text? clear `replyResult` and reset snapshot so stale diffs from a different request never linger), `selectedPointId`, and resets editable brief/checklist state from new `review`.
- User toggles `Rules-only mode` ON after an AI review: automatically triggers `runReview` with current `inputText` (or `review.originalText`) in `rules-only` mode so judges see instant deterministic output.
- User edits points locally: summary counts and local coverage recompute from `points`; show small hint `"Labels edited locally — click 'Rebuild from current points' to sync brief & checklist, or re-run review to re-verify everything."`
- Vague terms display: include a compact **Vague terms detected** strip/chips (`review.vagueTerms` showing `phrase` + tooltip/inline `reason`, clicking a vague term can select the matching Unclear point if quote overlaps) — makes Round 1's vague-term feature visible to judges (backend returns `vagueTerms`).
- Responsive design: mobile-first stacking, desktop 2-column for Input/Original and Brief/Checklist, max width container (`max-w-7xl mx-auto px-4`), readable font sizes (`text-base`), generous spacing, no horizontal page overflow (`overflow-x-auto` on tables/code/quotes).
- Accessibility:
  - Every `<textarea>`, `<input>`, `<select>` has an associated `<label htmlFor>` or `aria-label`.
  - All interactive controls are real `<button>`/`<input>`/`<select>`/`<a>` elements (no click-only `<div>` without keyboard handler).
  - Visible focus rings (`focus-visible:ring-2`), sufficient color contrast (dark text on soft tinted backgrounds for pills — e.g. `bg-green-100 text-green-900`, `bg-amber-100 text-amber-900`, `bg-slate-200 text-slate-900`).
  - `aria-live="polite"` on status/toast/copied announcements and loading status text.
  - `<mark>` styled with clear background + subtle bottom border so highlights are visible beyond color alone.

## 8. Tests & verification you must run (`web/tests/ui/**` + real build)

Write Vitest tests in `web/tests/ui/uiLogic.test.ts` (and a second file `web/tests/ui/uiFixtures.test.tsx` only if needed — keep pure TS tests to avoid extra dependencies) covering at least:
1. **Quote range mapping:** multiline quote in source (`"Launch by\n 12 May"` with quote `"Launch by 12 May"`) returns indices such that `sourceText.slice(start, end)` contains the right words (`normalizeText(slice)` equals normalized quote); repeated phrase picks first exact match; non-existent/empty/null quote returns `null`; case-insensitive fallback works when allowed.
2. **Overlapping quote merge:** `findAllQuoteRanges` returns non-overlapping sorted ranges (no broken nested `<mark>` spans).
3. **Derived counts after label edits:** changing an Unclear item to Confirmed updates `deriveSummaryCounts` correctly and keeps Missing count accurate.
4. **Confirmed-only brief/checklist derivation:** `deriveChecklistFromPoints` never marks a `Missing` or `Unclear` point as `confirmed: true`; Missing items always show `To be confirmed` in derived text.
5. **Manual promotion safety (`canPromoteToConfirmed`):** Missing item promoted to Confirmed with a quote that IS verbatim in source → `ok: true`; quote paraphrased (not in source) → `ok: false`; `quote: null` → `ok: false`. Reply-sourced quote verifies against `replyText` not `originalText`.
6. **Coverage recompute helper** (if you implement `computeCoverageFromPoints`): covered + unclear + missing statuses match points' `fieldKey` and labels; failed-quote edited-unverified items don't count as covered.
7. **Contract fixtures sanity:** parse a real example `ReviewResult` and `ReplyUpdateResult` from `docs/API_CONTRACT.md` with `reviewResultSchema` / `replyUpdateResultSchema` (import from `@/lib/schema`) → pass, and verify every non-Missing `quote` verifies via `quoteMatchesSource` (proving your UI helpers agree with backend contract). Also verify `SAMPLE_REPLY.text` and `SAMPLES` import cleanly.

Run and pass before finishing:
- `cd web && npx tsc --noEmit` → 0 errors.
- `cd web && npx vitest run tests/ui` (or `npm run test` if it runs all tests including Sai's — run full `npm run test` too so you know Sai's tests aren't broken by anything, though you shouldn't have touched his files) → all UI tests pass.
- `cd web && npm run build` → clean production build with zero TypeScript/ESLint build-blocking errors (if Next lint complains about unescaped quotes in JSX like `'` or `"`, fix with `&apos;` / `&quot;` or `{'...'}` — make sure build is green!).
- **Live integration smoke test (required):**
  - Start dev or production server locally (`npm run build && npm run start` in background on an available port).
  - Verify `GET /` returns HTTP 200 and HTML includes `BriefReady`, `HOGWARTS_COD3RS`, `Review brief`.
  - Call `POST /api/review` with bakery sample (`mode: "rules-only"`) and `POST /api/reply-update` with `SAMPLE_REPLY` via `curl` → confirm 200 JSON shapes your UI consumes match what you rendered (check field names against `data.review`, `data.changes`, etc.).
  - Also test 400 path (`text: ""`) and confirm your UI error handler logic handles `{ error }`.
  - If `chromium` is installed on Sagnik's machine, take a headless screenshot or dump DOM (`chromium --headless --disable-gpu --dump-dom http://localhost:3000`) to confirm the page renders without runtime JS crash; if not available, verify via build + curl + code review and state honestly what you ran.
  - Kill background server when finished.

## 9. Usability self-check (Round 2 rubric = 10 pts usability + 30 pts end-to-end)

Perform this exact click-path yourself (mentally against real rendered DOM + live API responses) and document actual results in `docs/ROUND2_USABILITY_WALKTHROUGH.md` (mark anything you could only verify via API/curl vs visually honestly):
1. Open `/` as a first-time judge → understand what BriefReady does in <5 seconds without reading docs?
2. Click `Sample: Bakery (vague)` → click `Review brief` → see Confirmed (bakery website, mobile), Unclear (`modern`, `look nice`/`quickly`, `Budget is small`), Missing categories with `To be confirmed` and `quote` not shown as null.
3. Click Confirmed bakery item → see exact quote highlighted in Original request panel; press `Escape` → highlight clears.
4. Click a Missing item → see clear `"Not stated..."` explanation and NO fake highlight.
5. Check `Needs manual review` box → clearly separated, unlabeled, shows 0 state honestly.
6. Click `Edit` on an Unclear item → try changing label to Confirmed with a fake quote → blocked with clear error → fix quote to exact words from request → saves cleanly.
7. Click `Rebuild from current points` → brief & checklist update from Confirmed only → `Copy brief` and `Copy checklist` → shows `Copied!` (or clipboard fallback box).
8. Click `Copy all questions` → copies numbered list in priority order.
9. Open `Client reply update` → click `Load sample client reply` → click `Apply client reply` → see loading spinner → Before/After table (7 rows, changed rows highlighted), change trail lines, `replyNeedsManualReview` box, coverage before→after banner, and main brief/points updated.
10. Click `Reset to original review` → restores original review instantly without API call and clears diff panel.
11. Toggle `Rules-only mode: ON` → auto re-reviews without external AI → shows `Rules-only mode` badge; toggle back OFF.
12. Open `Privacy note` and `About & AI disclosure` modals → open/close via button, Escape, backdrop; check team names & GitHub links correct.
13. Check mobile narrow viewport layout (~375px) via CSS classes — no clipped buttons, tables scroll horizontally, text readable.

## 10. Docs to write (you own these two files ONLY)

1. `docs/ROUND2_USABILITY_WALKTHROUGH.md` — the 13-step judge walkthrough above with **Expected result** and **Verified result** columns (state real status — pass via browser/DOM check vs verified via API/unit test). Also include 3–5 short, genuine usability observations/improvements you made as UX lead (only real changes you actually implemented — e.g. adding 1-line label legend so non-builders understand Confirmed/Unclear/Missing, preventing nested-button accessibility bugs, explicit `To be confirmed` on Missing items, non-color status labels, clipboard fallback modal). Never invent user-testing participants or fake interview quotes.
2. `docs/UI_UX_REPORT.md` — ready for Sai/user to merge into final Round 2 submission (items 4, 5, 7, 8) and updated PDF:
   - **Features completed (UI/UX only, verified)** — bullet list mapped to F1–F8 + the UI half of all 3 improvements (Evidence highlighting, Client reply update UI, Coverage scorecard UI), plus accessibility, privacy/about modals, copy fallback, error/loading/fallback banners. Separate honestly any partially completed item.
   - **Technology and implementation details (UI/UX)** — React + Next.js App Router client components, TypeScript strict, Tailwind CSS, Zod validation of API responses at client boundary, character-index mapping algorithm for whitespace-tolerant `<mark>` highlights (`web/src/utils/uiLogic.ts`), local state derivation of counts/coverage after user edits, verification gate re-check on inline label/quote edits, snapshot-based instant reset for client reply updates, clipboard API + fallback pattern, keyboard/ARIA accessibility, responsive layout.
   - **Team info block** (exact):
     - Team `HOGWARTS_COD3RS` — KIIT University, 3rd-year BTech CS.
     - Sai Tanmaya Nayak — `https://github.com/Tanmaya-Nayak` — Backend & verification lead.
     - Sagnik Mukherjee — `https://github.com/sagnikmukherjeecode` — Frontend & UI/UX lead.
     - Runtime AI models: Google AI Studio `gemini-2.5-flash` (primary) and `gemini-3.1-flash-lite` (fallback); rules-only deterministic mode with zero external AI calls.
   - **Draft certificate role lines for Sagnik** — include notice: *"Rules require this in Sagnik's own words. Review and personalize before submitting; only claim parts you actually built and can explain live."* Provide 3 short options (~110–160 chars each):
     - `Sagnik Mukherjee — Frontend & UI/UX lead: built the interactive brief UI, evidence highlighting, reply-diff view and accessibility.`
     - `Sagnik Mukherjee — Built BriefReady's React and Tailwind interface, editable brief and checklist UX, copy flows and usability docs.`
     - `Sagnik Mukherjee — UI/UX & frontend: built the review dashboard, quote highlighting, client-reply diff UI and responsive design.`

## 11. Finish line — report back clearly

1. Commit and push only your owned files (`git pull --rebase origin main` then `git push` — ask user before pushing if not yet authorized). Verify `git status` clean and `.env.local` never staged.
2. In your final message to the user, report:
   - Real outputs of `npx tsc --noEmit`, `vitest` test counts, `npm run build`, and live server smoke checks (state honestly if visual browser check vs DOM/curl check).
   - Files created/edited (confirm zero edits inside `web/src/lib/**` and `web/src/app/api/**` via `git diff --name-only` — show this!).
   - Any integration mismatch found with Sai's backend (if an API field behaved differently from `docs/API_CONTRACT.md`, do NOT edit Sai's backend files — report it clearly to the user/Sai so Sai fixes backend, or adapt only in your UI layer if contract-compliant).
   - Reminder for user: fill real Vercel URL + GitHub repo URL in submission docs after deployment, add `GEMINI_API_KEY` in Vercel Environment Variables (Production & Preview, Root Directory `web`) and redeploy, and personalize Sagnik's certificate line in his own words.
