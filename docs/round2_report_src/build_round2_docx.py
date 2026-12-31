#!/usr/bin/env python3
"""Build docs/BriefReady_Round2.docx — Round 2 updated project report (warm editorial).

COLOR CONFIGURATION — change these values to re-theme the DOCX.
"""
from docx import Document
from docx.shared import Pt, Mm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

# ============================================================
# COLOR CONFIGURATION (hex without '#')
# ============================================================
INK        = "1A1A1A"   # body text
INK_STRONG = "111111"   # headings
INK_SOFT   = "2A2A2A"   # subtitle / secondary
MUTED      = "6B6860"   # kickers, footnotes, captions
PAPER      = "FFFFFF"   # page background
PANEL      = "F4F2ED"   # panels, table header shading, code background
RULE       = "CFCCC4"   # borders and rules
ACCENT     = "1A1A1A"   # heading rules / panel left border
# ============================================================

SERIF = "Liberation Serif"
MONO = "Liberation Mono"
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "BriefReady_Round2.docx")

doc = Document()

# ---- page setup (A4, margins ~15mm) ----
for s in doc.sections:
    s.page_width, s.page_height = Mm(210), Mm(297)
    s.left_margin = s.right_margin = Mm(14)
    s.top_margin = s.bottom_margin = Mm(15)

# ---- base styles ----
def set_font(style_or_run, name, size=None, color=None, bold=None, italic=None):
    f = style_or_run.font
    f.name = name
    rpr = style_or_run.element.get_or_add_rPr() if hasattr(style_or_run, "element") else style_or_run._element.get_or_add_rPr()
    rfonts = rpr.find(qn("w:rFonts"))
    if rfonts is None:
        rfonts = OxmlElement("w:rFonts"); rpr.append(rfonts)
    for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rfonts.set(qn(a), name)
    if size: f.size = Pt(size)
    if color: f.color.rgb = RGBColor.from_string(color)
    if bold is not None: f.bold = bold
    if italic is not None: f.italic = italic

st = doc.styles["Normal"]
set_font(st, SERIF, 9.6, INK)
st.paragraph_format.space_after = Pt(4)
st.paragraph_format.line_spacing = 1.15

for name, size, before, after in (("Heading 2", 14.5, 14, 5), ("Heading 3", 11, 9, 3)):
    h = doc.styles[name]
    set_font(h, SERIF, size, INK_STRONG, bold=True)
    h.paragraph_format.space_before = Pt(before)
    h.paragraph_format.space_after = Pt(after)
    h.paragraph_format.keep_with_next = True
    if name == "Heading 2":
        ppr = h.element.get_or_add_pPr()
        pbdr = OxmlElement("w:pBdr")
        bottom = OxmlElement("w:bottom")
        bottom.set(qn("w:val"), "single"); bottom.set(qn("w:sz"), "10")
        bottom.set(qn("w:space"), "3"); bottom.set(qn("w:color"), ACCENT)
        pbdr.append(bottom); ppr.append(pbdr)

for lname in ("List Bullet", "List Number"):
    ls = doc.styles[lname]
    set_font(ls, SERIF, 9.6, INK)
    ls.paragraph_format.space_after = Pt(2.5)

