# BriefReady — Round 2 Plan & Build Report (The Build)

**Stage:** Round 2 / “The Build” — working product in `web/`; the Round 1 plan is preserved below (R2 changes marked with practical reasons).  
**Build window:** Round 2: 29 Dec 2026, 10:00 AM to 1 Jan 2027, 10:00 AM IST. Round 3: 3 to 6 Jan 2027.  
**Team name:** HOGWARTS_COD3RS  
**Team:** Sai Tanmaya Nayak and Sagnik Mukherjee (2 people). Budget: free tiers only.

---

## Round 2 (The Build) — product code

**We are inside the official build window.** The working product lives in [`web/`](web/) — a Next.js 15 (App Router) + TypeScript (strict) + Tailwind + Zod + Vitest app. The Round 1 plan below is preserved unchanged.

- **Live demo:** https://briefready-neon-alpha.vercel.app (deployed on Vercel; every push to `main` auto-deploys)

- **Run it:** `cd web && npm install && npm run dev` → API at `POST /api/review` and `POST /api/reply-update`. Tests: `npm run test` (76 tests: 55 backend + 21 UI). Typecheck: `npx tsc --noEmit`. Production: `npm run build && npm run start`.
- **API contract (the UI is built separately against it):** [`docs/API_CONTRACT.md`](docs/API_CONTRACT.md) — shared types, both endpoints, real captured JSON, UI integration notes.
- **Backend report:** [`docs/ROUND2_BACKEND_REPORT.md`](docs/ROUND2_BACKEND_REPORT.md) — completed features, tech/implementation details, the documented model change, real test results.
- **Round 1 plan:** [`docs/BriefReady_Round1.pdf`](docs/BriefReady_Round1.pdf) / [`docs/BriefReady_Round1.docx`](docs/BriefReady_Round1.docx) and the sections below.
- **Round 2 plan & build report:** [`docs/BriefReady_Round2_Plan.pdf`](docs/BriefReady_Round2_Plan.pdf) (10 pp, warm-editorial style with diagrams) / [`.docx`](docs/BriefReady_Round2_Plan.docx) / [`.html`](docs/BriefReady_Round2_Plan.html) — surgical update of the Round 1 plan (all original content kept; R2 changes marked with practical reasons; §14 build summary + Vikunja PM).

### Team & Round 2 ownership

- **Sai Tanmaya Nayak** — `https://github.com/Tanmaya-Nayak` — backend & verification: schema/contract, rules engine, quote verification & label logic, Gemini AI adapter, API routes, reply-merge backend, backend tests, deployment config.
- **Sagnik Mukherjee** — `https://github.com/sagnikmukherjeecode` — frontend & UI/UX: all user-facing screens/components/styling, built against `docs/API_CONTRACT.md`.

### AI & external services disclosure (Round 2)

- Runtime (optional, AI mode only): Google AI Studio Gemini API — `gemini-2.5-flash` (primary), `gemini-3.1-flash-lite` (automatic fallback). Rules-only mode makes zero external AI calls. Pasted text is processed in server memory per request; no database, no storage, no auto-send.
- Build-time: AI coding assistance (OpenCode + AI models) was used during the official build window; all code was reviewed and tested by the team.
- Libraries: Next.js, React, Tailwind CSS, Zod, Vitest (open-source, respective licenses). ISO/IEC/IEEE 29148-2018 remains a background reference on requirement quality only.
- `GEMINI_API_KEY` is server-only (`web/.env.local` locally, Vercel Environment Variables in production); never exposed to the client, never committed.

---

> **Preservation note:** sections 1–13 below are the Round 1 plan as written pre-build (historical). Where Round 2 changed a decision — Groq → Gemini, +on-device Local mode, theme/accent picker, user Gemini API-key section, Playwright → live smoke suite — the Round 2 section above and the R2-marked `docs/BriefReady_Round2_Plan.pdf` take precedence.

## 1. Understanding of the problem

### One-line pitch and summary
**One-line pitch:** BriefReady turns one pasted project request into an editable draft brief that clearly separates what the client confirmed from what is unclear or missing—without guessing.

**The part we solve:** turning one pasted request into a traceable, editable brief before work starts. BriefReady does not write the proposal, quote a price, or build the project; it gives the freelancer a clear record of what the client stated, what is unclear, and what still needs an answer.

**Summary:** Freelancers and small teams receive vague project requests by chat or email. BriefReady reviews the original text, extracts stated details, labels each point as **Confirmed**, **Unclear**, or **Missing** (with quotes for Confirmed and Unclear items), flags vague terms, and generates a checklist plus prioritized client questions. The user stays in control: they can edit and copy the result, and any unresolved item is marked **To be confirmed**. No integrations are required.

### Problem definition
Freelancers and small teams often receive project requests through chat or email that leave out key details: pages, features, content responsibility, deadline, or definition of done. When builders fill gaps by guessing, the client and builder can expect different results. Missing details should be clarified before work begins, not silently invented by a tool. For example, “Build a modern website quickly” does not say how many pages are needed, what the site must do, who will provide the content, or what “quickly” means.

### Root causes

