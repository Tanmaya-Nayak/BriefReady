# BriefReady — API Contract (authoritative)

**Owner:** Sai Tanmaya Nayak (backend). **UI consumer:** Sagnik Mukherjee — built separately against this file.
**Kept in sync with:** `web/src/lib/schema.ts` (the same types are exported there as Zod schemas + inferred TS types). Do not rename fields, change types, or change routes without updating this file and coordinating.
**Verified:** types, endpoints and the JSON examples below were captured from a real production build (`npm run build && npm run start`) via `curl`; all smoke checks passed (quote invariant, 400 contract, reply diff, coverage).

---

## 1. Shared types (verbatim — match `web/src/lib/schema.ts` exactly)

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

In the web app these are also exported as Zod schemas and inferred types from `@/lib/schema`:
`reviewResultSchema`, `replyUpdateResultSchema`, `reviewPointSchema`, plus `type ReviewResult`, `type ReviewPoint`, `type ReplyUpdateResult`, `type ManualReviewItem`, `type Label`, `type Category`, `type MissingFieldKey`.

**Invariant (guaranteed by the backend):** every `Confirmed`/`Unclear` point has a non-null `quote` that is a whitespace-normalized substring of the matching source text (`review.originalText` for `quoteSource: 'original'`, the pasted reply for `quoteSource: 'reply'`). `Missing` points always have `quote: null`. Quotes that fail verification are removed from `points` and listed (unlabeled) in `needsManualReview` / `replyNeedsManualReview`.

---

## 2. Endpoint 1: `POST /api/review`

- **Request JSON:** `{ "text": string, "mode": "ai" | "rules-only" }` (`mode` optional, default `'ai'`).
- **Validation errors (HTTP 400 JSON `{ "error": string }`):**
  - empty/whitespace `text` → `{ "error": "Paste a project request to review." }`
  - `text.length > 8000` → `{ "error": "Request is too long (max 8,000 characters). Please trim and try again." }`
  - malformed JSON / wrong types → `{ "error": "Invalid request body." }`
- **Success:** HTTP `200`, body = `ReviewResult` (conforms to Zod `reviewResultSchema`). Even on AI failure, returns HTTP `200` with `meta.modeUsed: "rules-only-fallback"` and `meta.warning`.
- `meta.lengthWarning: true` when input > 6000 chars; `meta.languageWarning: true` for heavily non-Latin input.

### Real captured response — bakery sample, `mode: "rules-only"` (HTTP 200, `processingMs: 4`)

