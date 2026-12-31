# Round 2 report — sources (re-themable)

The submitted `docs/BriefReady_Round2.pdf` and `docs/BriefReady_Round2.docx` are generated from the files in this folder, in the same warm-editorial look as Round 1 (white paper, `#F4F2ED` panels, `#CFCCC4` rules, `#1A1A1A` ink).

## Change the colours

Both sources have a **single colour-configuration block at the top** — change these values and re-render:

| Variable | Default | Used for |
|---|---|---|
| `--ink` / `INK` | `#1A1A1A` | body text |
| `--ink-strong` / `INK_STRONG` | `#111111` | headings |
| `--ink-soft` / `INK_SOFT` | `#2A2A2A` | subtitle / secondary text |
| `--muted` / `MUTED` | `#6B6860` | kickers, footnotes, captions |
| `--paper` / `PAPER` | `#FFFFFF` | page background |
| `--panel` / `PANEL` | `#F4F2ED` | panels, table headers, code background |
| `--rule` / `RULE` | `#CFCCC4` | borders and rules |
| `--accent` / `ACCENT` | `#1A1A1A` | heading rules / panel left border |

- **PDF:** edit the `:root { ... }` block in `BriefReady_Round2.html` (first lines of `<style>`).
- **DOCX:** edit the `INK / INK_STRONG / ... / ACCENT` block in `build_round2_docx.py`.

## Re-render

```bash
# PDF (headless Chromium, same pipeline as Round 1)
chromium --headless --disable-gpu --no-sandbox --no-pdf-header-footer \
  --print-to-pdf=../BriefReady_Round2.pdf \
  "file://$PWD/BriefReady_Round2.html"

# DOCX (python-docx)
python3 -m pip install python-docx   # or use a venv
python3 build_round2_docx.py         # writes ../BriefReady_Round2.docx
```

Content changes go in the body of `BriefReady_Round2.html` and `build_round2_docx.py` (keep both in sync).