| Root cause | Why it happens | Effect |
|---|---|---|
| Informal request channels | Chat/email encourages quick, incomplete messages | Requirements arrive without structure |
| Clients don’t know what to specify | Non-technical clients may not realize what builders need | Missing scope, content, and acceptance criteria |
| Pressure to respond fast | Freelancers want to appear responsive | They reply with assumptions instead of questions |
| No lightweight review step | Writing a proper brief feels slow for small jobs | Ambiguity carries into quotes and work |
| Vague language feels normal | Words like “modern,” “simple,” “ASAP” sound clear to the sender | Both sides interpret them differently |
| Hidden decisions | Choices (who provides copy, revisions, hosting) are unstated | Rework, scope creep, disputes |

### Worked example
This bakery request is only an illustration. BriefReady works with any pasted project request.

**Original request (pasted):**
> “Hi! Can you build a modern website for my bakery quickly? I need it to look nice and work on phones. Budget is small. Let me know.”

**How BriefReady should review it (illustrative):**

| Point | Label | Evidence / note |
|---|---|---|
| Website for a bakery | Confirmed | Quote: “build a modern website for my bakery” |
| Must work on phones (mobile-friendly) | Confirmed | Quote: “work on phones” |
| “Modern”, “look nice” | Unclear | Vague terms; no measurable design criteria. Quotes: “modern”, “look nice” |
| “Quickly” | Unclear | No date or timeframe. Quote: “quickly” |
| “Budget is small” | Unclear | No amount/currency/range. Quote: “Budget is small” |
| Number of pages | Missing | Not stated → To be confirmed |
| Features (e.g., menu, contact form, ordering) | Missing | Not stated → To be confirmed |
| Who provides text/images/logo | Missing | Not stated → To be confirmed |
| Deadline / launch date | Missing | Not stated → To be confirmed |
| Definition of done / acceptance criteria | Missing | Not stated → To be confirmed |
| Revisions, hosting/domain responsibility | Missing | Not stated → To be confirmed |

**Draft checklist (confirmed only):** Website for a bakery; mobile-friendly.  
**To be confirmed:** pages, features, design direction, content owner, deadline, budget number, done criteria, hosting/domain, revisions.

**Sample prioritized questions (copy-ready):**

1. What pages do you need (e.g., Home, Menu, About, Contact)? (blocks scope)
2. What must the site do (contact form, map, online ordering, bookings)? (blocks scope)
3. When do you need it live (specific date)? “Quickly” is unclear. (blocks timeline)
4. What is your budget range and currency? (blocks feasibility)
5. Who will provide logo, text, and photos, and by when? (blocks delivery)
6. What does “done” mean (which pages/features are accepted, and how many revisions)? (blocks acceptance)

This example shows the core rule: **confirmed details are quoted; missing/unclear items are surfaced, not guessed.**

### Evidence that the problem is real
**Our research notes:** none yet — research is planned before the build window (below). We will not claim interview or survey results until they are collected.

**Planned research (to be completed):**

- 5–8 short interviews with freelancers/small teams who receive client requests.
- A short survey shared with freelancer communities/contacts.
- Collection of 15 anonymised real project requests (with permission) to test the review flow, with at least 5 collected before the build window, balanced as 5 short/vague, 5 medium, and 5 detailed requests across domains (website, app, design, etc.).

**Interview questions (8):** (1) How do you usually receive new project requests (chat, email, platform)? (2) Can you recall a recent request that was missing important details? What was missing? (3) What happens when you guess a missing detail—what goes wrong? (4) How do you currently check a request for gaps (checklist, chatbot, memory)? (5) Which missing details cause the biggest delays or disputes (deadline, scope, content, budget)? (6) Would you trust a tool to mark details as confirmed/unclear/missing? What would make you distrust it? (7) How much time would you spend reviewing a draft brief before sending questions to a client? (8) What format do you want to copy out (checklist, email questions, short brief)?

**Survey questions (8):** (1) Role: freelancer / agency / other. (2) How many project requests do you receive per month? (range) (3) How often are requests missing key details? (never/rarely/sometimes/often/always) (4) Which details are most often missing? (multi-select: pages, features, deadline, budget, content owner, done criteria, other) (5) What do you do today? (manual review / chatbot / template / other) (6) Have unclear requests caused rework or disputes? (yes/no/prefer not to say) (7) How useful is a “confirmed/unclear/missing” label? (1–5) (8) Would you use a paste-and-review web tool before replying to a client? (yes/maybe/no)

**Collecting and handling test requests:** ask the owner for permission to use an anonymised version; replace names, contacts, company names, links, and unique identifiers with placeholders (`[CLIENT]`, `[BUSINESS]`, `[LINK]`); keep files only in a private team folder, never in a public repo; delete after the hackathon unless consent and event rules allow retention; store the anonymised text plus human-reviewed expected labels for evaluation.

**Published sources (verified online):**

| Evidence | What it supports | Confirmed source |
|---|---|---|
| Requirements engineering defines the construct of a good requirement and its attributes and characteristics | Vague, untestable wording such as “modern” or “quickly” needs to be made explicit before work starts | ISO/IEC/IEEE 29148-2018, *Systems and software engineering — Life cycle processes — Requirements engineering* (Active Standard, published 2018-11-30). Confirmed at https://standards.ieee.org/ieee/29148/6937/ |

This standard supports the general problem but does not measure how often freelancers receive vague requests; our planned interviews, survey, and request set will fill that gap.

---

## 2. Affected users

### Target users

| User | Description | Setting |
|---|---|---|
| Primary: Solo freelancer (web/design/dev) | Handles small client projects alone | Works from laptop/phone; receives requests via chat, email, DMs, or freelance platforms |
| Primary: Small agency/team (2–10 people) | One person triages leads before quoting | Shared inbox/chat; needs a quick internal brief before estimate |
| Secondary: Client (indirect beneficiary) | Sends the request | Gets clearer questions; fewer surprises later |