```json
{
  "originalText": "Hi! Can you build a modern website for my bakery quickly? I need it to look nice and work on phones. Budget is small. Let me know.",
  "points": [
    {
      "id": "p1",
      "point": "Timeline — no exact date",
      "category": "date",
      "label": "Unclear",
      "quote": "quickly",
      "reason": "Vague timing (\"quickly\") gives no specific date",
      "source": "rules",
      "fieldKey": "deadline",
      "quoteSource": "original"
    },
    {
      "id": "p2",
      "point": "Budget — no number or range",
      "category": "budget",
      "label": "Unclear",
      "quote": "Budget is small",
      "reason": "No budget number or range stated (\"Budget is small\")",
      "source": "rules",
      "fieldKey": "budget",
      "quoteSource": "original"
    },
    {
      "id": "p3",
      "point": "Mobile-friendly — works on phones",
      "category": "deliverable",
      "label": "Confirmed",
      "quote": "work on phones",
      "reason": "Mobile support explicitly requested",
      "source": "rules",
      "quoteSource": "original"
    },
    {
      "id": "p4",
      "point": "Website for my bakery",
      "category": "deliverable",
      "label": "Confirmed",
      "quote": "website for my bakery",
      "reason": "Explicit deliverable stated in the request",
      "source": "rules",
      "quoteSource": "original"
    },
    {
      "id": "p5",
      "point": "Design expectations (\"modern\")",
      "category": "other",
      "label": "Unclear",
      "quote": "modern",
      "reason": "Vague term: 'modern' has no measurable design criteria — needs specific, measurable criteria",
      "source": "rules",
      "quoteSource": "original"
    },
    {
      "id": "p6",
      "point": "Design expectations (\"look nice\")",
      "category": "other",
      "label": "Unclear",
      "quote": "look nice",
      "reason": "Vague term: 'look nice' gives no specific design expectations — needs specific, measurable criteria",
      "source": "rules",
      "quoteSource": "original"
    },
    {
      "id": "m-pages",
      "point": "Number of pages",
      "category": "deliverable",
      "label": "Missing",
      "quote": null,
      "reason": "Not stated in the request → To be confirmed",
      "source": "rules",
      "fieldKey": "pages"
    },
    {
      "id": "m-features",
      "point": "Features / functionality",
      "category": "feature",
      "label": "Missing",
      "quote": null,
      "reason": "Not stated in the request → To be confirmed",
      "source": "rules",
      "fieldKey": "features"
    },
    {
      "id": "m-content_owner",
      "point": "Content owner (who provides text, images, logo)",
      "category": "responsibility",
      "label": "Missing",
      "quote": null,
      "reason": "Not stated in the request → To be confirmed",
      "source": "rules",
      "fieldKey": "content_owner"
    },
    {
      "id": "m-done_criteria",
      "point": "Done criteria & revisions",
      "category": "done_criteria",
      "label": "Missing",
      "quote": null,
      "reason": "Not stated in the request → To be confirmed",
      "source": "rules",
      "fieldKey": "done_criteria"
    },
    {
      "id": "m-hosting_domain",
      "point": "Hosting & domain",
      "category": "responsibility",
      "label": "Missing",
      "quote": null,
      "reason": "Not stated in the request → To be confirmed",
      "source": "rules",
      "fieldKey": "hosting_domain"
    }
  ],
  "needsManualReview": [],
  "vagueTerms": [
    {
      "phrase": "modern",
      "quote": "modern",
      "reason": "Vague term: 'modern' has no measurable design criteria"
    },
    {
      "phrase": "quickly",
      "quote": "quickly",
      "reason": "Vague timing: \"quickly\" gives no specific date"
    },
    {
      "phrase": "look nice",
      "quote": "look nice",
      "reason": "Vague term: 'look nice' gives no specific design expectations"
    },
    {
      "phrase": "budget is small",
      "quote": "Budget is small",
      "reason": "No budget number or range stated"
    }
  ],
  "summaryCounts": {
    "confirmed": 2,
    "unclear": 4,
    "missing": 5,
    "vague": 4,
    "needsReview": 0
  },
  "brief": {
    "summary": "Based only on what the client explicitly stated: 2 item(s) confirmed. 9 item(s) still need confirmation before quoting. No assumptions are shown as facts.",
    "confirmed": [
      "Mobile-friendly — works on phones",
      "Website for my bakery"
    ],
    "toBeConfirmed": [
      "Number of pages (To be confirmed)",
      "Features / functionality (To be confirmed)",
      "Content owner (who provides text, images, logo) (To be confirmed)",
      "Done criteria & revisions (To be confirmed)",
      "Hosting & domain (To be confirmed)",
      "Deadline / launch date (To be confirmed)",
      "Budget range and currency (To be confirmed)",
      "Design expectations (\"modern\") (To be confirmed)",
      "Design expectations (\"look nice\") (To be confirmed)"
    ]
  },
  "checklist": [
    {
      "id": "c-p1",
      "text": "Timeline — no exact date — To be confirmed",
      "confirmed": false
    },
    {
      "id": "c-p2",
      "text": "Budget — no number or range — To be confirmed",
      "confirmed": false
    },
    {
      "id": "c-p3",
      "text": "Mobile-friendly — works on phones",
      "confirmed": true
    },
    {
      "id": "c-p4",
      "text": "Website for my bakery",
      "confirmed": true
    },
    {
      "id": "c-p5",
      "text": "Design expectations (\"modern\") — To be confirmed",
      "confirmed": false
    },
    {
      "id": "c-p6",
      "text": "Design expectations (\"look nice\") — To be confirmed",
      "confirmed": false
    },
    {
      "id": "c-m-pages",
      "text": "Number of pages — To be confirmed",
      "confirmed": false
    },
    {
      "id": "c-m-features",
      "text": "Features / functionality — To be confirmed",
      "confirmed": false
    },
    {
      "id": "c-m-content_owner",
      "text": "Content owner (who provides text, images, logo) — To be confirmed",
      "confirmed": false
    },
    {
      "id": "c-m-done_criteria",
      "text": "Done criteria & revisions — To be confirmed",
      "confirmed": false
    },
    {
      "id": "c-m-hosting_domain",
      "text": "Hosting & domain — To be confirmed",
      "confirmed": false
    }
  ],
  "questions": [
    {
      "question": "What pages do you need (e.g., Home, Menu, About, Contact)?",
      "priority": 1,
      "blocks": "blocks scope"
    },
    {
      "question": "What must the site/app do (contact form, map, online ordering, bookings)?",
      "priority": 2,
      "blocks": "blocks scope"
    },
    {
      "question": "When do you need it live (a specific date)? \"quickly\" was stated but is unclear.",
      "priority": 3,
      "blocks": "blocks timeline"
    },
    {
      "question": "What is your budget range and currency? \"Budget is small\" was stated but is unclear.",
      "priority": 4,
      "blocks": "blocks feasibility"
    },
    {
      "question": "Who will provide logo, text, and photos, and by when?",
      "priority": 5,
      "blocks": "blocks delivery"
    },
    {
      "question": "What does \"done\" mean (which pages/features are accepted, and how many revisions)?",
      "priority": 6,
      "blocks": "blocks acceptance"
    },
    {
      "question": "Who handles hosting and the domain name?",
      "priority": 7,
      "blocks": "blocks delivery"
    },
    {
      "question": "What does \"modern\" mean concretely (examples, references, or measurable criteria)?",
      "priority": 8,
      "blocks": "blocks scope"
    },
    {
      "question": "What does \"look nice\" mean concretely (examples, references, or measurable criteria)?",
      "priority": 9,
      "blocks": "blocks scope"
    }
  ],
  "coverage": {
    "covered": 0,
    "total": 7,
    "categories": [
      {
        "key": "pages",
        "label": "Number of pages",
        "status": "missing",
        "reason": "Not stated in the request"
      },
      {
        "key": "features",
        "label": "Features / functionality",
        "status": "missing",
        "reason": "Not stated in the request"
      },
      {
        "key": "deadline",
        "label": "Deadline / launch date",
        "status": "unclear",
        "reason": "Unclear: \"quickly\" — needs a specific answer"
      },
      {
        "key": "budget",
        "label": "Budget range and currency",
        "status": "unclear",
        "reason": "Unclear: \"Budget is small\" — needs a specific answer"
      },
      {
        "key": "content_owner",
        "label": "Content owner (who provides text, images, logo)",
        "status": "missing",
        "reason": "Not stated in the request"
      },
      {
        "key": "done_criteria",
        "label": "Done criteria & revisions",
        "status": "missing",
        "reason": "Not stated in the request"
      },
      {
        "key": "hosting_domain",
        "label": "Hosting & domain",
        "status": "missing",
        "reason": "Not stated in the request"
      }
    ]
  },
  "meta": {
    "modeRequested": "rules-only",
    "modeUsed": "rules-only",
    "processingMs": 4
  }
}
```

