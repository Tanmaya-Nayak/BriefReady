# BriefReady — Round 2 Submission Assembly (The Build)

Team **HOGWARTS_COD3RS** — KIIT University, 3rd-year BTech CS.
Members: **Sai Tanmaya Nayak** (Backend & verification lead) · **Sagnik Mukherjee** (Frontend & UI/UX lead).

This file is the checklist for assembling the final Round 2 submission (event: CodePulse 48 — https://wecodecoders.in/events/codepulse-48). Every link below is real and was verified working on 29–31 Dec 2026.

## ⏰ Deadline & who submits

- **Round 2 closes Fri 1 Jan 2027, 10:00 IST.** Missing the deadline ends the event for the team — no late window.
- **In Rounds 1 and 2, every member files their own entry** — one submission per participant per round, **not** one per team. A member who files no entry is not recorded as having taken part and gets no certificate.
- Each entry names **your role** (choose from: Backend, Frontend, AI / ML, Design / UI-UX, Product / Research, Presentation / Demo) and **the part you built in your own words** — these two lines are what your certificate prints.
  - **Sai Tanmaya Nayak** → role: **Backend** · draft line: `docs/ROUND2_BACKEND_REPORT.md` §4 (personalize in your own words before pasting).
  - **Sagnik Mukherjee** → role: **Frontend** (or Design / UI-UX) · draft line: `docs/UI_UX_REPORT.md` §5 (personalize in your own words before pasting).
- The submission link is shared by the organisers on wecodecoders.in / the official group.

## Real links (paste these into the submission form)

| Item | Value |
|---|---|
| Live functioning project | https://briefready-neon-alpha.vercel.app |
| Source-code repository | https://github.com/Tanmaya-Nayak/BriefReady |
| Updated project PDF | `docs/BriefReady_Round2.pdf` (editable: `docs/BriefReady_Round2.docx`; re-themable sources: `docs/round2_report_src/`) |
| Backend report | `docs/ROUND2_BACKEND_REPORT.md` in the repo |
| UI/UX report | `docs/UI_UX_REPORT.md` in the repo |
| Usability walkthrough | `docs/ROUND2_USABILITY_WALKTHROUGH.md` in the repo |
| API contract (frozen) | `docs/API_CONTRACT.md` in the repo |

## Round 2 submission requirements (from the event page) → where each is covered

- [x] **A link to the functioning project** — https://briefready-neon-alpha.vercel.app (no login; paste → review → edit → copy → reply update all live; verified 31 Dec).
- [x] **The source-code repository** — public GitHub repo, MIT licence; Sagnik is a collaborator with push access; clean commit history under both identities.
- [x] **An updated project PDF** — `docs/BriefReady_Round2.pdf` (+ `.docx`): product summary, features, tech details, changes from the plan, three Round 3 improvements, roles, judging-criteria map, limitations.
- [x] **The list of features you completed** — PDF §2; `docs/ROUND2_BACKEND_REPORT.md` §1 (F1–F8 backend); `docs/UI_UX_REPORT.md` §1 (F1–F8 UI share + three improvements + Local mode).
- [x] **Technology and implementation details** — PDF §4; backend report §2; UI report §2; API contract with real captured JSON.
- [x] **An explanation of anything you changed from the original proposal** — PDF §5; backend report §3 (Groq → Gemini with measured evidence); README evolution note (mode switch → AI / Local / Rules); Local mode added.
- [x] **The three major improvements you will make in Round 3** — PDF §3; README §10 table: **1. Evidence highlighting · 2. Client reply update · 3. Coverage scorecard** — each with a substantial Round 3 target (not cosmetic); Round 2 level already delivered.
- [x] **Your own role and the part you built, in your own words (certificate lines)** — draft lines in `docs/ROUND2_BACKEND_REPORT.md` §4 (Sai) and `docs/UI_UX_REPORT.md` §5 (Sagnik); each member personalizes their own in their own submission entry.
- [ ] **Evidence of user testing / structured feedback** — 15 anonymised request evaluation **in progress** (honest status, no fabricated numbers). Harness ready (Vitest + quote-invariant checks over fixtures). **[SAGNIK leads R2.6 testing; Sai supports]**
- [x] **Project management** — self-hosted **Vikunja** board (open-source, AGPL-3.0): 16 tasks mapped to the Round 1 plan (R1–R3), owners + deadlines, 9+ done; screenshots available for the submission.

## Three named improvements (Round 2 level + Round 3 targets)

Named in the root `README.md` §10: **1. Evidence highlighting · 2. Client reply update · 3. Coverage scorecard.** Round 2 level complete and verified (both halves); Round 3 targets are substantial, not cosmetic (README table, PDF §3).

## Pre-submission verification (run before pasting the form)

1. Open https://briefready-neon-alpha.vercel.app in an incognito window — full UI loads; click a sample → **Review brief** → labels + highlighted quotes + brief/checklist/questions render.
2. Apply the sample client reply → before/after diff, change trail, coverage before → after.
3. Switch modes (AI / Local / Rules) → each returns a review with an honest mode badge.
4. Confirm the repo shows commits under both identities and the live deploy is the latest `main` (Vercel → briefready → Production).
5. No secrets: `git ls-files` contains no `.env.local` / `*.key` (verified: only `web/.env.example` placeholder).