### Needs

| User need | Why it matters |
|---|---|
| See what was actually stated vs. assumed | Prevents accidental commitments |
| Get missing questions quickly | Saves time and reduces back-and-forth |
| Keep the original request visible | Trust and traceability |
| Edit/copy the brief | Fits real workflow (send to client, paste into proposal) |
| No false confidence | A wrong “confirmed” detail is worse than a blank |

### Current workaround

- Manually reread the message and mentally note gaps.
- Copy into a chatbot and ask “what’s missing?” (risk: the chatbot may invent details or smooth over ambiguity).
- Use a personal template/checklist (inconsistent, easy to skip under time pressure).
- Reply with ad-hoc questions (often incomplete or unprioritized).

### Organisational setting
Small, low-process environments: no formal requirements tool, no PMO, no integrations required. The product must work as a **single-page web tool** used at the moment a request arrives (before quoting or starting work).

### User workflow (what the person does)

```mermaid
flowchart TB
    A["Open site and paste request"] --> B["Review labels and quotes"]
    B --> C["Edit items if needed"]
    C --> D["Copy brief and questions; send to client"]
    D -.->|"Round 2/3: client reply"| B
```

---

## 3. Proposed solution

### Solution
BriefReady is a web app where a user pastes one project request. The app shows the original text next to a structured review that extracts stated details, labels each point **Confirmed**, **Unclear**, or **Missing** (with quotes), flags vague terms and unsettled decisions, and generates an editable brief, checklist, and prioritized client questions. No integrations. No silent guessing. (Capability-by-capability mapping: table below.)

### Value proposition

| For | Value |
|---|---|
| Freelancer/small team | Faster, safer pre-project clarification; fewer bad assumptions; copy-ready questions |
| Client (indirect) | Clearer expectations and fewer surprises |
| Both | A shared, traceable record of what was said vs. what needs confirmation |

### Coverage of the problem statement

| Problem-statement capability | How BriefReady covers it |
|---|---|
| Accept one pasted request and show original alongside review | Single paste input + read-only original panel side-by-side |
| Extract stated deliverables, features, constraints, dates, responsibilities | Rules + optional LLM extraction into categories |
| Label Confirmed/Unclear/Missing; quote phrase for Confirmed/Unclear | Three-label system with quote verification |
| Flag vague terms and unsettled decisions | Vague-term list + missing-category checks |
| Generate editable brief/checklist from confirmed details only; unresolved “To be confirmed” | Brief builder uses only Confirmed items |
| Suggest short, prioritised client questions, copyable | Prioritized question list with copy action |

### Main screen (simple wireframe)

> **Evolution note (31 Dec, Round 2):** the shipped UI replaced the Round 1 wireframe's single `Rules-only mode: ON/OFF` toggle with an **AI / Local** segmented switch plus a **user Gemini API key** section and a **theme/accent picker** (Synthwave default; dark/neon themes). Local mode extracts on-device (zero network calls for extraction) with server-side re-verification; see `docs/UI_UX_REPORT.md` §1 and §6. (Updated 1 Jan 2027 to match upstream `acfa6ca`.)

```text
+----------------------------------------------------------------------------------+
| BriefReady                            [Rules-only mode: ON/OFF] [Privacy note]   |
| "Turn a messy request into a clear brief. No assumptions shown as facts."        |
+------------------------------------+---------------------------------------------+
| Paste project request              | Original request (read-only)                |
| [ Paste here...                 ]  | [ "Hi! Can you build a modern website..." ] |
| [ Review brief ] [ Clear ]         | [highlighted quote when clicked]            |
| 0/8000 chars                       |                                             |
+------------------------------------+---------------------------------------------+
| Review summary: Confirmed 2 | Unclear 3 | Missing 6 | Vague 3 | Needs review 0  |
+----------------------------------------------------------------------------------+
| Labeled points (editable)                                                        |
| [Confirmed] Website for a bakery      Quote: "build a modern website..." [Edit]  |
| [Unclear]   "quickly" (no date)       Quote: "quickly"                   [Edit]  |
| [Missing]   Deadline                  To be confirmed                    [Edit]  |
+----------------------------------------------------------------------------------+
| Needs manual review (no label)                                                   |
| - Unverified quote (failed check; see original request)                 [Edit]   |
+------------------------------------+---------------------------------------------+
| Draft brief (editable)             | Checklist (editable)                        |
| Project summary: ...               | ☑  Bakery website (confirmed)               |
| Confirmed deliverables: ...        | ☑  Mobile-friendly (confirmed)              |
| To be confirmed: deadline, ...     | ☐  Deadline — To be confirmed               |
| [Copy brief]                       | [Copy checklist]                            |
+------------------------------------+---------------------------------------------+
| Client questions (prioritized, copy-ready)                                       |
| 1. What pages do you need? (blocks scope)                               [Copy]   |
| 2. When do you need it live? (blocks timeline)                                   |
| 3. What is your budget range and currency? (blocks feasibility)                  |
| [Copy all questions]                                                             |
+----------------------------------------------------------------------------------+
| Footer: Draft review — verify before sending. No integrations. No auto-send.     |
+----------------------------------------------------------------------------------+
```

---

## 4. Product workflow

### End-to-end system flow