### AI mode — same shape, real captured meta (HTTP 200)

With `GEMINI_API_KEY` configured, `mode: "ai"` returned (bakery sample):

```json
{
  "modeRequested": "ai",
  "modeUsed": "ai",
  "modelUsed": "gemini-2.5-flash",
  "processingMs": 1701
}
```

AI extraction adds `source: 'ai'` points on top of the deterministic rules pass. If the AI call fails (429/5xx/timeout/malformed output), the response is still HTTP `200` with `meta.modeUsed: "rules-only-fallback"` and a human-readable `meta.warning` — the UI must render that warning as a banner, never treat it as an error.

### Real captured 400 response — empty text (HTTP 400)

```json
{
  "error": "Paste a project request to review."
}
```

Other 400 bodies follow the same `{ "error": string }` shape (messages listed above). Unexpected server errors return HTTP `500` with a friendly `{ "error": ... }` message — never a stack trace.

---

## 3. Endpoint 2: `POST /api/reply-update`

- **Request JSON:** `{ "originalText": string, "replyText": string, "currentPoints"?: ReviewPoint[], "mode"?: "ai" | "rules-only" }`
  - `currentPoints` is optional: Sagnik's UI passes current `result.points` (so user label edits are respected). If omitted, the backend runs `runReview({ text: originalText, mode })` (rules-only baseline) to compute it.
