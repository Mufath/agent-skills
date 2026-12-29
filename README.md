# agent-skills

<p align="center">
  <img src="./assets/previews/hero-banner.svg" alt="Mufath agent-skills hero showcase" width="100%" />
</p>

<p>
  <strong>English</strong> · <a href="./README.id.md">Bahasa Indonesia</a>
</p>

<p>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/Compatible-Antigravity%20%7C%20Claude%20Code%20%7C%20Codex-0F172A" alt="Agent Compatibility" />
  <img src="https://img.shields.io/badge/Pattern-Progressive%20Disclosure-10B981" alt="Progressive Disclosure" />
  <a href="https://mufath.github.io/agent-skills/architecture-diagram.html"><img src="https://img.shields.io/badge/Live%20Demo-Interactive%20Diagram-2563EB" alt="Live Demo: Interactive Diagram" /></a>
</p>

A curated collection of modular, production-tested AI agent skills for **Google Antigravity** (and compatible Agent Skills workflows such as **Claude Code** and **Codex**).

Each skill lives in its own isolated subfolder under `skills/<skill-name>/` and follows **progressive disclosure**: only its short `name` and `description` are exposed until a task explicitly needs it, so installing multiple skills does not waste context tokens on unrelated work.

<p align="center">
  <img src="./assets/previews/skills-ecosystem-preview.svg" alt="9 skills across 4 domains with progressive disclosure" width="100%" />
</p>

<p align="center">
  <img src="./assets/previews/ui-directions-showcase.svg" alt="4 living visual directions from living-ui-craft" width="100%" />
</p>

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

## Sample Outputs & Previews

Want to judge what these skills produce before installing? Below are real executions and clearly labeled **illustrative samples** (not claims about older repositories):

