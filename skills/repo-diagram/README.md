# repo-diagram

A **GitDiagram-inspired** AI agent skill for turning any codebase or system spec into **verified, readable, clickable architecture diagrams** using Mermaid.js and a standalone pan/zoom HTML explorer.

Works for GitHub READMEs, technical design docs, onboarding walkthroughs, PR architecture reviews, and self-contained interactive browser explorers with search, theme switching, click-to-inspect file drawers, and SVG/PNG/PDF export.

---

## Live Preview

Try the generated output directly without installing: **[Open Interactive Architecture Explorer](https://mufath.github.io/agent-skills/architecture-diagram.html)** (rendered from this repository itself, verified with `scripts/validate-diagram.mjs`).

[![Apple-clean Light Frost and Dark Slate preview of the interactive repo-diagram explorer](../../assets/previews/interactive-explorer-preview.svg)](https://mufath.github.io/agent-skills/architecture-diagram.html)

---

## Installation

### Antigravity (Global - Available in All Projects)
Copy `skills/repo-diagram/` from `Mufath/agent-skills` into your global Antigravity skills directory:
```text
~/.gemini/config/skills/repo-diagram/
```

Using `npx skills`:
```bash
npx skills add Mufath/agent-skills --skill repo-diagram
```

Or manually on Windows (PowerShell):
```powershell
git clone https://github.com/Mufath/agent-skills.git
Copy-Item -Recurse -Force ".\agent-skills\skills\repo-diagram" "$env:USERPROFILE\.gemini\config\skills\repo-diagram"
```

### Project-Scoped (`.agents/skills/`)
To check this skill into a specific repository for a team:
```text
<project-root>/.agents/skills/repo-diagram/
```

---

## What's Included

| Path | Purpose |
| :--- | :--- |
| `SKILL.md` | 3-phase GitDiagram-style workflow, accuracy rules, and output routing |
| `references/repo-mapping-and-zoom-levels.md` | Repo sampling, Architecture Summary + mapping table, L1/L2/L3 zoom budgeting, and path verification |
| `references/mermaid-syntax-and-styling.md` | Strict Mermaid syntax rules, reserved keywords, accessible `classDef` palettes, and diagram recipes |
| `references/public-showcase-mode.md` | Public/portfolio redaction rules, friendly `techStack` summary format, and `--public` validation |
| `references/json-ir-and-validation.md` | Fail-closed JSON-IR workflow, validator checks, and PR diagram drift gate |
| `scripts/validate-diagram.mjs` | Zero-dependency validator for internal paths and `--public` showcase leakage checks |
| `assets/interactive-diagram-template.html` | Standalone interactive HTML explorer (pan/zoom, search, multi-view tabs, click-to-inspect drawer, theme toggle, optional `techStack` bar, SVG/PNG/PDF export) |
| `assets/diagram-data.example.json` | Example JSON data contract for the interactive explorer |