```mermaid
flowchart TB
    A["Paste request"] --> D{"AI mode on?"}
    D -- Yes --> E["AI extracts strict JSON"]
    D -- No --> F["Rules-only extraction"]
    E --> G["Rules checks + quote verification"]
    F --> G
    G --> I["Verified: Confirmed / Unclear + quote"]
    G --> J["Failed quote: Needs manual review, no label"]
    I --> L["Brief, checklist, questions; Missing = To be confirmed"]
    J --> L
```

Both extraction boxes feed the same step: **the rules checks (vague terms, negation, contradictions, missing categories) and quote verification run in AI mode too** — the LLM only supplies the extraction; rules still gate every item. Quote verified → Confirmed/Unclear with quote; quote failed → “Needs manual review” (no label). Input validation and edge cases are in the table below.  
**Limitation:** a verified quote proves the words exist in the original request, not that the meaning is right. The user must review each item before sending the brief.

### Error and edge cases

| Case | Handling |
|---|---|
| Empty input | Block action; show “Paste a project request to review.” |
| Very short/vague input (“build a website”) | Produce mostly Missing/Unclear; still generate useful questions; no invented facts. |
| Very long input | Accept but warn about length; process within a limit (6,000–10,000 characters on a free tier) or ask user to trim. |
| Non-English/mixed language | Best-effort; show warning “Language support may be limited”. Quotes remain original. |
| No clear deliverables | Mark deliverables Missing; ask clarifying questions. |
| Contradictory statements (“by Friday” and “no rush”) | Flag as **Unclear (conflicting)** with both quotes. |
| Negation (“no e-commerce”) | Extract as Confirmed constraint with quote; do not list e-commerce as a deliverable. |
| Quote fails verification | Remove the item from results and list it under a “Needs manual review” note (no label). |
| AI service unavailable/rate-limited | Fall back to rules-only extraction + “Needs review” notice; never fabricate. |
| Clipboard blocked | Show selectable text and “press Ctrl+C” fallback. |

### System architecture

```mermaid
flowchart TB
    ORIG[Original Panel] --- UI[Paste/Input UI]
    UI --> API[API Route]
    API --> RULES[Rules Engine]
    API --> AI[AI Adapter optional]
    RULES --> VERIFY[Verification quote check + labels]
    AI --> VERIFY
    AI <-->|if AI mode on| GEM[Gemini API: gemini-2.5-flash + gemini-3.1-flash-lite fallback]
    VERIFY --> BUILD[Brief / Question Builder]
    BUILD --> RES[Review / Brief / Questions]
    RES --> EDIT[Edit / Copy]
```

Browser side: Original Panel, paste input, review/brief/questions, edit/copy. Server side: API route, rules engine, optional AI adapter, verification, brief/question builder. Both extraction paths (Rules Engine and AI Adapter) lead to the same Verification gate; no item reaches the builder without passing it. The Gemini API is contacted only when AI mode is on; the original request stays visible for quotes and user review. Local mode extracts on-device (zero network calls for extraction) with server-side re-verification.

### Extraction and labeling design
**Preprocess:** keep the original text unchanged for quoting; split into sentences/bullets and keep character offsets for highlighting.

**Rules layer (deterministic):**

- **Vague-term detector:** list/regex for terms like “modern”, “simple”, “nice”, “quickly/ASAP”, “soon”, “small budget”, “high quality”, “user-friendly”.
- **Date/deadline cues:** explicit dates (“by 12 May”) can be Confirmed; vague (“soon”, “ASAP”) are Unclear.
- **Responsibility cues:** “I will provide…”, “you will…” can be Confirmed when explicit.
- **Negation cues:** “no / not / without / except / don’t need” become constraints, not deliverables.
- **Contradiction check:** conflicting values (two deadlines/budgets) become Unclear (conflicting) with both quotes.
- **Missing-category check:** if key categories are not stated (pages, features, deadline, budget signal, content owner, definition of done/revisions), mark Missing.
- **Rules-only mode (honest limit):** it flags vague terms, dates, and missing decisions, but it extracts stated requirements less well than AI mode.

**Optional LLM layer (Groq, bounded):** the LLM receives only the request text and a strict JSON schema. Prompt rule: “Use only the provided request. Do not invent facts. For Confirmed/Unclear include an exact quote copied from the request. If unknown, label Missing and set quote to null.” Low-temperature setting is preferred for consistency (to be verified in API settings).

**Verification and label assignment:**

1. **Schema validation:** reject malformed output.
2. **Quote verification:** every Confirmed/Unclear quote must match the original request text (exact or normalized-whitespace match).
3. **Failed-quote rule:** if a quote cannot be verified, remove the item from the results and list it under a “Needs manual review” note. It gets no label.
4. **Label rules:** Missing items cannot become confirmed facts; brief/checklist uses Confirmed items only.
5. **Conflict/negation pass:** rules can override LLM when negation/conflict is detected.
6. **Deduplicate & prioritize:** merge overlaps; prioritize questions by impact (scope, deadline, budget, content, done criteria).

| Label | Decision rule |
|---|---|
| **Confirmed** | Explicitly stated in text and quote is verified against the original request |
| **Unclear** | Mentioned but vague/conflicting/ambiguous and quote is verified |
| **Missing** | Important decision/category not stated; no quote invented; marked “To be confirmed” |

**Needs manual review (not a label):** an item whose quote fails verification is removed from results and listed under a “Needs manual review” note; the user must check it against the original request.

---

## 5. Main features