| Skill | Preview Type | Direct Links |
| :--- | :--- | :--- |
| `repo-diagram` | Live interactive explorer + 4 screenshots | [Live Demo](https://mufath.github.io/agent-skills/architecture-diagram.html) · [Previews](./skills/repo-diagram/README.md#live-preview) |
| `github-craft` | Real `audit-github-repo.ps1` run on this repo | [Raw log](./skills/github-craft/examples/sample-audit-output.txt) · [Preview PNG](./docs/previews/github-craft-audit.png) |
| `backend-architecture` | Illustrative Order Service sample pack | [Blueprint](./skills/backend-architecture/examples/sample-architecture-blueprint.md) · [ADR-001](./skills/backend-architecture/examples/sample-adr-001-outbox.md) · [API Contract](./skills/backend-architecture/examples/sample-api-contract.md) |
| `cloudflare-edge-fullstack` | Runnable `node:sqlite` D1 constraint test | [Migration](./skills/cloudflare-edge-fullstack/examples/migrations/0001_init.sql) · [Test](./skills/cloudflare-edge-fullstack/examples/sample-d1.test.mjs) · [Preview PNG](./docs/previews/cloudflare-edge-d1-test.png) |
| `apsi-srs-craft` | Monochrome BPMN 2.0 + SSOT/RTM sample | [SSOT & RTM](./skills/apsi-srs-craft/examples/sample-ssot-and-rtm.md) · [BPMN SVG](./skills/apsi-srs-craft/examples/sample-bpmn-monochrome.svg) · [Preview PNG](./docs/previews/apsi-srs-bpmn-monochrome.png) |
| `living-ui-craft` | Interactive Before vs After demo | [Live Demo](https://mufath.github.io/agent-skills/demos/living-ui-craft-compare.html) · [Preview PNG](./docs/previews/living-ui-craft-before-after.png) |
| `interactive-story-web` | Playable 4-chapter story + Canvas PNG | [Live Demo](https://mufath.github.io/agent-skills/demos/interactive-story-demo.html) · [Preview PNG](./docs/previews/interactive-story-web-preview.png) |
| `motion-craft` | Live easing curves + CC0 SFX rack | [Live Demo](https://mufath.github.io/agent-skills/demos/motion-craft-explorer.html) · [Preview PNG](./docs/previews/motion-craft-easing-preview.png) |
| `launch-video-studio` | Interactive 45s launch storyboard | [Live Demo](https://mufath.github.io/agent-skills/demos/launch-video-storyboard.html) · [Preview PNG](./docs/previews/launch-video-studio-storyboard.png) |

| `github-craft` (Real Audit) | `backend-architecture` (Sample Pack) |
| :---: | :---: |
| [![github-craft audit preview](./docs/previews/github-craft-audit.png)](./skills/github-craft/README.md) | [![backend-architecture sample preview](./docs/previews/backend-architecture-sample.png)](./skills/backend-architecture/README.md) |
| **`cloudflare-edge-fullstack` (`node:sqlite` Tests)** | **`apsi-srs-craft` (Monochrome BPMN 2.0)** |
| [![cloudflare-edge-fullstack D1 test preview](./docs/previews/cloudflare-edge-d1-test.png)](./skills/cloudflare-edge-fullstack/README.md) | [![apsi-srs-craft monochrome BPMN preview](./docs/previews/apsi-srs-bpmn-monochrome.png)](./skills/apsi-srs-craft/README.md) |
| **`living-ui-craft` (Before vs After Demo)** | **`interactive-story-web` (Story & Share Card)** |
| [![living-ui-craft before vs after preview](./docs/previews/living-ui-craft-before-after.png)](https://mufath.github.io/agent-skills/demos/living-ui-craft-compare.html) | [![interactive-story-web demo preview](./docs/previews/interactive-story-web-preview.png)](https://mufath.github.io/agent-skills/demos/interactive-story-demo.html) |
| **`motion-craft` (Easing & SFX Explorer)** | **`launch-video-studio` (45s Storyboard)** |
| [![motion-craft easing explorer preview](./docs/previews/motion-craft-easing-preview.png)](https://mufath.github.io/agent-skills/demos/motion-craft-explorer.html) | [![launch-video-studio storyboard preview](./docs/previews/launch-video-studio-storyboard.png)](https://mufath.github.io/agent-skills/demos/launch-video-storyboard.html) |

All **9/9 skills** now ship with verifiable previews, runnable samples, or live browser demos hosted on GitHub Pages.

---

## Repository Structure

```text
agent-skills/
├── README.md
├── README.id.md
├── LICENSE
├── assets/
│   └── previews/              # Vector hero, ecosystem & UI direction previews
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

## Architecture

`agent-skills` is organized as a modular **progressive disclosure** registry: at session start an AI agent indexes only the short `name` and `description` from each `SKILL.md` frontmatter, loading the full workflow, domain `references/`, reusable `assets/`, and optional `scripts/` only when a task matches that skill.

Try the live [Interactive Architecture Explorer](https://mufath.github.io/agent-skills/architecture-diagram.html) directly in your browser (or open [`./docs/architecture-diagram.html`](./docs/architecture-diagram.html) locally) for pan/zoom, live node search, **L1/L2/L3** views (Overview, Progressive Disclosure sequence, Skill Anatomy), Light/Dark mode, and **SVG/PNG/PDF** export.

### Interactive Output Previews (`repo-diagram`)

| Light Paper (`Overview L1`) | Dark Slate (`Overview L1`) |
| :---: | :---: |
| [![Light Paper overview preview](./docs/previews/repo-diagram-light.png)](https://mufath.github.io/agent-skills/architecture-diagram.html) | [![Dark Slate overview preview](./docs/previews/repo-diagram-dark.png)](https://mufath.github.io/agent-skills/architecture-diagram.html) |
| **Click-to-Inspect Drawer (`repo-diagram`)** | **Sequence Flow (`Progressive Disclosure L2`)** |
| [![Inspector drawer preview](./docs/previews/repo-diagram-drawer.png)](https://mufath.github.io/agent-skills/architecture-diagram.html) | [![L2 sequence preview](./docs/previews/repo-diagram-sequence.png)](https://mufath.github.io/agent-skills/architecture-diagram.html) |

```mermaid
flowchart TB
  actor_dev(("Developer"))
  actor_agent(("AI Agent"))

  subgraph layer_entry ["Entry & Discovery"]
    npx_cli["Installer & Docs (README.md)"]
    skill_index["SKILL.md Index (skills/)"]
  end

  subgraph layer_ui ["UI, Video & Story Skills"]
    sk_ui["living-ui-craft (SKILL.md)"]
    sk_video["launch-video-studio (SKILL.md)"]
    sk_motion["motion-craft (SKILL.md)"]
    sk_story["interactive-story-web (SKILL.md)"]
  end

  subgraph layer_arch ["Architecture & Formal Docs"]
    sk_backend["backend-architecture (SKILL.md)"]
    sk_edge["cloudflare-edge-fullstack (SKILL.md)"]
    sk_apsi["apsi-srs-craft (SKILL.md)"]
  end

  subgraph layer_devtools ["Diagrams & GitHub Skills"]
    sk_diagram["repo-diagram (SKILL.md)"]
    sk_github["github-craft (SKILL.md)"]
  end

  subgraph layer_resources ["On-Demand Skill Layers"]
    res_refs["References (references/)"]
    res_assets["Templates & Assets (assets/)"]
    res_scripts["Helper Scripts (scripts/)"]
  end

  ext_runtimes["Global / Project Skills Dir"]
  ext_outputs["Agent Artifacts & PRs"]

  actor_dev -->|"Installs skills"| npx_cli
  actor_agent -->|"Scans frontmatter"| skill_index
  npx_cli -->|"Copies folders"| ext_runtimes
  ext_runtimes -.->|"Exposes metadata"| skill_index

  skill_index --> sk_ui
  skill_index --> sk_video
  skill_index --> sk_motion
  skill_index --> sk_story
  skill_index --> sk_backend
  skill_index --> sk_edge
  skill_index --> sk_apsi
  skill_index --> sk_diagram
  skill_index --> sk_github

  sk_ui -.->|"On-demand"| res_refs
  sk_ui -.->|"On-demand"| res_assets
  sk_video -.->|"On-demand"| res_refs
  sk_video -.->|"On-demand"| res_assets
  sk_video -->|"Runs DSP/Lottie"| res_scripts
  sk_motion -.->|"On-demand"| res_refs
  sk_motion -.->|"On-demand"| res_assets
  sk_motion -->|"Runs analyzer"| res_scripts
  sk_story -.->|"On-demand"| res_refs
  sk_backend -.->|"On-demand"| res_refs
  sk_backend -.->|"On-demand"| res_assets
  sk_edge -.->|"On-demand"| res_refs
  sk_edge -.->|"On-demand"| res_assets
  sk_apsi -.->|"On-demand"| res_refs
  sk_apsi -.->|"On-demand"| res_assets
  sk_diagram -.->|"On-demand"| res_refs
  sk_diagram -.->|"On-demand"| res_assets
  sk_github -.->|"On-demand"| res_refs
  sk_github -.->|"On-demand"| res_assets
  sk_github -->|"Runs audit PS1"| res_scripts

  res_refs -->|"Guides task"| ext_outputs
  res_assets -->|"Templates output"| ext_outputs
  res_scripts -->|"Automates checks"| ext_outputs

  class actor_dev,actor_agent client
  class npx_cli,skill_index,res_scripts infra
  class sk_ui,sk_video,sk_motion,sk_story,sk_backend,sk_edge,sk_apsi,sk_diagram,sk_github backend
  class res_refs,res_assets data
  class ext_runtimes,ext_outputs external

  classDef client fill:#E0F2FE,stroke:#0284C7,stroke-width:1.5px,color:#0C4A6E
  classDef backend fill:#E0E7FF,stroke:#4F46E5,stroke-width:1.5px,color:#1E1B4B
  classDef data fill:#DCFCE7,stroke:#16A34A,stroke-width:1.5px,color:#14532D
  classDef external fill:#FEF3C7,stroke:#D97706,stroke-width:1.5px,color:#78350F
  classDef security fill:#FFE4E6,stroke:#E11D48,stroke-width:1.5px,color:#881337
  classDef infra fill:#F1F5F9,stroke:#475569,stroke-width:1.5px,color:#0F172A

  click npx_cli "https://github.com/Mufath/agent-skills/blob/main/README.md" "Open installer docs"
  click skill_index "https://github.com/Mufath/agent-skills/tree/main/skills" "Open skills directory"
  click sk_ui "https://github.com/Mufath/agent-skills/blob/main/skills/living-ui-craft/SKILL.md" "Open living-ui-craft"
  click sk_video "https://github.com/Mufath/agent-skills/blob/main/skills/launch-video-studio/SKILL.md" "Open launch-video-studio"
  click sk_motion "https://github.com/Mufath/agent-skills/blob/main/skills/motion-craft/SKILL.md" "Open motion-craft"
  click sk_story "https://github.com/Mufath/agent-skills/blob/main/skills/interactive-story-web/SKILL.md" "Open interactive-story-web"
  click sk_backend "https://github.com/Mufath/agent-skills/blob/main/skills/backend-architecture/SKILL.md" "Open backend-architecture"
  click sk_edge "https://github.com/Mufath/agent-skills/blob/main/skills/cloudflare-edge-fullstack/SKILL.md" "Open cloudflare-edge-fullstack"
  click sk_apsi "https://github.com/Mufath/agent-skills/blob/main/skills/apsi-srs-craft/SKILL.md" "Open apsi-srs-craft"
  click sk_diagram "https://github.com/Mufath/agent-skills/blob/main/skills/repo-diagram/SKILL.md" "Open repo-diagram"
  click sk_github "https://github.com/Mufath/agent-skills/blob/main/skills/github-craft/SKILL.md" "Open github-craft"
  click res_refs "https://github.com/Mufath/agent-skills/tree/main/skills/repo-diagram/references" "Browse references example"
  click res_assets "https://github.com/Mufath/agent-skills/tree/main/skills/repo-diagram/assets" "Browse assets example"
  click res_scripts "https://github.com/Mufath/agent-skills/tree/main/skills/github-craft/scripts" "Browse scripts example"
  click ext_runtimes "https://github.com/Mufath/agent-skills/blob/main/README.md" "View installation targets"
  click ext_outputs "https://github.com/Mufath/agent-skills/blob/main/skills/repo-diagram/assets/interactive-diagram-template.html" "View example deliverable"
```

| Component | Layer | Repository Path(s) | Role |
| :--- | :--- | :--- | :--- |
| Installer & Docs | Infra | [`README.md`](https://github.com/Mufath/agent-skills/blob/main/README.md), [`README.id.md`](https://github.com/Mufath/agent-skills/blob/main/README.id.md), [`LICENSE`](https://github.com/Mufath/agent-skills/blob/main/LICENSE) | Bilingual setup instructions (`npx skills` and manual copy) |
| SKILL.md Index | Infra | [`skills/`](https://github.com/Mufath/agent-skills/tree/main/skills) | Root container for all 9 isolated skill directories |
| UI, Video & Story Skills | Backend | [`living-ui-craft`](https://github.com/Mufath/agent-skills/blob/main/skills/living-ui-craft/SKILL.md), [`launch-video-studio`](https://github.com/Mufath/agent-skills/blob/main/skills/launch-video-studio/SKILL.md), [`motion-craft`](https://github.com/Mufath/agent-skills/blob/main/skills/motion-craft/SKILL.md), [`interactive-story-web`](https://github.com/Mufath/agent-skills/blob/main/skills/interactive-story-web/SKILL.md) | Interface craft, launch videos, motion graphics, and interactive web recaps |
| Architecture & Formal Docs | Backend | [`backend-architecture`](https://github.com/Mufath/agent-skills/blob/main/skills/backend-architecture/SKILL.md), [`cloudflare-edge-fullstack`](https://github.com/Mufath/agent-skills/blob/main/skills/cloudflare-edge-fullstack/SKILL.md), [`apsi-srs-craft`](https://github.com/Mufath/agent-skills/blob/main/skills/apsi-srs-craft/SKILL.md) | Backend blueprints, Cloudflare Workers/D1 security, and formal APSI/SRS docs |
| Diagrams & GitHub Skills | Backend | [`repo-diagram`](https://github.com/Mufath/agent-skills/blob/main/skills/repo-diagram/SKILL.md), [`github-craft`](https://github.com/Mufath/agent-skills/blob/main/skills/github-craft/SKILL.md) | Verified architecture diagrams, repo hygiene, docs, and CI workflows |
| References Layer | Data | [`repo-diagram/references/`](https://github.com/Mufath/agent-skills/tree/main/skills/repo-diagram/references), [`backend-architecture/references/`](https://github.com/Mufath/agent-skills/tree/main/skills/backend-architecture/references), [`motion-craft/references/`](https://github.com/Mufath/agent-skills/tree/main/skills/motion-craft/references) | On-demand domain checklists and rules present across all 9 skills |
| Templates & Assets Layer | Data | [`repo-diagram/assets/`](https://github.com/Mufath/agent-skills/tree/main/skills/repo-diagram/assets), [`launch-video-studio/assets/`](https://github.com/Mufath/agent-skills/tree/main/skills/launch-video-studio/assets), [`github-craft/assets/`](https://github.com/Mufath/agent-skills/tree/main/skills/github-craft/assets) | Reusable starters, tokens, and HTML/Markdown templates (8 of 9 skills) |
| Helper Scripts Layer | Infra | [`github-craft/scripts/`](https://github.com/Mufath/agent-skills/tree/main/skills/github-craft/scripts), [`launch-video-studio/scripts/`](https://github.com/Mufath/agent-skills/tree/main/skills/launch-video-studio/scripts), [`motion-craft/scripts/`](https://github.com/Mufath/agent-skills/tree/main/skills/motion-craft/scripts) | Optional PowerShell and Python automation helpers (3 of 9 skills) |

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
