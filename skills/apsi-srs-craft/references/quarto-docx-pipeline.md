# Quarto Book & Print-Ready DOCX/PDF Pipeline

## 1. Recommended Project Layout

```text
docs/laporan-apsi/
├── _quarto.yml                 # Book metadata, chapters, DOCX/PDF format settings
├── index.qmd                   # Executive summary + SSOT Registry tables
├── 01-kebutuhan-sistem.qmd     # Through 10-rtm-audit.qmd
├── diagrams/                   # Editable .drawio XML sources (version controlled!)
├── images/                     # Exported crisp PNG/SVG figures (scale=2, white bg)
├── scripts/
│   ├── audit-kode.py (or .R)   # Generates factual metrics CSV from live codebase
│   └── rapikan-docx.py         # Optional OOXML post-processor for Word polish
├── templates/
│   └── reference.docx          # Word styling template (margins, headings, styles)
└── _book/                      # Rendered output (gitignored)
```

## 2. Quarto Cross-Referencing Rules

Never hardcode "Tabel 1.2" or "Gambar 3.1" in prose; let Quarto resolve numbering dynamically:
- **Tables:** place `: Caption Text {#tbl-ssot-roles}` directly beneath the Markdown table, and cite via `@tbl-ssot-roles`.
- **Figures:** `![Formal Sequence Diagram](images/seq-01-oauth.png){#fig-seq-oauth width=95%}`, and cite via `@fig-seq-oauth`.
- **Sections:** `# Kebutuhan Sistem {#sec-bab1}`, and cite via `@sec-bab1`.
- **Inline Mermaid (for simple deployment/topology maps):** use the same calm monochrome `theme: 'base'` + `#FFFFFF`/`#1E293B` variables matching your Draw.io diagrams so visual style never clashes across the book.

## 3. OOXML `.docx` Post-Processing Checklist (Academic Indonesian / Enterprise Standard)

Quarto's default Pandoc `.docx` output often needs small OOXML refinements (`python-docx` / `lxml`) when universities or clients enforce strict Word templates:

1. **Page geometry:** Portrait A4 (`11906 x 16838 dxa` = `210 x 297 mm`), consistent margins (e.g., top/bottom `2.5cm`, left `3cm` or `2.5cm` for binding).
2. **Unified typography:** apply one consistent typeface across Cover, Headings, Body, Captions, Tables, and Footers (e.g., `Times New Roman` 12pt for Indonesian academic theses, or `Calibri`/`Inter` 10.5-11pt for corporate SRS).
3. **Clean narrative spacing:** line spacing `1.25-1.5`, justified body text (`w:jc w:val="both"`) for formal academic format, avoid orphan headings (`keep_with_next`).
4. **Crisp printable tables:**
   - Unwrap Pandoc's accidental `1x1` wrapper tables.
   - Thin uniform grid borders (`0.5pt` = `w:sz="4"`, color `#CBD5E1` or `#94A3B8`).
   - Add `<w:tblHeader/>` on header rows so headers repeat cleanly across page breaks.
   - Add `<w:cantSplit/>` on every data row so rows never slice in half across pages.
   - Use compact `8.5-9.5pt` font inside wide technical tables (API catalogs, RTM).
5. **Inline code polish:** render technical identifiers (`API-11`, `author_hash`) cleanly (bold plain text or crisp monospace without heavy gray background shading blocks that clutter printed pages).
6. **Dynamic Word fields:** convert figure/table captions to native Word `SEQ Gambar` / `SEQ Tabel` fields so reviewers can press **`Ctrl+A` then `F9`** in Microsoft Word to refresh Table of Contents, List of Figures, and List of Tables automatically.
7. **Image width clamping:** cap every embedded diagram to the printable content width (`<= 15.5 cm` on A4 with `2.5-3cm` margins) while preserving aspect ratio.

## 4. Pre-Submission Quality Gate

Before handing over a rendered `.docx` / `.pdf`:
- [ ] Every chapter renders cleanly with `quarto render` (zero missing image warnings or unresolved `@fig-`/`@tbl-`/`@sec-` references).
- [ ] All SSOT IDs cited in chapters match `index.qmd` 100% (no orphan or renamed IDs).
- [ ] All diagrams follow the monochrome UML 2.5 / BPMN 2.0 palette (zero rainbow boxes, shadows, or `note2` substitutes for `umlFrame`).
- [ ] Every `[AS-BUILT]` statement matches live code; every unimplemented recommendation is explicitly tagged `[PLANNED PATCH]`.
- [ ] Zero em-dashes (`U+2014`) anywhere in prose, tables, captions, or diagram titles (if project style forbids them).
- [ ] Spot-check rendered pages in Word/PDF viewer: cover page, TOC/LOF/LOT, one dense table (RTM/API), one wide BPMN/Sequence diagram, and final chapter.