- **Validation errors (HTTP 400 JSON `{ "error": string }`):**
  - empty `replyText` → `{ "error": "Paste the client's reply to update the brief." }`
  - empty `originalText` → `{ "error": "Paste a project request to review." }`
  - `originalText.length > 8000` or `replyText.length > 8000` → HTTP 400 `{ "error": "Request is too long (max 8,000 characters). Please trim and try again." }` / `"Reply is too long (max 8,000 characters). Please trim and try again."`
- **Success:** HTTP `200`, body = `ReplyUpdateResult` (conforms to Zod `replyUpdateResultSchema`).
- Merge behavior: reply quotes are verified against the REPLY text; verified specific statements confirm/update tracked categories (`quoteSource: 'reply'`); vague reply statements never become Confirmed facts; negations in the reply add Confirmed `constraint` points and remove matching positive features (logged in `changeTrail`); `review.originalText` always stays the ORIGINAL request; brief/checklist/questions/coverage are rebuilt from merged points with the same deterministic builders. `review.needsManualReview` carries the deterministic rules-pass manual items for the original text; the reply's own unverified quotes are in `replyNeedsManualReview`.

### Real captured response (HTTP 200) — `SAMPLE_REPLY.text` applied over the bakery rules-only baseline

`beforeCoverage: 0/7 → afterCoverage: 7/7`, all 7 categories `newly_confirmed`:

```json
{
  "review": {
    "originalText": "Hi! Can you build a modern website for my bakery quickly? I need it to look nice and work on phones. Budget is small. Let me know.",
    "points": [
      {
        "id": "p1",
        "point": "Mobile-friendly — works on phones",
        "category": "deliverable",
        "label": "Confirmed",
        "quote": "work on phones",
        "reason": "Mobile support explicitly requested",
        "source": "rules",
        "quoteSource": "original"
      },
      {
        "id": "p2",
        "point": "Website for my bakery",
        "category": "deliverable",
        "label": "Confirmed",
        "quote": "website for my bakery",
        "reason": "Explicit deliverable stated in the request",
        "source": "rules",
        "quoteSource": "original"
      },
      {
        "id": "p3",
        "point": "Design expectations (\"modern\")",
        "category": "other",
        "label": "Unclear",
        "quote": "modern",
        "reason": "Vague term: 'modern' has no measurable design criteria — needs specific, measurable criteria",
        "source": "rules",
        "quoteSource": "original"
      },
      {
        "id": "p4",
        "point": "Design expectations (\"look nice\")",
        "category": "other",
        "label": "Unclear",
        "quote": "look nice",
        "reason": "Vague term: 'look nice' gives no specific design expectations — needs specific, measurable criteria",
        "source": "rules",
        "quoteSource": "original"
      },
      {
        "id": "p5",
        "point": "Pages: 4 pages",
        "category": "deliverable",
        "label": "Confirmed",
        "quote": "4 pages",
        "reason": "Number of pages stated (\"4 pages\")",
        "source": "rules",
        "fieldKey": "pages",
        "quoteSource": "reply"
      },
      {
        "id": "p6",
        "point": "Deadline / launch date",
        "category": "date",
        "label": "Confirmed",
        "quote": "Launch date is 20 Feb 2027",
        "reason": "Explicit date stated (\"Launch date is 20 Feb 2027\")",
        "source": "rules",
        "fieldKey": "deadline",
        "quoteSource": "reply"
      },
      {
        "id": "p7",
        "point": "Budget: $1,200 USD",
        "category": "budget",
        "label": "Confirmed",
        "quote": "$1,200 USD",
        "reason": "Explicit budget amount or range stated (\"$1,200 USD\")",
        "source": "rules",
        "fieldKey": "budget",
        "quoteSource": "reply"
      },
      {
        "id": "p8",
        "point": "Content ownership — client provides materials",
        "category": "responsibility",
        "label": "Confirmed",
        "quote": "I will provide the logo, photos and all text by next Monday",
        "reason": "Client explicitly stated who provides what",
        "source": "rules",
        "fieldKey": "content_owner",
        "quoteSource": "reply"
      },
      {
        "id": "p9",
        "point": "Definition of done — revision rounds",
        "category": "done_criteria",
        "label": "Confirmed",
        "quote": "2 rounds of revisions",
        "reason": "Revision rounds stated (\"2 rounds of revisions\")",
        "source": "rules",
        "fieldKey": "done_criteria",
        "quoteSource": "reply"
      },
      {
        "id": "p10",
        "point": "Hosting & domain responsibility",
        "category": "responsibility",
        "label": "Confirmed",
        "quote": "For hosting, we already have a domain and hosting account you can use.",
        "reason": "Client stated the hosting/domain arrangement",
        "source": "rules",
        "fieldKey": "hosting_domain",
        "quoteSource": "reply"
      },
      {
        "id": "p11",
        "point": "Constraint: online ordering",
        "category": "constraint",
        "label": "Confirmed",
        "quote": "no online ordering",
        "reason": "Client explicitly excluded it (\"no online ordering\") — kept as a constraint, never as a deliverable",
        "source": "rules",
        "quoteSource": "reply"
      },
      {
        "id": "p12",
        "point": "Feature: contact form",
        "category": "feature",
        "label": "Confirmed",
        "quote": "contact form",
        "reason": "Functionality explicitly requested",
        "source": "rules",
        "fieldKey": "features",
        "quoteSource": "reply"
      },
      {
        "id": "p13",
        "point": "Feature: menu download",
        "category": "feature",
        "label": "Confirmed",
        "quote": "menu download",
        "reason": "Functionality explicitly requested",
        "source": "rules",
        "fieldKey": "features",
        "quoteSource": "reply"
      }
    ],
    "needsManualReview": [],
    "vagueTerms": [
      {
        "phrase": "modern",
        "quote": "modern",
        "reason": "Vague term: 'modern' has no measurable design criteria"
      },
      {
        "phrase": "quickly",
        "quote": "quickly",
        "reason": "Vague timing: \"quickly\" gives no specific date"
      },
      {
        "phrase": "look nice",
        "quote": "look nice",
        "reason": "Vague term: 'look nice' gives no specific design expectations"
      },
      {
        "phrase": "budget is small",
        "quote": "Budget is small",
        "reason": "No budget number or range stated"
      }
    ],
    "summaryCounts": {
      "confirmed": 11,
      "unclear": 2,
      "missing": 0,
      "vague": 4,
      "needsReview": 0
    },
    "brief": {
      "summary": "Based only on what the client explicitly stated: 11 item(s) confirmed. 2 item(s) still need confirmation before quoting. No assumptions are shown as facts.",
      "confirmed": [
        "Mobile-friendly — works on phones",
        "Website for my bakery",
        "Pages: 4 pages",
        "Deadline / launch date",
        "Budget: $1,200 USD",
        "Content ownership — client provides materials",
        "Definition of done — revision rounds",
        "Hosting & domain responsibility",
        "Constraint: online ordering",
        "Feature: contact form",
        "Feature: menu download"
      ],
      "toBeConfirmed": [
        "Design expectations (\"modern\") (To be confirmed)",
        "Design expectations (\"look nice\") (To be confirmed)"
      ]
    },
    "checklist": [
      {
        "id": "c-p1",
        "text": "Mobile-friendly — works on phones",
        "confirmed": true
      },
      {
        "id": "c-p2",
        "text": "Website for my bakery",
        "confirmed": true
      },
      {
        "id": "c-p3",
        "text": "Design expectations (\"modern\") — To be confirmed",
        "confirmed": false
      },
      {
        "id": "c-p4",
        "text": "Design expectations (\"look nice\") — To be confirmed",
        "confirmed": false
      },
      {
        "id": "c-p5",
        "text": "Pages: 4 pages",
        "confirmed": true
      },
      {
        "id": "c-p6",
        "text": "Deadline / launch date",
        "confirmed": true
      },
      {
        "id": "c-p7",
        "text": "Budget: $1,200 USD",
        "confirmed": true
      },
      {
        "id": "c-p8",
        "text": "Content ownership — client provides materials",
        "confirmed": true
      },
      {
        "id": "c-p9",
        "text": "Definition of done — revision rounds",
        "confirmed": true
      },
      {
        "id": "c-p10",
        "text": "Hosting & domain responsibility",
        "confirmed": true
      },
      {
        "id": "c-p11",
        "text": "Constraint: online ordering",
        "confirmed": true
      },
      {
        "id": "c-p12",
        "text": "Feature: contact form",
        "confirmed": true
      },
      {
        "id": "c-p13",
        "text": "Feature: menu download",
        "confirmed": true
      }
    ],
    "questions": [
      {
        "question": "What does \"modern\" mean concretely (examples, references, or measurable criteria)?",
        "priority": 8,
        "blocks": "blocks scope"
      },
      {
        "question": "What does \"look nice\" mean concretely (examples, references, or measurable criteria)?",
        "priority": 9,
        "blocks": "blocks scope"
      }
    ],
    "coverage": {
      "covered": 7,
      "total": 7,
      "categories": [
        {
          "key": "pages",
          "label": "Number of pages",
          "status": "covered",
          "reason": "Covered: \"4 pages\""
        },
        {
          "key": "features",
          "label": "Features / functionality",
          "status": "covered",
          "reason": "Covered: \"contact form\""
        },
        {
          "key": "deadline",
          "label": "Deadline / launch date",
          "status": "covered",
          "reason": "Covered: \"Launch date is 20 Feb 2027\""
        },
        {
          "key": "budget",
          "label": "Budget range and currency",
          "status": "covered",
          "reason": "Covered: \"$1,200 USD\""
        },
        {
          "key": "content_owner",
          "label": "Content owner (who provides text, images, logo)",
          "status": "covered",
          "reason": "Covered: \"I will provide the logo, photos and all text by next Monday\""
        },
        {
          "key": "done_criteria",
          "label": "Done criteria & revisions",
          "status": "covered",
          "reason": "Covered: \"2 rounds of revisions\""
        },
        {
          "key": "hosting_domain",
          "label": "Hosting & domain",
          "status": "covered",
          "reason": "Covered: \"For hosting, we already have a domain and hosting account you can use.\""
        }
      ]
    },
    "meta": {
      "modeRequested": "rules-only",
      "modeUsed": "rules-only",
      "processingMs": 5
    }
  },
  "beforeCoverage": {
    "covered": 0,
    "total": 7
  },
  "afterCoverage": {
    "covered": 7,
    "total": 7
  },
  "changes": [
    {
      "fieldKey": "pages",
      "label": "Number of pages",
      "beforeLabel": "Missing",
      "afterLabel": "Confirmed",
      "beforeText": "To be confirmed",
      "afterText": "4 pages",
      "status": "newly_confirmed"
    },
    {
      "fieldKey": "features",
      "label": "Features / functionality",
      "beforeLabel": "Missing",
      "afterLabel": "Confirmed",
      "beforeText": "To be confirmed",
      "afterText": "contact form",
      "status": "newly_confirmed"
    },
    {
      "fieldKey": "deadline",
      "label": "Deadline / launch date",
      "beforeLabel": "Unclear",
      "afterLabel": "Confirmed",
      "beforeText": "To be confirmed",
      "afterText": "Launch date is 20 Feb 2027",
      "status": "newly_confirmed"
    },
    {
      "fieldKey": "budget",
      "label": "Budget range and currency",
      "beforeLabel": "Unclear",
      "afterLabel": "Confirmed",
      "beforeText": "To be confirmed",
      "afterText": "$1,200 USD",
      "status": "newly_confirmed"
    },
    {
      "fieldKey": "content_owner",
      "label": "Content owner (who provides text, images, logo)",
      "beforeLabel": "Missing",
      "afterLabel": "Confirmed",
      "beforeText": "To be confirmed",
      "afterText": "I will provide the logo, photos and all text by next Monday",
      "status": "newly_confirmed"
    },
    {
      "fieldKey": "done_criteria",
      "label": "Done criteria & revisions",
      "beforeLabel": "Missing",
      "afterLabel": "Confirmed",
      "beforeText": "To be confirmed",
      "afterText": "2 rounds of revisions",
      "status": "newly_confirmed"
    },
    {
      "fieldKey": "hosting_domain",
      "label": "Hosting & domain",
      "beforeLabel": "Missing",
      "afterLabel": "Confirmed",
      "beforeText": "To be confirmed",
      "afterText": "For hosting, we already have a domain and hosting account you can use.",
      "status": "newly_confirmed"
    }
  ],
  "changeTrail": [
    "Added constraint from reply: \"no online ordering\"",
    "Number of pages: Missing → Confirmed (\"4 pages\")",
    "Features / functionality: Missing → Confirmed (\"contact form\")",
    "Deadline / launch date: Unclear → Confirmed (\"Launch date is 20 Feb 2027\")",
    "Budget range and currency: Unclear → Confirmed (\"$1,200 USD\")",
    "Content owner (who provides text, images, logo): Missing → Confirmed (\"I will provide the logo, photos and all text by next Monday\")",
    "Done criteria & revisions: Missing → Confirmed (\"2 rounds of revisions\")",
    "Hosting & domain: Missing → Confirmed (\"For hosting, we already have a domain and hosting account you can use.\")"
  ],
  "replyNeedsManualReview": []
}
```

