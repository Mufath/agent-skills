# agent-skills

<p>
  <strong>English</strong> · <a href="./README.id.md">Bahasa Indonesia</a>
</p>

<p>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/Compatible-Antigravity%20%7C%20Claude%20Code%20%7C%20Codex-0F172A" alt="Agent Compatibility" />
  <img src="https://img.shields.io/badge/Pattern-Progressive%20Disclosure-10B981" alt="Progressive Disclosure" />
</p>

A curated collection of modular, production-tested AI agent skills for **Google Antigravity** (and compatible Agent Skills workflows such as **Claude Code** and **Codex**).

Each skill lives in its own isolated subfolder under `skills/<skill-name>/` and follows **progressive disclosure**: only its short `name` and `description` are exposed until a task explicitly needs it, so installing multiple skills does not waste context tokens on unrelated work.

---

## Skills Catalog

| Skill | Focus | Summary |
| :--- | :--- | :--- |
| [`living-ui-craft`](./skills/living-ui-craft/SKILL.md) | UI/UX Design, Motion & Anti-Slop | End-to-end UI/UX workflow for web apps, landing pages, admin dashboards, widgets, and custom themes. Prevents both generic AI slop and sterile monochrome "unslop" templates, enforcing reference fidelity, zero-seam color flow, modern interactive controls, 60fps scroll performance, and localhost visual QA. |
| [`launch-video-studio`](./skills/launch-video-studio/SKILL.md) | Launch Videos & Social Media Kits | End-to-end production workflow for 40–60s product and brand launch videos (plus cohesive `4:5` carousels, `9:16` Reel covers, and seamless Story loops) using Remotion and Python DSP audio synthesis grounded in real product UI. |
| [`motion-craft`](./skills/motion-craft/SKILL.md) | Multi-Archetype Motion Graphics | Engine-agnostic direction and kinetic craft system across 8 curated archetypes (UI morphs, brand-flip ads, restrained editorial, 60fps lyric/AMV/pop edits, 3D OS camera worlds, stage LED bumpers including `2:1` palindrome curtains, procedural design-system films, and real-footage hybrid edits) plus bonus paper-collage B-roll. Works with HyperFrames, Remotion, Motion Canvas, Revideo, Manim, GSAP/Playwright, Blender `bpy`, FFmpeg+Python, and AE ExtendScript. |
| [`repo-diagram`](./skills/repo-diagram/SKILL.md) | Interactive Codebase Diagrams | GitDiagram-style clickable architecture diagrams from any codebase or system spec: verified node-to-path mapping, L1/L2/L3 zoom budgeting, strict Mermaid syntax safety, accessible `classDef` palettes, and a standalone pan/zoom HTML explorer with search, inspector drawer, dark mode, and SVG export. |
| [`apsi-srs-craft`](./skills/apsi-srs-craft/SKILL.md) | Formal APSI & SRS/BRD Reports | Publication-ready Information Systems Analysis & Design (APSI) and SRS/BRD documentation using Quarto Book (`.qmd` to `.docx`/`.pdf`), locked SSOT Registry traceability, `[AS-BUILT]` vs `[PLANNED PATCH]` audits, RTM matrices, and strict monochrome OMG UML 2.5 / BPMN 2.0 Draw.io diagrams. |
| [`github-craft`](./skills/github-craft/SKILL.md) | GitHub Hygiene, Docs & CI | End-to-end GitHub professionalism workflow: repo metadata, zero-em-dash bilingual READMEs, `.gitignore`/secret hygiene, Conventional Commits, hardened green-only CI/CD workflows, and automated PowerShell repo/profile audits. |
| [`backend-architecture`](./skills/backend-architecture/SKILL.md) | Backend Design & Architecture | Comprehensive, framework-agnostic backend architecture system across 7 references and 3 templates: risk-scoped tiers (MVP to modular monolith to async workers), stack/DB selection, state machines, API contracts, webhooks, OWASP API security, queues/outbox, observability, and anti-pattern checklists. |
| [`cloudflare-edge-fullstack`](./skills/cloudflare-edge-fullstack/SKILL.md) | Edge Backend, Security & D1 | Risk-scoped (Tier 1 MVP to Tier 3 high-trust) architecture for single-origin Cloudflare Workers, Hono, D1 (Drizzle ORM), and static frontends: opt-in blind-identity auth, hashed sessions, Edge Cache safety, SQLite constraints, defensive webhooks/uploads/Web Push, and shared `node:sqlite` D1 testing. |
| [`interactive-story-web`](./skills/interactive-story-web/SKILL.md) | Interactive Web Stories & Recaps | Mobile-first, fullscreen interactive web recaps ("Wrapped" style): chapter pacing, anti-skip reveals, deterministic `Mulberry32` minigames, gesture-gated audio with SFX auto-ducking, GPU-compositor backdrops, offline avatars, and privacy-safe Canvas share cards. |

