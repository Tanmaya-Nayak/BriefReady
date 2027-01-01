# BriefReady — UI/UX Report (Round 2)

**Owner:** Sagnik Mukherjee (Frontend & UI/UX lead) · **Team:** HOGWARTS_COD3RS
**Scope:** user-facing UI only — backend lives in `web/src/lib/**` and `web/src/app/api/**` (Sai Tanmaya Nayak).

---

## 1. Features completed (UI/UX share, verified)

Mapped to the Round 1 plan features F1–F8 and the three named improvements:

| Feature | UI implementation | Status |
|---|---|---|
| **F1. Single-request input** | `RequestInputPanel` — textarea (soft warning >6,000 chars, hard cap 8,000 with live counter), 4 one-click sample chips (`SAMPLES`), primary **Review brief** CTA, **Clear** button | ✅ built & verified |
| **F1b. Original alongside review** | `OriginalRequestPanel` — read-only original text beside the review, `whitespace-pre-wrap`, legend below | ✅ built & verified |
| **F2. Extraction display** | `ReviewPointsSection` + `PointCard` — points grouped under Confirmed/Unclear/Missing with filter tabs (All/Confirmed/Unclear/Missing), category chips, `rules`/`AI` source tags | ✅ built & verified |
| **F3. Labeling + quotes** | Label pills (icon + text, never color alone: ✓/?/○), mono-styled quotes, **✓ Quote verified** / **⚠ Edited — unverified** badges, **From client reply** badge, Missing shows **To be confirmed** (never "null"/"None") | ✅ built & verified |
| **F4. Vague-term flagging** | `SummaryBar` vague-term chips (phrase + reason tooltip), clickable → selects the matching Unclear point; Unclear cards show the plain reason | ✅ built & verified |
| **F5. Editable brief + checklist** | `BriefAndChecklist` — summary textarea, per-item edit/delete on Confirmed bullets, "To be confirmed" section, checklist with local toggles + muted unconfirmed items, **Rebuild from current points** | ✅ built & verified |
| **F6. Prioritized questions** | `QuestionsSection` — numbered rank badges, `blocks …` chips, per-question **Copy** + **Copy all questions** (plain-text numbered list) | ✅ built & verified |
| **F7. Edit & copy** | Inline point editing (label select, point text, quote) with validation; `CopyButton` with "Copied!" feedback + clipboard-blocked fallback (selectable textarea + Ctrl+C hint) | ✅ built & verified |
| **F8. Contradiction/negation display** | Backend-owned logic (Sai); UI renders constraint points honestly — negations keep the "Constraint:" label in the derived checklist and are never shown as positive scope | ✅ renders backend output |
| **Improvement 1: Evidence highlighting** | Click/keyboard-select any point → its verified quote gets a strong `<mark>` highlight in the Original panel (faint tint for all other verified quotes); Escape clears; Missing items show an honest "no quote to highlight" note (no fake highlight); reply-sourced quotes show a note box instead of faking a highlight; unverified edited quotes disable the highlight with a warning | ✅ built & verified |
| **Improvement 2: Client reply update** | `ReplyUpdatePanel` — reply textarea + counter, **Load sample client reply**, **Apply client reply** (spinner "Extracting and verifying client's reply…"), Before/After table (7 rows, changed rows highlighted, status badges), change-trail card, unverified-reply-quotes box, coverage before→after banner, **Reset to original review** (instant, zero API call via in-memory snapshot) | ✅ built & verified |
| **Improvement 3: Coverage scorecard** | `CoverageScorecard` — `{covered}/{total}` + accessible progress bar (`role="progressbar"`), 7 category cards with status pills + plain reasons, live recompute after local label edits (`computeCoverageFromPoints`), honest caption (never claims "ready") | ✅ built & verified |
| **Responsible design** | `PrivacyModal` + `AboutModal` (Escape/backdrop/close-button, focus moved inside), **AI / Local switch** (`role="radiogroup"`, keyboard-accessible, auto re-runs review on change) with **theme/accent picker** + **user API-key section**, fallback/language/length warning banners in `SummaryBar`, empty-state 3-step mini guide, footer disclaimer | ✅ built & verified |
| **Local extraction mode** | Header switch: **AI** (Gemini cloud; user API-key section optional) / **Local** (on-device deterministic extraction — zero network calls for extraction, text never leaves the browser); rules-only remains the automatic fallback when AI is unavailable; plus **theme/accent picker** and **user Gemini API-key section** (final upstream UI). `utils/localExtractor.ts` runs the rules engine in the browser; candidates are sent to the server and re-verified through the same quote-verification gate. Mode-aware loading hints + honest privacy modal text + "Local mode · extracted on-device" badge | ✅ built & verified |