---

## 4. `web/src/lib/samples.ts` exports (shared with UI — exact fixtures)

```ts
export const SAMPLES: { id: string; label: string; text: string }[] = [
  { id: 'bakery', label: 'Sample: Bakery (vague)', text: "Hi! Can you build a modern website for my bakery quickly? I need it to look nice and work on phones. Budget is small. Let me know." },
  { id: 'negation', label: 'Sample: Negation & dates', text: "Need a 5-page portfolio site, no e-commerce. I will provide all text and logo. Must launch by 12 May. Make it clean and modern." },
  { id: 'contradiction', label: 'Sample: Contradiction', text: "Build a booking app for my salon. Launch by Friday, no rush though. Budget around $500-$800. Make it simple and user-friendly." },
  { id: 'detailed', label: 'Sample: Detailed brief', text: "We need a 6-page website for our accounting firm (Home, Services, About, Pricing, Blog, Contact). Features: contact form, appointment booking, and FAQ section. Must launch by 15 Feb 2027. Budget is $2,000-$2,500 USD. I will provide logo and all text by 20 Jan. Hosting and domain are already on our Cloudflare account — you handle setup. We expect 2 rounds of revisions and sign-off when all pages match the approved design." },
];

export const SAMPLE_REPLY: { label: string; text: string } = {
  label: 'Sample: Client reply',
  text: "Thanks! We want 4 pages: Home, Menu, About and Contact. Please include a contact form and a menu download — no online ordering. Launch date is 20 Feb 2027. Our budget is $1,200 USD. I will provide the logo, photos and all text by next Monday. We need 2 rounds of revisions and will approve when the pages match the Figma mockup. For hosting, we already have a domain and hosting account you can use.",
};
```

