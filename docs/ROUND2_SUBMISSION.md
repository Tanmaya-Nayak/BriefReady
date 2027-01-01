# BriefReady — Round 2 Submission Assembly (The Build)

Team **HOGWARTS_COD3RS** — KIIT University, 3rd-year BTech CS.
Members: **Sai Tanmaya Nayak** (backend & verification) · **Sagnik Mukherjee** (UI/UX).

This file is the checklist for assembling the final Round 2 submission. Every link below is real and was verified working on 29–30 Dec 2026. Items marked **[SAGNIK]** are his to complete.

## Real links (paste these into the submission form)

| Item | Value |
|---|---|
| Source repository | https://github.com/Tanmaya-Nayak/BriefReady |
| Deployed link (Production) | https://briefready-neon-alpha.vercel.app |
| API contract (frozen) | `docs/API_CONTRACT.md` in the repo |
| Backend report | `docs/ROUND2_BACKEND_REPORT.md` in the repo |
| UI/UX report | `docs/UI_UX_REPORT.md` **[SAGNIK — created 31 Dec]** |
| Usability walkthrough | `docs/ROUND2_USABILITY_WALKTHROUGH.md` **[SAGNIK — created 31 Dec]** |
| Round 2 plan & build report (PDF, 10 pp) | `docs/BriefReady_Round2_Plan.pdf` — warm-editorial style with diagrams; surgical update of the Round 1 plan (all original content preserved, R2 changes marked with practical reasons; §14 build summary + Vikunja PM). Editable source: `docs/BriefReady_Round2_Plan.html` / `.docx` |
| Round 2 plan & build report (editable DOCX) | `docs/BriefReady_Round2_Plan.docx` |

## Round 2 submission requirements → where each is covered

- [x] **Functional product / demonstrable MVP** — backend live: both endpoints verified on the deployed URL (rules-only ~1 s; AI mode `gemini-2.5-flash` ~3 s). UI pushed to `main` 31 Dec–1 Jan (auto-deploy on push to `main`).
- [x] **Public / judge-accessible repository** — repo is public; Sagnik added as collaborator (push access).
- [x] **Deployed link** — Vercel, Root Directory `web`, auto-deploy from `main`, `GEMINI_API_KEY` as Production + Preview env var (Secret).
- [x] **Product architecture + main technical decisions** — `docs/ROUND2_BACKEND_REPORT.md` §2 (data flow, stack versions) and §3 (Groq → Gemini switch with measured evidence).
- [x] **APIs, AI models, libraries, external services** — report §2: Gemini API (`generativelanguage.googleapis.com`), `gemini-2.5-flash` + `gemini-3.1-flash-lite` fallback, Next.js 15.5.31, React 19.3.1, TS 5.9.3, Zod 3.25.76, Vitest 3.2.7, Tailwind 3.4.19; AI-tool disclosure in report §3. **Local mode** (31 Dec): on-device deterministic extraction — zero network calls for extraction, server-side re-verification; no new external services.
- [x] **UI/UX report** — `docs/UI_UX_REPORT.md` **[SAGNIK — created 31 Dec]**: F1–F8 + three improvements (UI share), implementation details, real verification results (76/76 tests, clean build, live smoke suite 57/57, real Gemini AI mode verified).
- [x] **Project management** — self-hosted **Vikunja** board (open-source, AGPL-3.0): 20 tasks mapped to the Round 1 plan (R1–R3), owners + deadlines + priorities (14 done / 6 open on 1 Jan 2027; R2.8 backend review committed, R2.9 push+deploy completed, R2.12–R2.14 report/sync/board-ops done); summarized in `docs/BriefReady_Round2_Plan.pdf` §14.
- [ ] **Evidence of user testing / structured feedback** — 15 anonymised request evaluation **in progress** (honest status, no fabricated numbers). Harness ready (Vitest + quote-invariant checks over fixtures). **[SAGNIK leads R2.6 testing; Sai supports]**
- [x] **Each member's contribution statement** — Sai: report §4 (certificate lines, personalize in his own words) + module ownership list. **[SAGNIK: write his own statement + `docs/UI_UX_REPORT.md`]**

## Three named improvements (Round 2 level + Round 3 targets)

Named in the root `README.md` §10: **1. Evidence highlighting · 2. Client reply update · 3. Coverage scorecard.** Backend share of the Round 2 level is complete and test-verified (report §1); Round 3 targets are substantial, not cosmetic (README table).

## Pre-submission verification (run before pasting the form)

1. Open https://briefready-neon-alpha.vercel.app in an incognito window — full journey (paste → review → edit → reply → copy) with the AI / Local / theme controls.
2. `curl` both endpoints (commands in `web/README.md` / `docs/API_CONTRACT.md`).
3. Confirm repo shows the team's commits under both identities after Sagnik's first push.
4. No secrets: `git ls-files` contains no `.env.local` / `*.key` (verified: only `web/.env.example` placeholder).

Co-Authored-By notes: Sagnik — please review these docs PRs and push your UI branch; your commits should carry your own git identity so the history backs the contribution statements.