### Core features (MVP)

| Feature | Description | Done when |
|---|---|---|
| F1. Single-request input | Paste one request; show original alongside review | User can paste text and see it unchanged in the original panel |
| F2. Extraction | Extract stated deliverables, features, constraints, dates, responsibilities | Extracted items appear in a structured list with categories |
| F3. Labeling + quotes | Label each point Confirmed/Unclear/Missing; quote phrase for Confirmed/Unclear | Every Confirmed/Unclear item shows a verified quote from the original; an item whose quote fails verification is removed from results and listed under a "Needs manual review" note (no label); Missing has no invented quote |
| F4. Vague-term and decision flagging | Flag vague terms (“modern”, “simple”, “ASAP”) and unsettled decisions | Vague terms are listed with the exact trigger phrase and a plain reason |
| F5. Editable brief + checklist | Generated from confirmed details only; unresolved = “To be confirmed” | No Missing item and no “Needs manual review” item appears as a confirmed fact in brief/checklist |
| F6. Prioritized client questions | Short, copy-ready list | User can copy questions in one click; questions map to gaps |
| F7. Edit and copy | User can edit labels/text and copy outputs | Edits persist in the UI state; copy works (with clipboard fallback) |
| F8. Contradiction and negation handling (core) | Catch conflicts and negative statements before labeling | “No e-commerce” becomes a confirmed constraint (when quoted/verified); conflicting dates/budgets become Unclear (conflicting) with both quotes |

### Three named improvements (planned after MVP works)

| Improvement | User value | Effort (2 people) | How we will test it |
|---|---|---|---|
| 1. **Evidence highlighting** | Builds trust: clicking a label highlights the exact quote in the original request | Medium (UI + text offsets) | For a labeled item, clicking it highlights the matching quote in the original panel; Missing items and “Needs manual review” items do not show fake evidence highlights |
| 2. **Client reply update** | Saves time after client responds: paste the client's answers and see which fields changed | Medium (compare old/new extracted fields) | After pasting a client reply, the app shows which Missing/Unclear fields became Confirmed/updated and which are still “To be confirmed” |
| 3. **Coverage scorecard** | Shows how complete the request is before work starts | Low–Medium (rules) | For a vague request the scorecard shows missing categories (scope/timeline/budget/content/done criteria); for a detailed request it shows more covered categories; it never claims “ready” without evidence |

---

## 6. Technology stack

### Stack (free tiers only)

| Layer | Choice | Why | Fallback |
|---|---|---|---|
| Frontend | Next.js (React) + TypeScript | One repo, fast UI, familiar web stack | Plain React + Vite |
| Styling | Tailwind CSS | Fast, consistent UI | Plain CSS |
| Backend/API | Next.js API route (Node/TypeScript) | Keeps app in one deployable project | Small Python FastAPI service |
| Extraction engine | Hybrid: rules + optional LLM | Rules for safety; LLM for flexible wording | Rules-only mode |
| LLM provider (one choice) | **Groq API (Free Plan) — planned model `openai/gpt-oss-20b`, availability to confirm before enabling** | Listed supported model with fast inference and structured outputs; Free Plan rate limits documented | Rules-only mode (no external LLM call) |
| Schema validation | Zod (TypeScript) | Enforces output shape; rejects malformed model output | Manual validation |
| Hosting | Vercel free tier | Simple deploy, HTTPS | Netlify free tier |
| Repo | GitHub (public or judge-accessible) | Judge access, history | GitLab |
| Testing | Vitest + Playwright (basic) | Unit tests for rules; small end-to-end smoke test | Manual test script |

### Hardest technical challenge
A real quote can still be misread: the same words may carry **negation** (“no e-commerce”), **contradiction** (“by Friday” and “no rush”), or **vague wording** (“modern”, “quickly”) that a literal quote check cannot interpret. Exact quote verification proves only that the words appear in the original text, not that the meaning was understood.

How we reduce this risk: a dedicated **rules** pre-label pass detects negation cues, conflicting values, and vague-term triggers before anything is confirmed; strict **verification** (schema validation, normalized-whitespace quote matching, failed quotes removed to “Needs manual review”, Confirmed-only brief builder); and **user review**, since the original text stays visible beside every labeled item and can be edited before copying or sending.

How we will test it: a curated edge-case suite of anonymised requests covering negation, contradiction, vague terms, and mixed wording, each with human-reviewed expected labels; unit tests on the rules pass and verification gate (target: 100% of Confirmed/Unclear items shown have verified quotes; 0 Missing or “Needs manual review” items rendered as confirmed facts); and scenario comparisons of rules-only vs hybrid output. Every misread found is logged and fixed during Rounds 2 and 3.

**Groq provider data-use:** request text is sent to Groq only in AI mode; we will confirm model access, limits and data terms before enabling it.

### Integrations
**None required.** No email/chat/CRM/project-management integrations.

### Data sources

| Data | Source | Use | Privacy note |
|---|---|---|---|
| User-pasted request | User input at runtime | Analyze and generate brief | Not stored by default; processed in memory |
| Vague-terms list | Team-curated small dictionary | Flag vague words/phrases | No personal data |
| Category checklist | Team-defined (pages/features/deadline/budget/content/done) | Detect missing decisions | No personal data |
| Test requests | 15 anonymised real requests (Section 1) | Evaluation | Anonymised, private, consent-based |

---

## 7. What makes our approach different

### Alternatives considered