Import in UI code: `import { SAMPLES, SAMPLE_REPLY } from '@/lib/samples'`.

---

## 5. How Sagnik's UI calls this

### Review

```ts
const res = await fetch('/api/review', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text: inputText, mode: rulesOnly ? 'rules-only' : 'ai' }),
});
if (!res.ok) {
  const { error } = await res.json(); // { error: string } — show in a friendly banner with Retry
} else {
  const review = reviewResultSchema.parse(await res.json()); // safeParse recommended; on mismatch show friendly error, never white-screen
  // initialize points / editable brief / checklist state from review
}
```

### Reply update

```ts
const res = await fetch('/api/reply-update', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    originalText: review.originalText, // always the ORIGINAL request, never the reply
    replyText: replyInput,
    currentPoints: points, // current UI points — respects the user's label edits
    mode: rulesOnly ? 'rules-only' : 'ai',
  }),
});
// 200 → replyUpdateResultSchema.parse(await res.json())
// then: update points/brief/checklist from data.review.points / data.review,
// render data.changes (Before/After table), data.changeTrail,
// data.beforeCoverage → data.afterCoverage, data.replyNeedsManualReview.
```

### Client-side derivation & state rules

- The UI derives displayed Confirmed/Unclear/Missing lists and live counts from its **current `points` state** when the user edits labels client-side (the backend counts in `summaryCounts` describe the last server response, not unsaved edits).
- Editable brief/checklist text is **initialized from `brief` / `checklist` on each new review** (and re-initialized from `data.review` after a reply update).
- **`quoteSource === 'original'`** quotes exist in `review.originalText` → highlight them there (character-offset `<mark>`; whitespace-normalized matching is safe).
- **`quoteSource === 'reply'`** quotes exist in the pasted reply text → badge them `"From client reply"` and do NOT try to highlight them in the original panel.
- `needsManualReview` / `replyNeedsManualReview` items are **unlabeled** — never show Confirmed/Unclear/Missing badges on them.
- `Missing` points always have `quote: null` → render `"To be confirmed"`, never `"null"`.