# ---- helpers ----
def shade_cell(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto"); shd.set(qn("w:fill"), fill)
    tcPr.append(shd)

def cell_borders(cell, color=RULE, sz="4", left=None):
    tcPr = cell._tc.get_or_add_tcPr()
    borders = OxmlElement("w:tcBorders")
    for edge in ("top", "left", "bottom", "right"):
        el = OxmlElement(f"w:{edge}")
        el.set(qn("w:val"), "single")
        if edge == "left" and left:
            el.set(qn("w:sz"), left[0]); el.set(qn("w:color"), left[1])
        else:
            el.set(qn("w:sz"), sz); el.set(qn("w:color"), color)
        borders.append(el)
    tcPr.append(borders)

def cell_margins(table, top=40, bottom=40, left=70, right=70):
    tblPr = table._tbl.tblPr
    mar = OxmlElement("w:tblCellMar")
    for edge, val in (("top", top), ("left", left), ("bottom", bottom), ("right", right)):
        el = OxmlElement(f"w:{edge}")
        el.set(qn("w:w"), str(val)); el.set(qn("w:type"), "dxa")
        mar.append(el)
    tblPr.append(mar)

def add_runs(par, text, size=8.7, color=INK, bold=False, base_font=SERIF):
    """Mini markup: **bold** and `code`."""
    import re
    for tok in re.split(r"(\*\*.*?\*\*|`.*?`|\*[^*]+\*)", text):
        if not tok: continue
        if tok.startswith("**") and tok.endswith("**"):
            r = par.add_run(tok[2:-2]); set_font(r, base_font, size, color, bold=True)
        elif tok.startswith("`") and tok.endswith("`"):
            r = par.add_run(tok[1:-1]); set_font(r, MONO, size - 0.3, color)
            rpr = r._element.get_or_add_rPr()
            shd = OxmlElement("w:shd"); shd.set(qn("w:val"), "clear"); shd.set(qn("w:fill"), PANEL); rpr.append(shd)
        elif tok.startswith("*") and tok.endswith("*") and len(tok) > 2:
            r = par.add_run(tok[1:-1]); set_font(r, base_font, size, color, bold=bold, italic=True)
        else:
            r = par.add_run(tok); set_font(r, base_font, size, color, bold=bold)

def para(text="", size=9.6, color=INK, bold=False, italic=False, style=None, after=4, base_font=SERIF):
    p = doc.add_paragraph(style=style) if style else doc.add_paragraph()
    p.paragraph_format.space_after = Pt(after)
    if text:
        add_runs(p, text, size=size, color=color, bold=bold, base_font=base_font)
        if italic:
            for r in p.runs: r.font.italic = True
    return p

def table(rows, widths=None, header=True, size=8.7, first_col_bold=False):
    t = doc.add_table(rows=len(rows), cols=len(rows[0]))
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    cell_margins(t)
    for ri, row in enumerate(rows):
        for ci, val in enumerate(row):
            cell = t.cell(ri, ci)
            cell.text = ""
            p = cell.paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.1
            is_head = header and ri == 0
            bold = is_head or (first_col_bold and ci == 0)
            add_runs(p, str(val), size=size, color=INK, bold=bold)
            if is_head:
                shade_cell(cell, PANEL)
            cell_borders(cell)
            if widths and ci < len(widths):
                cell.width = Mm(widths[ci])
    if widths:
        for row in t.rows:
            for ci, w in enumerate(widths):
                if ci < len(row.cells): row.cells[ci].width = Mm(w)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
    return t

def panel(text, kicker=None, width=182):
    t = doc.add_table(rows=1, cols=1)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    cell_margins(t, top=90, bottom=90, left=120, right=120)
    c = t.cell(0, 0); c.width = Mm(width); c.text = ""
    shade_cell(c, PANEL)
    cell_borders(c, color=PANEL, left=("18", ACCENT))
    p0 = c.paragraphs[0]
    p0.paragraph_format.space_after = Pt(3)
    if kicker:
        add_runs(p0, kicker, size=7.5, color=MUTED, bold=True, base_font=MONO)
    else:
        add_runs(p0, text, size=8.8, color=INK)
    if kicker:
        p1 = c.add_paragraph(); p1.paragraph_format.space_after = Pt(0)
        add_runs(p1, text, size=8.8, color=INK)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
    return t

# ============================== CONTENT ==============================
k = doc.add_paragraph(); k.paragraph_format.space_after = Pt(5)
r = k.add_run("CODEPULSE 48 HACKATHON  ·  ROUND 2 — THE BUILD  ·  UPDATED PROJECT REPORT")
set_font(r, MONO, 7.5, MUTED, bold=True)

t = doc.add_paragraph(); t.paragraph_format.space_after = Pt(0)
r = t.add_run("BriefReady"); set_font(r, SERIF, 23, INK_STRONG, bold=True)
st_ = doc.add_paragraph(); st_.paragraph_format.space_after = Pt(8)
r = st_.add_run("Turn one pasted project request into an evidence-backed, editable brief — without guessing.")
set_font(r, SERIF, 12, INK_SOFT, italic=True)

meta = [
    ("TEAM", "**HOGWARTS_COD3RS** — Sai Tanmaya Nayak (Backend & verification lead) · Sagnik Mukherjee (Frontend & UI/UX lead) · KIIT University, 3rd-year BTech CS"),
    ("BUILD WINDOW", "Round 2 — 29 Dec 2026, 10:00 AM → 1 Jan 2027, 10:00 AM IST"),
    ("LIVE PRODUCT", "https://briefready-neon-alpha.vercel.app"),
    ("SOURCE CODE", "https://github.com/Tanmaya-Nayak/BriefReady (public, MIT licence)"),
    ("ROUND 1 PLAN", "Preserved unchanged in `README.md` (this document updates it for the built product)"),
]
mt = doc.add_table(rows=len(meta), cols=2)
mt.autofit = False
cell_margins(mt, top=50, bottom=50, left=40, right=40)
for i, (lab, val) in enumerate(meta):
    c0, c1 = mt.cell(i, 0), mt.cell(i, 1)
    c0.width, c1.width = Mm(34), Mm(148)
    for c in (c0, c1):
        c.text = ""
        cell_borders(c, color="FFFFFF")
        tcPr = c._tc.get_or_add_tcPr()
        b = tcPr.find(qn("w:tcBorders"))
        top = b.find(qn("w:top")); top.set(qn("w:color"), RULE); top.set(qn("w:val"), "single")
        b.find(qn("w:left")).set(qn("w:val"), "nil"); b.find(qn("w:right")).set(qn("w:val"), "nil"); b.find(qn("w:bottom")).set(qn("w:val"), "nil")
    p = c0.paragraphs[0]; p.paragraph_format.space_after = Pt(0)
    add_runs(p, lab, size=7.3, color=MUTED, bold=True, base_font=MONO)
    p = c1.paragraphs[0]; p.paragraph_format.space_after = Pt(0)
    add_runs(p, val, size=8.8, color=INK)
doc.add_paragraph().paragraph_format.space_after = Pt(0)

# 1
doc.add_heading("1. What Round 2 delivered — the product in one page", level=2)
para("**BriefReady** reviews a project request exactly as the client wrote it. It extracts the stated details, labels every point **Confirmed**, **Unclear** or **Missing**, quotes the exact phrase for every Confirmed/Unclear item, flags vague wording, and builds an editable brief, a deliverables checklist and a prioritized list of client questions. Nothing is presented as fact unless it was verified against the original text.")
doc.add_heading("The shipped end-to-end workflow", level=3)
for it in [
    "**Paste one request** (or pick one of 4 built-in samples) and choose an extraction mode — **AI** (Gemini cloud), **Local** (on-device deterministic extraction, zero network calls for extraction) or **Rules** (server-side deterministic).",
    "**Review the labels** — the original wording stays beside the review; clicking any point highlights its exact verified quote in the original panel. Vague terms are flagged with plain reasons. Failed quotes are moved, unlabeled, to *Needs manual review*.",
    "**Edit, rebuild, copy** — points, brief, checklist and questions are editable; checklist and coverage recompute live from the current points; every block copies with one click.",
    "**Paste the client's reply** — the reply is verified against its own text, merged into the review, and shown as a before/after change table with a change trail and before/after coverage; *Reset to original review* restores instantly.",
    "**Coverage scorecard** — 7 tracked categories (pages, features, deadline, budget, content owner, done criteria, hosting/domain) show covered / unclear / missing with plain-language reasons — and never claim “ready” without evidence.",
]:
    p = doc.add_paragraph(style="List Number"); add_runs(p, it.replace("*", ""), size=9.2)

# stat grid
sg = doc.add_table(rows=1, cols=4); sg.autofit = False
cell_margins(sg, top=80, bottom=80, left=90, right=90)
for i, (n, l) in enumerate([("76/76", "tests passing"), ("0", "typecheck errors"), ("3", "extraction modes (AI · Local · Rules)"), ("100%", "quote-verified invariant")]):
    c = sg.cell(0, i); c.width = Mm(45.5); c.text = ""
    cell_borders(c); shade_cell(c, PAPER)
    p = c.paragraphs[0]; p.paragraph_format.space_after = Pt(0)
    r = p.add_run(n); set_font(r, SERIF, 16, INK_STRONG, bold=True)
    p2 = c.add_paragraph(); p2.paragraph_format.space_after = Pt(0)
    add_runs(p2, l.upper(), size=6.8, color=MUTED, bold=True, base_font=MONO)
doc.add_paragraph().paragraph_format.space_after = Pt(0)

panel("**Live verification (31 Dec 2026, against the deployed URL):** `POST /api/review` in *Rules* mode → HTTP 200 in **9 ms**; in *AI* mode → HTTP 200, `gemini-2.5-flash`, **~1 s**; in *Local* mode → HTTP 200 with server-side re-verification. Production build clean (6/6 pages, `/` = 135 kB First Load JS); live smoke suite **57/57** effective passes; 76/76 Vitest tests (55 backend + 21 UI) and `tsc --noEmit` 0 errors.")

# 2
doc.add_heading("2. List of features completed (mapped to the Round 1 plan F1–F8)", level=2)
table([
    ["Round 1 feature", "Delivered in Round 2 (UI + backend)", "Verified by"],
    ["**F1. Single-request input**", "Textarea with live counter (soft warning >6,000 chars, hard cap 8,000), 4 sample chips, Review brief CTA; original text shown unchanged beside the review in a read-only panel.", "UI tests, live API, 400 contract strings"],
    ["**F2. Extraction**", "Deterministic rules engine (dates, responsibilities, negations, contradictions, budget, pages, features, deliverables, mobile-friendly) + optional Gemini AI extraction + on-device Local extraction — all merged into one typed pipeline.", "rules tests (13), live AI/Local runs"],
    ["**F3. Labeling + quotes**", "Verification gate: every Confirmed/Unclear quote must verify (normalized-whitespace substring) or the item is removed and listed unlabeled in Needs manual review; Missing items always `quote: null`; labels carry icon + text (never colour alone).", "verifier tests (12), 100% quote-validity invariant"],
    ["**F4. Vague-term flagging**", "31-term curated dictionary with plain reasons; exact trigger phrase quotes; adjacent style terms merged; vague-term chips in the summary bar jump to the matching Unclear point.", "rules tests (≥90% detection)"],
    ["**F5. Brief + checklist**", "Deterministic builders: `brief.confirmed` only from Confirmed points; unresolved items always “To be confirmed”; per-item edit/delete and Rebuild from current points; checklist toggles; live recompute after edits.", "pipeline/replyMerge tests + UI logic tests"],
    ["**F6. Prioritized questions**", "Template questions from unresolved categories in priority order (pages → features → deadline → budget → content owner → done criteria → hosting/domain), each with a `blocks` tag; per-question and copy-all (numbered plain text).", "pipeline test + live response"],
    ["**F7. Edit & copy**", "Inline point editing with validation (a Confirmed promotion is blocked unless its quote verifies verbatim); copy buttons with “Copied!” feedback and a clipboard-blocked fallback; client reply updates respect user edits.", "replyMerge tests (9), uiLogic tests"],
    ["**F8. Contradiction & negation**", "“no e-commerce” → Confirmed `constraint` (never a deliverable); “Launch by Friday, no rush though” → Unclear deadline with a conflict reason naming both cues; explicit date wins over vague timing.", "rules tests + replyMerge negation test"],
], widths=[34, 108, 40])

doc.add_heading("Also delivered beyond F1–F8", level=3)
for it in [
    "**Three named improvements (Round 2 level complete)** — evidence highlighting, client reply update with diff/trail, coverage scorecard (see §3).",
    "**Local extraction mode** — the deterministic rules engine also runs in the browser; candidates are re-verified server-side through the same gate; the text never leaves the browser for extraction.",
    "**Honest fallback UX** — AI failure (429 / 5xx / timeout / malformed output / missing key) never produces HTTP 500: a complete rules-only review is returned with a calm warning banner.",
    "**Accessible, responsive UI** — semantic controls, labels on every field, visible focus rings, `aria-live` announcements, keyboard-selectable points, dialog modals with Escape/backdrop close, mobile-first layout.",
    "**Privacy & About modals** — plain-language explanation of what is sent where (AI / Local / Rules), AI-tool disclosure, team links.",
]:
    p = doc.add_paragraph(style="List Bullet"); add_runs(p, it, size=9.2)

# 3
doc.add_heading("3. The three major improvements for Round 3 — substantial, not cosmetic", level=2)
para("Named in the Round 1 plan and carried through Round 2; each has a concrete Round 3 target that requires real product work.")
table([
    ["Improvement", "Round 2 (Build) — reached", "Round 3 (Finish) — the target we are judged on"],
    ["**1. Evidence highlighting**", "Clicking a labeled Confirmed/Unclear item highlights its exact verified quote in the original panel; Missing and unverified items show no fake highlight; Escape clears.", "Highlighting stays accurate after user edits (character-offset refresh), shows quote-match status, and is fully keyboard-accessible."],
    ["**2. Client reply update**", "Pasting the client's reply shows a before/after diff of which fields became Confirmed/updated and which are still “To be confirmed”, with a change trail and coverage before → after.", "Full verification gate re-runs on the merged request and reply, carries forward unchanged verified quotes, and records a visible change trail including any items needing manual review."],
    ["**3. Coverage scorecard**", "Rules-based count of covered vs. missing categories beside the review; never claims “ready” without evidence; recomputes live after edits and after a reply.", "Category coverage with plain-language reasons validated against the 15-request test set, plus before/after coverage after a client reply update."],
], widths=[34, 74, 74])

# 4
doc.add_heading("4. Technology and implementation details", level=2)
table([
    ["Layer", "Choice & version", "Why"],
    ["Framework", "Next.js 15.5.31 (App Router, Node runtime route handlers) · React 19.3.1", "One deployable project for UI + API, no separate backend service"],
    ["Language / validation", "TypeScript 5.9.3 (strict) · Zod 3.25.76", "One typed contract at every boundary — API input, LLM output, client response parsing"],
    ["Styling", "Tailwind CSS 3.4.19", "Fast, responsive, accessible layout without bespoke CSS"],
    ["AI (optional)", "Google AI Studio Gemini API — `gemini-2.5-flash` primary, `gemini-3.1-flash-lite` automatic fallback", "Strict JSON-schema output, verified verbatim quotes, direct key (no third-party relay)"],
    ["Testing", "Vitest 3.2.7 — 76 tests in 6 files (55 backend + 21 UI)", "Quote invariant, rules, reply merge, pipeline, UI logic"],
    ["Hosting", "Vercel (Hobby) — Root Directory `web`, auto-deploy from `main`", "Free tier, HTTPS, every push deploys"],
], widths=[34, 84, 64])

doc.add_heading("End-to-end data flow", level=3)
para("paste → input validation (empty / 8,000-char cap / 6,000-char warning / non-Latin-ratio check) → **deterministic rules pass (always)** → AI extraction (AI mode only; strict `json_schema`, temperature 0, 15 s timeout) → **verification gate** (Zod shape + normalized-whitespace quote verification; failed quotes → unlabeled Needs manual review; rules override: vague quote → Unclear, negation → constraint, conflict → Unclear) → merge/dedupe → deterministic Missing-category resolution → deterministic builders (brief / checklist / questions / summary counts) → coverage scorecard → typed `ReviewResult` → client Zod re-validation → render.", size=8.5, color=INK_SOFT)
para("**Reply update:** reply → rules (+ optional AI / local candidates) → verification against the reply text → deterministic merge by tracked category (negation removal with trail) → `{ review, beforeCoverage, afterCoverage, changes, changeTrail, replyNeedsManualReview }`.", size=8.5, color=INK_SOFT)
para("**Local mode:** the same rules engine runs in the browser (`src/utils/localExtractor.ts`); its candidates are sent with `mode: 'local'` and re-verified server-side through the same gate — the server stays authoritative.", size=8.5, color=INK_SOFT)

doc.add_heading("Key technical decisions", level=3)
for it in [
    "**Verification gate is the core idea:** the LLM may only propose; every quote must exist verbatim (whitespace-normalized) in its source or the item is dropped to Needs manual review. This is what keeps “no assumptions as facts” true.",
    "**Deterministic Missing categories:** the rules layer computes all 7 Missing categories; the LLM only extracts stated Confirmed/Unclear candidates — Missing labels are 100% deterministic and output size/latency drop.",
    "**Never-500 AI failure policy:** 429 / 5xx / timeout / malformed JSON / missing key all return HTTP 200 with a complete rules-only result, `meta.modeUsed: 'rules-only-fallback'` and a plain-English warning (verified with mocked failures + a real no-key run).",
    "**Privacy by design:** `GEMINI_API_KEY` is server-only (never `NEXT_PUBLIC_`, never in responses); no database, no auth, no cookies — request text is processed in memory per request.",
    "**Frozen contract:** `docs/API_CONTRACT.md` with real captured JSON let the UI and backend be built in parallel against the same types.",
]:
    p = doc.add_paragraph(style="List Bullet"); add_runs(p, it, size=9.2)

# 5
doc.add_heading("5. What changed from the original proposal — and why it is the better call", level=2)
table([
    ["Change", "What changed", "Why it is better"],
    ["**LLM provider: Groq → Google AI Studio**", "Round 1 planned Groq `openai/gpt-oss-20b` (marked “confirm before enabling”). Round 2 uses `gemini-2.5-flash` with `gemini-3.1-flash-lite` fallback.", "Pre-enablement testing: `gpt-oss-20b` was no longer served on the team's Groq account; its replacement wrapped quotes (0/5 verbatim matches), confirmed vague terms and omitted Missing categories. Groq Free hit a 1,000-output-tokens/min cap after one response (HTTP 429). Gemini gave strict JSON-schema output, verbatim quotes and headroom for interactive use."],
    ["**Extraction mode switch: ON/OFF → AI / Local / Rules**", "The Round 1 wireframe's single Rules-only mode toggle became a 3-mode segmented switch.", "Gives users an explicit privacy/quality choice: cloud AI, on-device deterministic extraction (zero network calls for extraction), or server-side rules — each honestly labelled in the UI."],
    ["**Missing categories made deterministic**", "Round 1 left Missing-category detection in the LLM/check list; Round 2 computes it in the rules layer.", "100% deterministic Missing labels, smaller LLM output, lower latency — the LLM only does what it is good at."],
    ["**Local extraction mode added**", "New: on-device rules engine in `src/utils/localExtractor.ts` + additive `mode: 'local'` API support.", "Zero-network extraction option with the same server-side verification guarantee; the text can stay in the browser."],
], widths=[36, 68, 78])
para("**Unchanged from Round 1:** the hybrid architecture (rules always gate every item, verification gate removes unverified quotes, rules-only fallback guarantees HTTP 200), the three named improvements, and the free-tier-only stack.", size=8.5, color=INK_SOFT)

# 6
doc.add_heading("6. How this maps to the Round 2 judging criteria (100 points)", level=2)
table([
    ["Criterion", "Pts", "Evidence", "Status"],
    ["**Core workflow runs end to end**", "30", "Judge opens briefready-neon-alpha.vercel.app → pastes a request (or clicks a sample) → Review brief → labeled points with verified quotes highlighted in the original → editable brief/checklist → copy questions → apply a client reply → see diff, trail and coverage. No login, no setup. Live-verified end to end (31 Dec).", "✅ Working live"],
    ["**Technical depth and reliability**", "25", "Strict typed contract end to end (Zod at API input, LLM output and client boundary); verification gate; 3-mode extraction; two-model AI fallback with 15 s timeout; never-500 policy; 76/76 tests, 0 typecheck errors, clean build, 57/57 live smoke checks; auto-deploy from GitHub.", "✅ Documented & tested"],
    ["**Progress against the plan**", "20", "All Round 1 features F1–F8 are real, not stubbed (§2). The one direction change (Groq → Gemini) and the mode-switch evolution are explained with measured evidence (§5). Deferred items (multi-turn reply chains) are named with rationale instead of hidden.", "✅"],
    ["**The three improvements you named**", "15", "Three substantial Round 3 targets (§3) — each requires real engineering (post-edit highlight offsets; full re-verification + change trail on merged text; coverage validated on the 15-request set), not cosmetic tweaks. Round 2 level of all three is already delivered.", "✅ Named + R2 level done"],
    ["**Usability so far**", "10", "A first-time visitor sees a welcome card, a 3-step mini guide and 4 sample chips; labels always carry icon + text; missing items say “To be confirmed”; copy has feedback and a fallback; modals explain privacy and AI use; responsive layout; 13-step judge walkthrough documented in `docs/ROUND2_USABILITY_WALKTHROUGH.md`.", "✅ Walkthrough documented"],
], widths=[34, 9, 112, 27])

# 7
doc.add_heading("7. Our roles and the part each of us built — in our own words", level=2)
roles = doc.add_table(rows=1, cols=2); roles.autofit = False
cell_margins(roles, top=90, bottom=90, left=120, right=120)
for i, (kick, quote, foot) in enumerate([
    ("SAI TANMAYA NAYAK · BACKEND & VERIFICATION",
     "“I built BriefReady's backend and verification pipeline: the deterministic rules engine and 31-term vague-term dictionary, the quote-verification gate that guarantees every label cites the original text, the Gemini AI adapter with automatic fallback, the reply-merge logic, the two API routes, the 55 backend tests and the Vercel deployment.”",
     "GitHub: github.com/Tanmaya-Nayak · Modules: web/src/lib/**, web/src/app/api/**, web/tests/backend/**"),
    ("SAGNIK MUKHERJEE · FRONTEND & UI/UX",
     "“I built BriefReady's interface: the review dashboard, evidence-highlighting panel, editable brief and checklist, client-reply diff view, coverage scorecard, accessibility and responsive layout, plus the on-device local extraction mode and the 21 UI logic tests.”",
     "GitHub: github.com/sagnikmukherjeecode · Modules: web/src/app/page.tsx, web/src/components/**, web/src/utils/**, web/tests/ui/**"),
]):
    c = roles.cell(0, i); c.width = Mm(91); c.text = ""
    shade_cell(c, PANEL); cell_borders(c, color=PANEL, left=("18", ACCENT))
    p = c.paragraphs[0]; p.paragraph_format.space_after = Pt(3)
    add_runs(p, kick, size=7.2, color=MUTED, bold=True, base_font=MONO)
    p = c.add_paragraph(); p.paragraph_format.space_after = Pt(3)
    add_runs(p, quote, size=8.6)
    p = c.add_paragraph(); p.paragraph_format.space_after = Pt(0)
    add_runs(p, foot, size=7.6, color=MUTED)
doc.add_paragraph().paragraph_format.space_after = Pt(0)
para("Final certificate lines are personalised by each member in their own submission form, per the event rules (one submission per participant, naming their role and the part they built).", size=8, color=MUTED)

# 8
doc.add_heading("8. Honest limitations & Round 3 plan", level=2)
for it in [
    "**Multi-turn reply chains** — Round 2 supports one client reply at a time, applied robustly; chaining reply #2 on top of reply #1 (and cross-message contradiction detection) is a committed Round 3 improvement.",
    "**15-request evaluation** — collection is in progress; no results are claimed. The harness (quote-invariant checks over anonymised fixtures) is ready to run when the set is collected.",
    "**Manual browser click-through** — verified via unit tests, live API smoke tests, production build and headless DOM dump; the full manual pass (incl. ~375 px viewport) and final accessibility audit are Round 3 tasks (R3.3).",
    "**Round 3 focus** — deliver the Round 3 level of the three named improvements (§3), harden edge cases from the 15-request testing, and complete the privacy / accessibility / responsible-design documentation.",
]:
    p = doc.add_paragraph(style="List Bullet"); add_runs(p, it, size=9.2)

para("Links: Live — https://briefready-neon-alpha.vercel.app · Repository — https://github.com/Tanmaya-Nayak/BriefReady · API contract — docs/API_CONTRACT.md · Backend report — docs/ROUND2_BACKEND_REPORT.md · UI/UX report — docs/UI_UX_REPORT.md · Usability walkthrough — docs/ROUND2_USABILITY_WALKTHROUGH.md · Submission checklist — docs/ROUND2_SUBMISSION.md. All claims in this document were verified by running the commands and live requests described on 29–31 Dec 2026. AI-coding tools used during the build window are disclosed in the backend report (§3).", size=8, color=MUTED)

doc.save(OUT)
print("wrote", OUT)
