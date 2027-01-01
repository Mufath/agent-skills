---
name: apsi-srs-craft
description: >-
  Author rigorous, publication-ready Information Systems Analysis & Design (APSI) and SRS/BRD
  documents using Quarto Book (.qmd to .docx/.pdf), SSOT Registry traceability, [AS-BUILT] vs
  [PLANNED PATCH] code audits, and strict monochrome OMG UML 2.5 / BPMN 2.0 Draw.io diagrams.
  Use when writing academic or enterprise software specs, system analysis reports, RTM matrices,
  Draw.io UML/BPMN/DFD/ERD diagrams for formal docs, or Quarto Word/PDF thesis deliverables.
---

# APSI & SRS Craft

Produce **audit-grade, print-ready Information Systems Analysis & Design (APSI) and SRS/BRD reports** grounded strictly in real code or verified stakeholder requirements, featuring **monochrome enterprise UML/BPMN/DFD/ERD diagrams** and automated **Quarto -> DOCX/PDF** formatting.

*For interactive web/GitHub architecture explorers, use `repo-diagram` instead. This skill targets formal academic, enterprise, and printable specification documents.*

## Hard Invariants (Never Cut)

1. **Zero guessing, code truth first.** Every actor, endpoint, database column, rule, and test case must come directly from inspected source code, schemas, migrations, or confirmed stakeholder specs. Explicitly tag current behavior as **`[AS-BUILT]`** and proposed fixes/additions as **`[PLANNED PATCH]`**.
2. **Lock a Single Source of Truth (SSOT) Registry first.** Assign immutable IDs (`ROL-xx`, `EXT-xx`, `MOD-xx`, `FR-xx`, `NFR-xx`, `UC-xx`, `P-xx`, `API-xx`, `AUD-xx`, `TC-xx`) in Chapter 0 / `index.qmd` before writing Chapters 1-10. Never invent conflicting IDs or rename labels mid-document.
3. **End-to-end Requirements Traceability (RTM).** Close every report with a matrix linking business pain (`PB-xx`) -> requirement (`FR-xx`) -> use case (`UC-xx`) -> API/code (`API-xx`) -> audit/patch (`AUD-xx`) -> test case (`TC-xx`) -> status (`[AS-BUILT]` / `[PLANNED PATCH]`).

## Default Heuristics (Override With Evidence)

These defaults fit print-ready academic and enterprise specs. Follow the Override Protocol in `engineering-discipline` when an institution's template, brand guideline, or digital-only format requires a different convention (name the heuristic and give 1 line of evidence).

