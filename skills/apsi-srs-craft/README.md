# apsi-srs-craft

A modular AI agent skill for authoring **formal, publication-ready APSI (Information Systems Analysis & Design) and SRS/BRD reports** using **Quarto Book (`.qmd` -> `.docx` / `.pdf`)**, **SSOT Registry traceability**, and **strict monochrome OMG UML 2.5 / BPMN 2.0 Draw.io diagrams**.

Enforces *zero-guessing* code audits (`[AS-BUILT]` vs `[PLANNED PATCH]`), end-to-end RTM matrices, and calm academic/enterprise diagram typography (no rainbow boxes).

---

## Sample Output (Illustrative)

Campus Room Booking example following `assets/drawio-monochrome-palette.md` and `assets/index-ssot-template.qmd` ([SSOT & RTM sample](./examples/sample-ssot-and-rtm.md) · [Monochrome BPMN SVG](./examples/sample-bpmn-monochrome.svg)):

![apsi-srs-craft monochrome BPMN 2.0 sample](../../docs/previews/apsi-srs-bpmn-monochrome.png)

**Example Prompt -> Output:**
- **Prompt:** `"Draft Chapter 1-3 APSI/SRS docs for this codebase with locked SSOT IDs, RTM traceability, and monochrome BPMN diagrams."`
- **What you get:** Quarto Book `.qmd` chapters ready for `.docx`/`.pdf`, locked SSOT Registry distinguishing `[AS-BUILT]` vs `[PLANNED PATCH]`, RTM audit tables, and print-safe monochrome UML 2.5 / BPMN 2.0 diagrams.

---

## Installation

### Antigravity (Global - Available in All Projects)
Copy `skills/apsi-srs-craft/` from `Mufath/agent-skills` into your global Antigravity skills directory:
```text
~/.gemini/config/skills/apsi-srs-craft/
```

Using `npx skills`:
```bash
npx skills add Mufath/agent-skills --skill apsi-srs-craft
```

Or manually on Windows (PowerShell):
```powershell
git clone https://github.com/Mufath/agent-skills.git
Copy-Item -Recurse -Force ".\agent-skills\skills\apsi-srs-craft" "$env:USERPROFILE\.gemini\config\skills\apsi-srs-craft"
```

### Project-Scoped (`.agents/skills/`)
To check this skill into a specific repository for a team:
```text
<project-root>/.agents/skills/apsi-srs-craft/
```

---

## What's Included

| Path | Purpose |
| :--- | :--- |
| `SKILL.md` | 4-phase APSI/SRS authoring workflow, zero-guessing rules, and standard 10-chapter structure |
| `references/ssot-and-traceability.md` | ID taxonomy (`ROL`/`EXT`/`MOD`/`FR`/`UC`/`P`/`API`/`AUD`/`TC`), `[AS-BUILT]` vs `[PLANNED PATCH]`, and RTM guide |
| `references/formal-diagram-standards.md` | Strict monochrome UML 2.5, BPMN 2.0, DFD, Crow's Foot CDM/PDM, BCE Class, Sequence (`umlFrame`), and wireframe rules |
| `references/quarto-docx-pipeline.md` | Quarto Book setup, cross-references, A4 OOXML `.docx` post-processing rules, and QA checklist |
| `assets/quarto-template.yml` | Starter `_quarto.yml` configuration (`docx` + `pdf`) |
| `assets/index-ssot-template.qmd` | Starter `index.qmd` SSOT Registry tables |
| `assets/drawio-monochrome-palette.md` | Copy-paste monochrome Draw.io XML style strings |
