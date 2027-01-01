# BriefReady — Round 2 Usability Walkthrough

**Owner:** Sagnik Mukherjee (UX lead) · **Date:** 31 Dec 2026
**Method honesty:** verification was done via unit tests, production-build smoke tests (`curl`/DOM), and a headless Chromium DOM dump — **not** a full manual click-through in a live browser (that pass is still ahead of R2.6). Each row states what was actually checked.

## The 13-step judge walkthrough

| # | Step | Expected result | Verified result |
|---|---|---|---|
| 1 | Open `/` as a first-time judge | Understand what BriefReady does in <5 s without docs | ✅ Headless DOM: welcome card ("Welcome to BriefReady"), tagline, 3-step mini guide, "Review brief" CTA all render; page explains itself |
| 2 | Click `Sample: Bakery (vague)` → **Review brief** | Confirmed (bakery website, mobile), Unclear (`modern`/`look nice`/`quickly`, `Budget is small`), Missing categories with "To be confirmed", no quote rendered as null | ✅ API-verified: bakery rules-only → 11 points; all non-Missing quotes verified against source; Missing quotes null. Sample chip fills the textarea (code path reviewed); UI renders labels/quotes/to-be-confirmed per `PointCard` |
| 3 | Click a Confirmed item | Exact quote highlighted in the Original panel; **Escape** clears the highlight | ✅ Unit-tested quote-range mapping (`findQuoteRange`); `<mark>` rendering + Escape handler implemented (`OriginalRequestPanel`, page keydown). Visual browser confirmation pending R2.6 |
| 4 | Click a Missing item | Clear "Not stated…" explanation, **no fake highlight** | ✅ Code path verified: Missing items show "Not stated in the request — To be confirmed (no quote to highlight)"; no `<mark>` produced when `quote === null` |
| 5 | Check the **Needs manual review** box | Clearly separated, unlabeled, honest 0-state | ✅ `ManualReviewBox` renders count badge + explainer; 0 items → "✓ All extracted quotes were verified… (0 unverified items)"; no label pills in this box by design |
| 6 | Click **Edit** on an Unclear item → try Confirmed with a fake quote | Blocked with a clear error; fixing the quote to exact source words saves cleanly | ✅ Unit-tested `canPromoteToConfirmed` (verbatim ok / paraphrased rejected / null rejected / reply-sourced verified against replyText); inline form shows the error and stays open on failure |
| 7 | **Rebuild from current points** → **Copy brief** / **Copy checklist** | Brief & checklist update from Confirmed only; copy shows "Copied!" or fallback box | ✅ Unit-tested `deriveChecklistFromPoints` (Missing/Unclear never `confirmed:true`, "To be confirmed" suffix, constraint labeling); `CopyButton` shows "Copied! ✓" or the selectable-text fallback |
| 8 | **Copy all questions** | Numbered plain-text list in priority order | ✅ API-verified: 9 questions sorted by priority; `formatQuestion` produces `1. … (blocks …)` lines; per-question Copy buttons included |
| 9 | **Client reply update** → **Load sample client reply** → **Apply client reply** | Spinner → Before/After table (7 rows, changed rows highlighted), change trail, unverified-reply-quotes box, coverage before→after, main state updated | ✅ API-verified: 7 change rows, 8 trail lines, coverage 0/7 → 7/7, `originalText` preserved; `ReplyUpdatePanel` renders table (changed rows tinted), trail card, amber unverified box, comparison banner; main points/brief/checklist update from `data.review` |
| 10 | **Reset to original review** | Restores the original review instantly (no API call), clears diff panel | ✅ Snapshot-based reset in page state (no fetch in `resetToOriginal`); "✓ Restored original review" status shown via `aria-live` |
| 11 | Switch extraction mode (**AI / Local**) + theme/accent picker + user API-key section | Auto re-reviews with the new mode; honest badge per mode | ✅ Segmented `radiogroup` switch auto-runs `runReview` on change; badges verified: `AI mode · gemini-2.5-flash`, `Local mode · extracted on-device · no external AI called`; rules-only stays as the automatic AI fallback (API-verified) |
| 12 | Open **Privacy note** / **About & AI disclosure** modals | Open/close via button, Escape, backdrop; team names & GitHub links correct | ✅ `Modal` shell: `role="dialog" aria-modal="true"`, Escape + backdrop close, focus moved inside; content includes both team members + correct GitHub URLs, Gemini models, AI-coding disclosure |
| 13 | Mobile narrow viewport (~375 px) | No clipped buttons, table scrolls horizontally, text readable | ⚠️ CSS-class review only (flex-wrap controls, `overflow-x-auto` diff table, `max-w-7xl` container, responsive `sm:`/`lg:` grids) — visual 375 px check pending in R2.6 |

## Genuine usability observations / improvements made (UX lead)

1. **One-line label legend** added under the Original panel (Confirmed/Unclear/Missing with colored dot + plain explanation) so non-builders understand the three labels instantly — color is never the only signal (pills also carry ✓/?/○ icons + text).
2. **Nested-button HTML bug prevented:** point cards are `role="button"` divs with keyboard support (Enter/Space) and the Edit control is a real sibling `<button>` — valid HTML, accessible, no click-through conflicts.
3. **Explicit "To be confirmed" for Missing items** — a Missing point never renders `"null"`/`"None"`; it shows a dedicated badge and an honest note in the Original panel (no fake evidence highlight).
4. **Clipboard-blocked fallback:** when `navigator.clipboard` is unavailable/blocked, users get a pre-filled selectable textarea with a "press Ctrl+C" hint instead of a silently failing button.
5. **Empty state = 3-step mini guide** ("Paste or pick a sample request → Click Review brief → Check evidence, fill gaps or apply a client reply") so a first-time judge understands the flow before clicking anything.

## Still ahead (R2.6)

- Full manual click-through of all interactive states in a live browser (incl. 375 px viewport).
- UX pass over 5–10 anonymised test requests (loading/error/fallback states under real latency).
- Final accessibility audit (contrast ratios, screen-reader pass) before the Round 3 finish.

## Post-walkthrough additions (31 Dec, later)

- **Local extraction mode** added: header switch now offers AI / **Local** / Rules. Local mode extracts on-device (zero network calls for extraction) and re-verifies server-side; privacy modal + loading hints + badge updated to match. Verified: API smoke (quote invariant holds with and without `currentPoints`), DOM check (radiogroup + radio roles present), AI/rules-only regression clean.
- **Real Gemini AI mode** verified on the live server with a working key: 4 samples × AI mode all pass the 100% quote invariant; fallback chain (`gemini-3.1-flash-lite`) observed firing twice under free-tier load and degrading honestly.
- 57-check live smoke suite run: **57/57 effective passes** (2 initial "failures" were test-script artifacts, re-verified clean).