**Honest partials:** full visual click-through of every interactive state in a live browser is pending (see walkthrough doc — verified via unit tests, API smoke tests, production build, and headless DOM dump instead). R2.6's 5–10 anonymised-request UX pass is still ahead (Sagnik leads R2.6).

## 2. Technology and implementation details (UI/UX)

- **Stack:** React 19 client components orchestrated by a `'use client'` `page.tsx` (Next.js 15 App Router), TypeScript **strict**, Tailwind CSS utility classes (no custom CSS beyond `<mark>` styling + font variable), Zod validation of every API response at the client boundary (`safeParse` → friendly error banner, never a white-screen).
- **Quote-highlight algorithm** (`web/src/utils/uiLogic.ts`): `findQuoteRange` builds a whitespace-normalized string with a normalized-index → original-index map, matches case-sensitively first (case-insensitive contiguous fallback), and maps the match back to **exact character indices into the original text** so `<mark>` slices preserve newlines/formatting. `findAllQuoteRanges` merges overlapping ranges. `OriginalRequestPanel` renders via a boundary-segmentation approach so overlapping highlights **never nest `<mark>` tags**.
- **Live derived state after edits:** summary counts (`deriveSummaryCounts`), checklist (`deriveChecklistFromPoints`), and coverage (`computeCoverageFromPoints`) recompute from the current edited `points` array — the scorecard stays truthful without a server round-trip.
- **Verification gate re-check on manual edits:** `canPromoteToConfirmed` blocks a Confirmed promotion unless the quote verifies word-for-word against its source (`originalText`, or `replyText` when `quoteSource === 'reply'`); Unclear saves require an exact-match quote. This keeps the 100% verified-quote invariant **after** user edits.
- **Instant reply reset:** the pre-reply review is kept in a React-state snapshot; **Reset to original review** restores it with zero extra API calls.
- **Clipboard pattern:** `copyTextToClipboard` tries the async Clipboard API, falls back to a hidden textarea + `execCommand('copy')`, and on total failure `CopyButton` shows a pre-filled selectable box with a Ctrl+C hint.
- **Accessibility:** every input/select/textarea has a `<label>`; interactive controls are real `<button>`/`<input>`/`<select>` (point cards are `role="button"` divs with Enter/Space handling and a **sibling** Edit button — no nested buttons); visible `focus-visible` rings; `aria-live="polite"` on copy/loading/status announcements; `role="switch"` toggle; `role="progressbar"` with `aria-valuenow/min/max`; `role="dialog" aria-modal="true"` modals with Escape + backdrop close and focus management; `sr-only` table captions; label status never color-alone (icon + text).
- **Responsive:** mobile-first stacking, `lg:` two-column for Input/Original and Brief/Checklist, `max-w-7xl` container, `overflow-x-auto` on the diff table, readable base sizes.
- **Local extraction mode:** `web/src/utils/localExtractor.ts` runs the deterministic rules engine (`@/lib/rulesEngine`) entirely in the browser — **zero network calls for extraction**. Candidates are sent to the server with `mode: 'local'` and re-verified through the same quote-verification gate (server is authoritative). When a real in-browser model becomes available (WebLLM/Transformers.js), it can replace `runLocalExtraction` behind this same interface without touching the UI contract or safety guarantees.
- **Testing:** 21 Vitest unit tests in `web/tests/ui/uiLogic.test.ts` (pure TS, node env) covering: multiline quote-range mapping, repeated-phrase first-match, null/empty quotes, case-insensitive fallback, overlapping-range merge, derived counts after label edits, Confirmed-only checklist derivation (incl. constraint labeling), promotion safety (verbatim/paraphrased/null/reply-sourced), live coverage recompute (incl. edited-unverified items), and contract-fixture sanity (real bakery JSON shapes from `docs/API_CONTRACT.md` parsed with `reviewResultSchema`/`replyUpdateResultSchema`; every non-Missing quote verified; `SAMPLES`/`SAMPLE_REPLY` import cleanly).