---

## Repository Structure

```text
agent-skills/
├── README.md
├── README.id.md
├── LICENSE
└── skills/
    ├── apsi-srs-craft/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   └── assets/
    ├── backend-architecture/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   └── assets/
    ├── cloudflare-edge-fullstack/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   └── assets/
    ├── github-craft/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   ├── assets/
    │   └── scripts/
    ├── interactive-story-web/
    │   ├── SKILL.md
    │   ├── README.md
    │   └── references/
    ├── launch-video-studio/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   ├── assets/
    │   └── scripts/
    ├── living-ui-craft/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   └── assets/
    ├── motion-craft/
    │   ├── SKILL.md
    │   ├── README.md
    │   ├── references/
    │   ├── assets/
    │   └── scripts/
    └── repo-diagram/
        ├── SKILL.md
        ├── README.md
        ├── references/
        └── assets/
```

---

## Installation

You can install **a single skill** or **all skills** into your global Antigravity skills folder (`~/.gemini/config/skills/`) or into a specific project (`.agents/skills/`).

### Option 1: Install via `npx skills` (Single Skill or All)

Install only one skill:
```bash
npx skills add Mufath/agent-skills --skill living-ui-craft
```

Install all skills in this repository:
```bash
npx skills add Mufath/agent-skills
```

### Option 2: Manual Install for Antigravity (Windows PowerShell)

Clone the repository once, then copy either a single skill or all skills into `~/.gemini/config/skills/`:

```powershell
git clone https://github.com/Mufath/agent-skills.git

# Install a single skill (example: living-ui-craft)
Copy-Item -Recurse -Force ".\agent-skills\skills\living-ui-craft" "$env:USERPROFILE\.gemini\config\skills\living-ui-craft"

# Or install all skills
Copy-Item -Recurse -Force ".\agent-skills\skills\*" "$env:USERPROFILE\.gemini\config\skills\"
```

### Option 3: Manual Install (macOS / Linux)

```bash
git clone https://github.com/Mufath/agent-skills.git

# Install a single skill (example: living-ui-craft)
cp -R ./agent-skills/skills/living-ui-craft ~/.gemini/config/skills/

# Or install all skills
cp -R ./agent-skills/skills/* ~/.gemini/config/skills/
```

### Option 4: Project-Scoped (`.agents/skills/`)

To version-control a skill inside a team repository, copy the desired folder from `skills/<skill-name>/` into `<project-root>/.agents/skills/<skill-name>/`.

---

## Token Efficiency (Progressive Disclosure)

Installing the entire collection will **not** slow down or bloat unrelated sessions:
1. Only the `name` and `description` from each `SKILL.md` frontmatter are indexed at session start.
2. Full instructions (`SKILL.md`) are loaded only when the current task matches that specific skill.
3. Deep checklists and templates inside `references/` and `assets/` are read on demand only during the relevant workflow phase.

---

## License

Licensed under the [MIT License](./LICENSE).