### Timing & loading states (measured on the Round 2 build)

| Mode | Measured | Plan for UI |
|---|---|---|
| `rules-only` | ~4 ms server-side | instant; no spinner needed |
| `ai` (healthy) | ~1.7 s (gemini-2.5-flash); typically ~3–8 s | show loading state |
| `ai` (worst case fallback) | up to ~30 s (two 15 s timeouts) + rules pass | keep spinner + status text; response is still HTTP 200 with `meta.warning` |

### `meta` → banner mapping

- `modeUsed: 'ai'` → neutral/green badge `AI mode · {meta.modelUsed}`.
- `modeUsed: 'rules-only'` → badge `Rules-only mode · no external AI called`.
- `modeUsed: 'rules-only-fallback'` → amber info banner with `meta.warning` (e.g. `"AI key not configured — showing rules-only result. Review items manually."` or `"AI service unavailable or rate-limited — showing rules-only extraction. Please review items manually."`).
- `languageWarning: true` → info banner `"Language support may be limited. Quotes remain in the original language."`
- `lengthWarning: true` → subtle note `"Long request (>6,000 characters) — double-check coverage."`

### Input limits

- Hard cap 8,000 chars per text field (400 with a trim message above the cap). Soft warn > 6,000 chars (`lengthWarning`).
- Empty/whitespace text is blocked with the exact 400 messages above (UI should also block before fetching).