## 3. Verification results (real outputs, 31 Dec 2026)

| Check | Command | Result |
|---|---|---|
| Typecheck | `npx tsc --noEmit` | **0 errors** |
| Unit + backend tests | `npx vitest run` | **76/76 passed** (6 files: 5 backend + 1 UI; 21 UI tests) |
| Production build | `npm run build` | **clean** — compiled successfully, lint + types passed, 6/6 static pages; `/` = 27.6 kB (130 kB First Load JS) |
| Live page | `GET /` (production server) | **200**; HTML contains BriefReady, HOGWARTS_COD3RS, Review brief, tagline |
| Headless DOM | `chromium --headless --dump-dom` | **renders** — all key sections present (welcome card, input panel, mode switch, modals triggers); no JS crash markers |
| Review API | `POST /api/review` (bakery, rules-only) | **200** — 11 points, 9 questions, all non-Missing quotes present in source, Missing quotes null, 4 ms |
| Reply API | `POST /api/reply-update` | **200** — 7 change rows, 8 trail lines, coverage 0/7 → 7/7, `originalText` stays the ORIGINAL request |
| Error paths | empty text / wrong type | **400** — `"Paste a project request to review."` / `"Invalid request body."` |
| **Local mode** | `POST /api/review` (`mode: 'local'`, with + without `currentPoints`) | **200** — quote invariant holds, Missing quotes null, "Local mode · extracted on-device" badge; reply-update local works (coverage 0→3) |
| **AI mode (real Gemini)** | `POST /api/review` (`mode: 'ai'`) | **200** — `gemini-2.5-flash` ~1.5 s; fallback chain verified live (`gemini-3.1-flash-lite` took over when primary failed); all 4 samples hold the 100% quote invariant |
| **Smoke suite** | 57-check live-server suite (31 Dec) | **57/57 effective passes** — page render, all 4 samples × AI mode, determinism, error paths, reply journey, injection safety, length handling |

## 4. Team info

- Team **HOGWARTS_COD3RS** — KIIT University, 3rd-year BTech CS.
- **Sai Tanmaya Nayak** — https://github.com/Tanmaya-Nayak — Backend & verification lead.
- **Sagnik Mukherjee** — https://github.com/sagnikmukherjeecode — Frontend & UI/UX lead.
- Runtime AI models: Google AI Studio `gemini-2.5-flash` (primary) and `gemini-3.1-flash-lite` (fallback); rules-only deterministic mode with zero external AI calls; **Local mode** extracts on-device (zero network calls for extraction) with server-side re-verification.

## 6. Backend coordination note (Local mode)

Adding `mode: 'local'` required **minimal additive edits to 4 backend files** (Sai's ownership): `schema.ts` (mode enum + `currentPoints` on the review request), `pipeline.ts` (merge local candidates into the verification gate), `replyMerge.ts` (modeUsed mapping), `api/review/route.ts` (pass-through). All changes are backward-compatible — existing requests, all 76 tests, and AI/rules-only modes are unaffected (regression-verified). **Sai should review these 4 diffs** (commit `7244cf3`).

## 5. Draft certificate role lines (Sagnik)

> Rules require this in Sagnik's own words. Review and personalize before submitting; only claim parts you actually built and can explain live.

1. `Sagnik Mukherjee — Frontend & UI/UX lead: built the interactive brief UI, evidence highlighting, reply-diff view and accessibility.`
2. `Sagnik Mukherjee — Built BriefReady's React and Tailwind interface, editable brief and checklist UX, copy flows and usability docs.`
3. `Sagnik Mukherjee — UI/UX & frontend: built the review dashboard, quote highlighting, client-reply diff UI and responsive design.`