| Alternative | What it does well | What it lacks for this problem |
|---|---|---|
| **Generic chatbot** | Fast, flexible, can suggest questions | May invent details; does not enforce quote checks; output varies; privacy depends on provider/settings. |
| **Manual checklist/template** | Simple, no tech risk, free | Easy to skip; no tie-back to exact request text; no automatic vague-term flagging; slow. |
| **Proposal/brief tools** | Polished documents | Built for proposals/contracts, not ambiguity detection; often paid; not designed for “confirmed vs missing” from pasted chat. |
| **Project intake forms** | Structured fields | Too heavy for small freelancers; requires setup; does not analyze free-text chat. |
| **Do nothing / reply ad hoc** | Zero effort now | Highest risk of misunderstandings and rework. |

### Three build approaches compared

| Criterion | Rules only | LLM only | Hybrid (rules + LLM) |
|---|---|---|---|
| How it works | Patterns/keywords detect vague terms, dates, missing categories; template builds brief | LLM reads request and generates labels/brief/questions | Rules handle vague terms/negation/missing checks; LLM extracts flexible phrasing into strict JSON; verifier gates output |
| Accuracy on varied wording | Low–Medium | Medium | Medium–High |
| Risk of invented details | Low | High | Low–Medium (blocked by verifier) |
| Quote traceability | High | Low unless verified | High (quotes required and verified) |
| Cost (free tier) | $0 | Free tier limits may apply | $0 in fallback; free-tier LLM limits may apply |
| Effort for 2 people | Medium | Low to prototype, medium to make safe | Medium |
| Main failure mode | Misses phrasing rules don’t cover; extracts stated requirements less well than AI mode | Hallucinates/confident guesses | More components to test |

**Chosen approach:** **Hybrid (rules + LLM), with a rules-only fallback.** The main product rule is “do not present assumptions as facts”: the LLM handles flexible extraction, rules plus the verifier keep it safe, and if the LLM is unavailable the rules-only mode still flags vague terms, dates, and missing decisions (extracting stated requirements less well than AI mode).

**Originality:** the idea combines common parts (text extraction, checklists, LLMs) in a focused way: a strict three-label review tied to quoted evidence, a confirmed-only brief with “To be confirmed” placeholders, and a simple paste-in/paste-out workflow for freelancers. It is closer to a “requirements check” than a general chatbot.

### Why not just use a chatbot?
A generic chatbot can draft a response, but prompts are not a guarantee: it may fill gaps or sound confident about things the client never said, and its output structure varies. BriefReady is also one paste, but it always outputs the same structure — labels, verified quotes, checklist, and prioritized questions — with guardrails (original-text panel, quote verification, confirmed-only brief) and a rules-only fallback if the model fails.

---

## 8. Feasibility and scope

### Feasibility (for 2 people)

- Single-page app, one core input, no integrations, no auth, no database.
- Rules engine is small and testable (dictionary + patterns + checks).
- LLM is optional and behind a strict verifier.
- Free-tier tooling (Next.js, GitHub, Vercel, Groq Free Plan with fallback).
- Clear split: Sai Tanmaya Nayak owns extraction/verification/deploy; Sagnik Mukherjee owns UI/research/testing/docs.

### Scope boundaries

- **In MVP:** one pasted request → labeled review with verified quotes, editable brief and checklist, prioritized client questions, copy actions, rules-only fallback, contradiction and negation handling.
- **Out of scope:** no integrations (email, WhatsApp, Slack, Jira, CRM); no user accounts, team collaboration, or saved project history in MVP; no automatic sending of messages to clients; no pricing/contract/legal advice; no multi-document comparison or file uploads; no claims of 100% accuracy—human review is required.

### Responsible design: privacy, security and human oversight

- **Privacy:** request text is processed in memory and not stored by default; no analytics or third-party tracking of pasted text; test requests are anonymised, consent-based, and kept in a private team folder; AI mode shows a warning that text leaves the app.
- **Security:** HTTPS hosting, strict JSON schema validation, no secrets in client-side code, no auto-send to clients, minimal dependencies on free tiers.
- **Human oversight:** BriefReady outputs a draft review, never a final quote or contract. Quote verification checks that words exist, not that meaning is right; the user reviews and edits every item before copying or sending. Missing items stay “To be confirmed”; failed-quote items appear under “Needs manual review” with no label; rules-only fallback is always available.

### Risks and mitigations

| Risk | Impact | Likelihood | Mitigation |
|---|---|---:|---|
| LLM invents details or bad quotes | High | Medium | Quote-verification gate; schema validation; failed-quote items removed to “Needs manual review” (no label); rules-only fallback |
| Free LLM tier unavailable/rate-limited or terms unsuitable | Medium | Medium | Rules-only mode delivers core value; verify Groq Free Plan access and terms before use |
| Extraction misses domain-specific items | Medium | Medium | Category checklist + missing-category prompts; user can edit/add |
| Negation/contradiction misread | High | Medium | Dedicated rules pass before label assignment; test cases for negation/conflict |
| Over-scoped build for 2 people | High | Medium | Strict MVP; no integrations/DB/auth; improvements only after core works |
| No real user evidence before deadline | Medium | Medium | Collect at least 5 anonymised requests before build window and 15 total; mark data honestly if still missing |
| Privacy concern (pasting client text) | Medium | Low–Medium | No storage by default; PII warning; disclose Groq use; enable ZDR where available; keep rules-only mode |
| Team member unavailable | Medium | Low | Shared repo/docs; both understand full system; small tasks |
| Copy/accessibility issues on some browsers | Low | Medium | Clipboard fallback; basic browser/accessibility test |