1. **Formal monochrome diagrams by default.** For printed specs and academic reports following **OMG UML 2.5, BPMN 2.0, ISO 5807, and IEEE SRS**, default to pure white `#FFFFFF` boxes, faint neutral swimlanes (`#F8FAFC`/`#F1F5F9`), crisp `#0F172A`/`#334155` strokes (`1-1.5px`), at most **one restrained accent hue** (optional `#1E3A5F` slate-navy), and **dashed lines + stereotypes/labels** for `[PLANNED PATCH]` or error branches so diagrams remain legible in grayscale print. Override color styling only if a faculty/enterprise style guide or color-digital spec asks for it.
2. **Standard notation shapes.** Use proper UML/BPMN geometry in Draw.io (`shape=umlFrame` for `alt`/`opt`/`loop`, `X`/`+` BPMN gateways, real UML stick actors, Crow's Foot ER notation) rather than sticky notes or cartoon icons; use equivalent formal tools (e.g., PlantUML/Mermaid) if Draw.io is unavailable or a newer workflow fits better.
3. **Zero em-dashes and crisp Indonesian/English technical prose.** Keep writing formal, objective, precise, and consistent with the project's language setting (`lang: id` or `lang: en`), avoiding em-dashes (`U+2014`) unless required by an official style manual.

---

## Workflow

### Phase 1: Code/Requirement Audit & SSOT Registry Lock
Read [references/ssot-and-traceability.md](./references/ssot-and-traceability.md) and start from [assets/index-ssot-template.qmd](./assets/index-ssot-template.qmd):
1. Inventory real actors, external systems, routes/endpoints, DB tables, auth/RBAC rules, and automated tests (optionally emit a CSV audit metrics file via script).
2. Catalog concrete technical gaps/audit findings as `AUD-01..N` with severity (`Kritis`/`Tinggi`/`Menengah`), target files, and Definition of Done.
3. Lock `ROL`, `EXT`, `MOD`, `FR`, `UC`, `P`, and `AUD` tables in `index.qmd` before drafting any chapter.

### Phase 2: Standard 10-Chapter APSI / SRS Structure
Adapt chapter depth to project scope (skip irrelevant chapters only if explicitly agreed):
- `index.qmd`: Executive Summary & SSOT Registry
- `01-kebutuhan-sistem.qmd`: Context, Scope, RBAC Matrix, FR/NFR
- `02-proses-bisnis.qmd`: As-Is vs To-Be BPMN, 5-Why Root Cause, DFD Level 1
- `03-use-case.qmd`: Use Case Diagram & Structured Use Case Specifications
- `04-activity.qmd`: Activity Diagrams (swimlanes, guards, exception flows)
- `05-basis-data.qmd`: CDM, PDM (Crow's Foot), Data Dictionary, Constraints & Indexes
- `06-class-diagram.qmd`: Boundary-Control-Entity (BCE) or Domain Class Diagram
- `07-sequence-api.qmd`: Sequence Diagrams & Full API Contract Catalog (`API-xx`)
- `08-desain-antarmuka.qmd`: Low-Fidelity Wireframes, Navigation Map & Key States
- `09-pengujian-sistem.qmd`: Test Plan, `TC-xx` Functional/Security/Regression Cases & Results
- `10-rtm-audit.qmd`: Audit Remediation Roadmap, Deployment Topology & Full RTM

### Phase 3: Formal Monochrome Draw.io Modeling
Read [references/formal-diagram-standards.md](./references/formal-diagram-standards.md) and reuse [assets/drawio-monochrome-palette.md](./assets/drawio-monochrome-palette.md):
- Generate clean `.drawio` XML using strict monochrome corporate styling (white boxes, neutral swimlanes, crisp black/slate borders, zero rainbow fills).
- Use orthogonal rounded=0 connectors for UML/DFD/ERD/BPMN, explicit `labelBackgroundColor=#FFFFFF`, consistent font sizes (`10-11pt` body, `13-14pt` title), and printable A4 landscape/portrait proportions.
- Export crisp PNG/SVG assets (`scale=2` / `>= 300 DPI` equivalent) into `images/` and verify zero clipped text, zero overlapping arrows, and legible grayscale readability.

### Phase 4: Quarto Book Build & DOCX/PDF Polish
Read [references/quarto-docx-pipeline.md](./references/quarto-docx-pipeline.md) and start from [assets/quarto-template.yml](./assets/quarto-template.yml):
- Use Quarto cross-references (`@tbl-`, `@fig-`, `@sec-`) instead of hardcoded table/figure numbers.
- Apply OOXML post-processing tips when exporting `.docx` (A4 portrait margins, `w:tblHeader`, `w:cantSplit`, `0.5pt` borders, unwrapped 1x1 wrappers, Word `SEQ` fields for dynamic `Ctrl+A -> F9` List of Figures/Tables).
- Run a final QA pass checking ID consistency, missing citations/links, grayscale diagram legibility, page breaks, and zero em-dashes.

---

## Bundled Files

- [references/ssot-and-traceability.md](./references/ssot-and-traceability.md) - Official ID taxonomy, `[AS-BUILT]` vs `[PLANNED PATCH]` rules, audit-finding format, and full RTM construction guide.
- [references/formal-diagram-standards.md](./references/formal-diagram-standards.md) - Strict monochrome OMG UML 2.5, BPMN 2.0, DFD, Crow's Foot CDM/PDM, BCE Class, Sequence (`umlFrame`), and wireframe rules for Draw.io XML (eliminating rainbow diagrams).
- [references/quarto-docx-pipeline.md](./references/quarto-docx-pipeline.md) - Quarto Book setup, `@tbl`/`@fig`/`@sec` cross-referencing, OOXML `.docx` polishing checklist, and pre-submission QA gate.
- [assets/quarto-template.yml](./assets/quarto-template.yml) - Starter `_quarto.yml` for bilingual/Indonesian or English APSI/SRS books (`docx` + `pdf`).
- [assets/index-ssot-template.qmd](./assets/index-ssot-template.qmd) - Fillable `index.qmd` SSOT Registry starter.
- [assets/drawio-monochrome-palette.md](./assets/drawio-monochrome-palette.md) - Copy-paste Draw.io XML style strings for strict monochrome enterprise/academic diagrams.
