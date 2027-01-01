# BriefReady — `web/` (the product)

Next.js 15 (App Router) + TypeScript (strict) + Tailwind CSS + Zod + Vitest. Backend: deterministic rules engine + verification gate + Gemini AI adapter with automatic fallback. UI: owned by Sagnik Mukherjee (replaces `src/app/page.tsx` placeholder).

**Live demo:** https://briefready-neon-alpha.vercel.app — every push to `main` auto-deploys (GitHub ↔ Vercel integration).

## Stack (exact versions)

| Package | Version | Role |
|---|---|---|
| Next.js | 15.5.31 | App Router route handlers (`runtime = 'nodejs'`), production server |
| React / React DOM | 19.3.1 | UI (Sagnik's half) |
| TypeScript | 5.9.3 | strict mode |
| Zod | 3.25.76 | API + LLM-response validation |
| Vitest | 3.2.7 | 55 backend tests (76 total with 21 UI tests) |
| Tailwind CSS | 3.4.19 | styling (Sagnik's half) |

## Setup

```bash
npm install
cp .env.example .env.local   # then set GEMINI_API_KEY (Google AI Studio key)
npm run dev                  # http://localhost:3000
```

`GEMINI_API_KEY` is **server-only**: read in `src/lib/aiAdapter.ts` from `process.env`, never prefixed with `NEXT_PUBLIC_`, never returned in responses. Local key file is `.env.local` (git-ignored).

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | dev server |
| `npm run test` | Vitest backend suites (55 tests) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run build` | production build |
| `npm run start` | serve the production build |

## API

| Endpoint | Body | Returns |
|---|---|---|
| `POST /api/review` | `{ text, mode?: 'ai' \| 'rules-only' }` | `ReviewResult` (points, brief, checklist, questions, coverage, meta) |
| `POST /api/reply-update` | `{ originalText, replyText, currentPoints?, mode? }` | `{ review, beforeCoverage, afterCoverage, changes, changeTrail, replyNeedsManualReview }` |

Full contract with real captured JSON: [`../docs/API_CONTRACT.md`](../docs/API_CONTRACT.md).

## Architecture (data flow)

paste → input validation → deterministic rules pass (always) → AI extraction (AI mode; `gemini-2.5-flash` primary, `gemini-3.1-flash-lite` fallback, strict `json_schema`, 15 s timeout) → verification gate (Zod shape + normalized-whitespace quote check; failures go to `needsManualReview`) → merge/dedupe → Missing-category resolution → builders (brief/checklist/questions) → coverage scorecard → typed `ReviewResult`.

AI failures never produce HTTP 500 — the API falls back to rules-only with `meta.modeUsed: 'rules-only-fallback'`.

Backend modules: `src/lib/` — `schema.ts` (frozen contract), `samples.ts`, `normalize.ts`, `vagueTerms.ts` (31 terms), `rulesEngine.ts`, `verifier.ts`, `aiAdapter.ts`, `builders.ts`, `coverage.ts`, `replyMerge.ts`, `pipeline.ts`. Routes: `src/app/api/review/`, `src/app/api/reply-update/`. Tests: `tests/backend/`.

## Deployment

- Vercel project `briefready`, **Root Directory = `web`**, Production branch `main`, auto-deploy from GitHub.
- `GEMINI_API_KEY` set as a Vercel Environment Variable (Secret) for **Production + Preview**.
- Free/Hobby plan; no database, no auth, all request data in-memory per request.