---

## 9. Team responsibilities

| Area | Sai Tanmaya Nayak | Sagnik Mukherjee | Both |
|---|---|---|---|
| Product decisions | ✅ | ✅ | Final call together |
| Research/interviews/survey | Support | Lead | ✅ |
| Wireframes | Review | Lead | ✅ |
| Requirements/schema | Lead | Review | ✅ |
| Rules engine (vague terms, negation, contradictions) | Lead | Test cases | ✅ |
| Quote verification/label logic | Lead | Verify with examples | ✅ |
| LLM integration (Groq, optional) | Lead | Prompt/safety review | ✅ |
| Frontend UI/UX | Support | Lead | ✅ |
| Accessibility/copy/edit UX | Support | Lead | ✅ |
| Testing | Unit tests | Scenario/UAT | ✅ |
| Deployment | Lead | Verify | ✅ |
| Documentation/report/disclosures | Contribute | Lead | ✅ |
| Demo/pitch | Contribute | Lead | ✅ |

Both members must understand the full product and be able to explain extraction, labeling, and safety rules.

---

## 10. Development plan for Round 1 (Plan), Round 2 (Build) and Round 3 (Finish)

Round 1 is this plan only; no product code will be built before the official build window. Research, interviews, and planning are permitted beforehand.

**Three named improvements: Round 2 and Round 3 targets**

| Improvement | Round 2 (Build) reaches | Round 3 (Finish) reaches |
|---|---|---|
| 1. **Evidence highlighting** | Clicking a labeled Confirmed/Unclear item highlights its exact verified quote in the original panel; Missing and "Needs manual review" items show no highlight | Highlighting stays accurate after user edits (character-offset refresh), shows quote-match status, and is keyboard-accessible |
| 2. **Client reply update** | Pasting the client's reply shows a side-by-side diff of which fields became Confirmed/updated and which are still “To be confirmed” | Full verification gate re-runs on the merged request and reply, carries forward unchanged verified quotes, and records a visible change trail including any items needing manual review |
| 3. **Coverage scorecard** | Rules-based count of covered vs. missing categories (scope, timeline, budget, content, done criteria) beside the review; never claims “ready” without evidence | Category coverage with plain-language reasons validated against the 15-request test set, plus before/after coverage after a client reply update |

### Round 1 (Plan)
**Goal:** confirm the problem and target users, set a safe extraction and verification design, and prepare an executable plan before the build window.

| Step | Task | Depends on | Member | Done when |
|---|---|---|---|---|
| R1.1 | Review problem and define research questions and consent note | — | Sai Tanmaya Nayak + Sagnik Mukherjee | Research questions and consent note are ready |
| R1.2 | Collect 5 anonymised requests before the build window (15 total target) | R1.1 | Sai Tanmaya Nayak lead, Sagnik Mukherjee support | 5 anonymised requests are stored privately with placeholders |
| R1.3 | Draft wireframe and copy/edit flow | R1.1 | Sagnik Mukherjee lead, Sai Tanmaya Nayak review | Wireframe shows input, original panel, labels, brief, questions, and "Needs manual review" note |
| R1.4 | Define schema, categories, vague-term list, label rules, and edge-case test plan | R1.2, R1.3 | Sai Tanmaya Nayak lead, Sagnik Mukherjee review | Schema, rules, and test plan are agreed |

**Round 1 done when:** this plan covers problem and evidence, users, solution, workflow, features, stack, responsible design, plan, roles, and expected impact; research questions are ready and at least 5 anonymised requests are collected; no product code has been written.

**Round 1 task dependencies:**

```mermaid
flowchart LR
    R1A["R1.1 Research questions"] --> R1B["R1.2 Collect 5 requests"]
    R1A --> R1C["R1.3 Wireframe"]
    R1B --> R1D["R1.4 Schema + test plan"]
    R1C --> R1D
```

### Round 2 (Build)
**Goal:** deliver a working end-to-end MVP and the first usable version of each of the three named improvements.

**Build days:** Day 1 (29 Dec): rules and UI layout; Day 2 (30 Dec): API and connection; Day 3 (31 Dec): improvements, testing and deployment.

| Step | Task | Depends on | Member | Done when |
|---|---|---|---|---|
| R2.1 | Build UI layout from wireframe | R1.3 | Sagnik Mukherjee | UI renders static layout with all main sections |
| R2.2 | Implement rules engine, negation/contradiction/vague checks, and quote verification | R1.4 | Sai Tanmaya Nayak | Sample text returns labeled items with verified quotes; edge-case suite passes |
| R2.3 | Build API route and verification gate (rules + optional Groq adapter, rules-only fallback) | R2.2 | Sai Tanmaya Nayak | API returns structured result and moves failed-quote items to "Needs manual review" |
| R2.4 | Connect UI to API; add editable brief/checklist/questions, copy, loading and error states | R2.1, R2.3 | Sagnik Mukherjee | User can paste, review, edit, and copy |
| R2.5 | Implement the Round 2 level of the three named improvements (targets table above) | R2.4 | Sai Tanmaya Nayak + Sagnik Mukherjee | Evidence highlighting, client-reply diff, and basic coverage scorecard work on test requests |
| R2.6 | Test on 5–10 anonymised requests, fix UX/accessibility, deploy | R2.4, R2.5 | Sai Tanmaya Nayak lead, Sagnik Mukherjee support | Main flow works on test requests; judge-accessible repo and deployed link are ready |

