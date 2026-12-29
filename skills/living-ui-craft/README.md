# living-ui-craft

A global AI agent skill for crafting **living, cohesive, anti-slop UI/UX** across web apps, landing pages, admin dashboards, interactive widgets, and custom themes.

Distilled from real multi-project iterative UI/UX sessions: escaping both generic AI slop (neon glows, card clones, em-dash hype copy, broken proportions, crude manual SVGs) and sterile monochrome "unslop" templates, while enforcing reference fidelity, zero-seam color flow, modern interactive controls, 60fps scroll performance, and localhost visual QA.

---

## Live Preview (Illustrative)

Compare the same release-tracker UI as generic AI slop vs crafted with `living-ui-craft`: **[Open Interactive Before/After Demo](https://mufath.github.io/agent-skills/demos/living-ui-craft-compare.html)**

[![living-ui-craft 4 living visual directions](../../assets/previews/ui-directions-showcase.svg)](https://mufath.github.io/agent-skills/demos/living-ui-craft-compare.html)

**New tools included:** [`assets/PRODUCT-TEMPLATE.md`](./assets/PRODUCT-TEMPLATE.md), [`references/steering-vocabulary.md`](./references/steering-vocabulary.md), and [`scripts/anti-slop-scan.mjs`](./scripts/anti-slop-scan.mjs) (`node skills/living-ui-craft/scripts/anti-slop-scan.mjs <dir>`).

**Example Prompt -> Output:**
- **Prompt:** `"Redesign this dashboard screen so it drops the neon AI-slop look and keeps warm editorial hierarchy."`
- **What you get:** Cohesive `DESIGN.md` tokens, grounded palette, clean display/body pairing, hairline dividers over nested boxes, modern controls, and mobile + desktop QA notes.

---

## Installation

### Antigravity (Global - Available in All Projects)
Copy `skills/living-ui-craft/` from `Mufath/agent-skills` into your global Antigravity skills directory:
```text
~/.gemini/config/skills/living-ui-craft/
```
Using `npx skills`:
```bash
npx skills add Mufath/agent-skills --skill living-ui-craft
```
Or manually on Windows (PowerShell):
```powershell
git clone https://github.com/Mufath/agent-skills.git
Copy-Item -Recurse -Force ".\agent-skills\skills\living-ui-craft" "$env:USERPROFILE\.gemini\config\skills\living-ui-craft"
```

### Project-Scoped (`.agents/skills/`)
To check this skill into a specific repository for a team:
```text
<project-root>/.agents/skills/living-ui-craft/
```

---

## What's Included

| Path | Purpose |
| :--- | :--- |
| `SKILL.md` | Core 6-phase UI/UX craftsmanship runbook & progressive-disclosure router |
| `references/anti-slop-and-color.md` | Escaping AI slop, sterile unslop, and AI-pastel traps; zero-seam color flow, button hierarchy, typography, and ambient chrome unification |
| `references/layout-proportions-and-controls.md` | Desktop/mobile balance, card variety, proportion & empty-state audits, modern date/time/dropdown controls, and admin ergonomics |
| `references/motion-assets-and-performance.md` | Curated open-source asset sourcing, spatial scene coherence, anti-collision rules, 60fps scroll budget, and smooth organic motion |
| `references/copy-and-qa-protocol.md` | Zero-em-dash UX writing, anti-clutter hygiene, context-aware navigation, localhost dummy preview workflow, and visual QA checklist |
| `references/direction-recipes.md` | 4 concrete living directions (Warm Paper, Apple-Clean Frost, Sunlit Botanical, Dark Obsidian) with exact palettes & typography |
| `assets/DESIGN-TEMPLATE.md` | Reusable `DESIGN.md` starter template to lock visual identity across chat sessions |
| `assets/living-surfaces.css` | Ready-to-copy CSS starter (`.glass-chrome`, `.btn-tactile`, `.living-card`, `.paper-grain`, `.num-mono`, slide keyframes) |
| `assets/useSlidingPill.ts` | React hook for smooth sliding pill indicators & directional panel animations |
| `assets/LottieInteractiveProp.tsx` | Micro-delight hover/tap interactive prop with speech bubble & replay trigger |

---

## Design Philosophy

1. **Neither Slop Nor Sterile:** Keep strict spacing and hierarchy discipline without draining color, warmth, and life out of the interface.
2. **Reference Fidelity First:** Match the actual layout grammar and material feel of user references instead of drifting back to generic SaaS boilerplate.
3. **Every Page Matters:** Admin dashboards, settings modals, dropdowns, date pickers, and mobile viewports deserve the same craft as the hero section.
4. **60fps Before Fancy:** Smooth mobile scrolling and lean memory beat bloated background filters and runaway animations.
5. **Verify Live, Never Blindly:** Inspect desktop and mobile locally (with dev-only dummy states for gated routes) before shipping.