**Round 2 done when:** the core workflow runs end to end, all three improvements reach their Round 2 targets, a public or judge-accessible repository and deployed link exist, and testing evidence plus each member's contribution are recorded.

**Round 2 task dependencies:**

```mermaid
flowchart LR
    R2A["R2.1 UI layout"] --> R2D["R2.4 Connect UI to API"]
    R2B["R2.2 Rules + verification"] --> R2C["R2.3 API route"]
    R2C --> R2D
    R2D --> R2E["R2.5 Improvements (R2 level)"]
    R2D --> R2F["R2.6 Test + deploy"]
    R2E --> R2F
```

### Round 3 (Finish)
**Goal:** harden reliability, finish the three named improvements, verify privacy/security/accessibility, and deliver complete documentation.

| Step | Task | Depends on | Member | Done when |
|---|---|---|---|---|
| R3.1 | Complete the Round 3 level of the three named improvements (targets table above) | R2.5 | Sai Tanmaya Nayak + Sagnik Mukherjee | All three improvements reach their Round 3 targets |
| R3.2 | Fix edge cases from testing, harden reliability, final deploy | R2.6, R3.1 | Sai Tanmaya Nayak | Failed-quote, negation, contradiction, and rate-limit cases handled; final deploy live |
| R3.3 | Finalize privacy, security, accessibility and responsible-design docs, AI/tool disclosures, demo script | R2.6 | Sagnik Mukherjee lead, Sai Tanmaya Nayak support | Documentation, disclosures, and demo script are complete |
| R3.4 | Final testing evidence, known limitations, roadmap, complete participant and contribution details | R3.2, R3.3 | Both | Submission materials are complete |

**Round 3 done when:** final working product and repository, concise presentation/report, testing and reliability evidence, privacy/security/accessibility explanation, known limitations and roadmap, and complete participant and contribution details.

**Round 3 task dependencies (R2.6 is the hand-off from Round 2):**

```mermaid
flowchart LR
    R2F["From R2.6: tested MVP"] --> R3B["R3.2 Harden + deploy"]
    R2F --> R3C["R3.3 Docs + demo"]
    R3A["R3.1 Improvements (R3 level)"] --> R3B
    R3B --> R3D["R3.4 Final evidence + submission"]
    R3C --> R3D
```

---

## 11. Expected impact

- Fewer accidental assumptions in freelancer-client scoping.
- Faster first response with clear, prioritized questions.
- Better traceability (quotes) and safer drafts (“To be confirmed”).

**Measurable targets (demo/testing targets, not production claims):**

| Metric | Target | How measured |
|---|---|---|
| Quote validity | 100% of Confirmed/Unclear items shown to user have a verified quote | Automated check on test set |
| No invented confirmations | 0 Missing items or “Needs manual review” items rendered as Confirmed facts | Manual + rule tests |
| Vague-term detection | At least 90% of the curated vague terms flagged in the test set | Rule unit tests |
| Processing time | Under 10 seconds for a typical request (rules-only); under 20 seconds in hybrid mode | Manual timing on demo |
| Usability | User can paste, review, edit, and copy in under 2 minutes | 3 quick usability runs during Round 2/3 testing |
| Coverage | 15 anonymised requests evaluated, with at least 5 collected before the build window | Private evaluation log of anonymised requests and expected labels |

---

## 12. Future scope after the event

- **Complete the three named improvements** (evidence highlighting, client reply update, coverage scorecard) after the core workflow is stable.
- **Evaluation with real users:** finish the planned interviews, survey, and 15-request test set, and report results honestly once collected.
- **Optional saved history and drafts** for repeat freelancers, with explicit user control over storage and deletion.
- **Optional integrations** (email or chat import, proposal export) only if user research shows demand; none are in scope for the event.
- **Broader language support** and a wider vague-term dictionary validated against real requests.
- **Privacy-preserving local extraction** as an alternative to third-party API calls if suitable models and terms become available.

---

## 13. Team and participant details

**Team name:** HOGWARTS_COD3RS

**Member 1:** Sai Tanmaya Nayak | KIIT University, third-year BTech CS | GitHub: https://github.com/Tanmaya-Nayak | Skills: Next.js, TypeScript, Node.js, rules engines, API integration, Zod validation, testing, Vercel deployment

**Member 2:** Sagnik Mukherjee | KIIT University, third-year BTech CS | GitHub: https://github.com/sagnikmukherjeecode | Skills: React, Tailwind CSS, UI/UX wireframing, user research, accessibility testing, technical documentation

**Research notes:** None yet.

**Submission integrity and disclosures:**

- **AI assistance:** this plan document was drafted with AI assistance and should be reviewed/edited by the team before submission. Any AI used during build will be disclosed.
- **LLM in product (planned):** Groq Free Plan (`openai/gpt-oss-20b` planned, availability and exact limits to confirm before enabling) for optional extraction only; rules-only fallback kept. Official docs on models, rate limits, and data handling were checked; the Groq Services Agreement and Customer Data Processing Addendum remain unverified.
- **Reused material:** no templates/boilerplate/code reused yet. Any libraries, templates, or code reused during the build will be disclosed.
- **Evidence:** only ISO/IEC/IEEE 29148-2018 is listed as a verified published source. No interviews/survey results are invented; research is planned and results will be added when collected.
