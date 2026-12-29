---
name: skill-distiller
description: >-
  Extract universal, leak-free lessons from completed software projects and turn them into patches
  for existing skills or new modular agent skills. Prevents project-name leaks, local absolute
  paths, hardcoded secrets, trigger overlap, duplicate skills, and bloated SKILL.md files. Use
  whenever auditing a finished repo to capture reusable patterns, bugs, security fixes, or
  workflows into an agent-skills library.
---

# Skill Distiller

Turn real engineering scars, bug fixes, and proven architectures from a completed project into **universal, verified, leak-free agent skills** without polluting the library with one-off project trivia or duplicate skills.

*Pairs with `engineering-discipline` (lean scope), `repo-diagram` (keeping architecture maps readable), and `github-craft` (repo hygiene and green CI).*

## Non-Negotiable Principles

1. **Generalize, never copy-paste project lore.** Strip product names, client brands, custom domains, personal usernames, database IDs, and local paths before writing a single line of skill content.
2. **Patch existing skills before creating new ones.** Add 1-3 focused rules or a new `references/` guide to an existing foundation skill whenever the domain already exists. Create a new skill **only** when the domain has distinct invariants, clear non-overlapping triggers, and reusable helpers/templates with tests.
3. **Evidence over platitudes.** Every extracted rule must trace back to a real failure mode, invariant, security fix, or measured trade-off observed in the project. Skip generic advice an agent already knows.
4. **Ship deterministic checks where possible.** Pair domain skills with zero-dependency `.mjs` helpers/validators and `node --test` suites instead of relying solely on markdown prose.
5. **Verify leaks and library health before finishing.** Run `check-skill-leaks.mjs` with `--deny-terms` listing the source project's name, domain, and identifiers, plus the target repo's integrity checks and CI.
6. **Stay strictly within authorized sources.** Extract only from repositories or artifacts you own or have permission to inspect; report **evidence vs inferred lessons vs uninspected boundaries** explicitly rather than claiming coverage of unread files.

---

## 5-Step Workflow

### Step 1: Audit the Source Project
Inspect git history, security/audit notes, bug-fix commits, tests, schemas, and oversized files to list concrete candidates:
- Bugs or regressions that cost real debugging time.
- Guardrails added after audits (auth, caching, race conditions, input validation, path traversal).
- Pure math, state machines, or invariants worth turning into reusable helpers.

### Step 2: Filter & Route Each Candidate
Read [references/distillation-rubric.md](./references/distillation-rubric.md) and classify every finding:
- **Patch existing skill** (most common, lowest bloat).
- **Create new skill** (distinct domain + invariants + helper/test + clear disambiguation).
- **Skip** (one-off business rule, framework tutorial, or vague platitude).

### Step 3: Draft Lean, Universal Skill Assets
- Keep `SKILL.md` concise (`<= 200` lines; target `50-90` lines) with YAML frontmatter (`name` matching folder, sharp `description` noting what *not* to confuse it with).
- Move deep checklists into `references/` and copyable code/validators into `scripts/` with `node --test` coverage.
- Include explicit cross-links where adjacent skills touch similar concepts.

### Step 4: Run Leak Scan & Disambiguation Checks
```bash
node scripts/check-skill-leaks.mjs <skill-dir> --deny-terms "projectname,clientbrand,example.com" --strict
```
Check zero em-dashes (`U+2014`), zero local absolute paths, zero secrets, and zero accidental project identifiers.

### Step 5: Integrate With the Skills Repository
- Add a golden prompt eval entry (`shouldTrigger`, `shouldNotTrigger`, `passCriteria`) to `evals/golden-prompts.json` if present.
- Update catalog tables, README counts, SVG previews, and keep any `Overview (L1)` architecture diagram grouped by domain so it stays within readability budgets (`<= 22` nodes).
- Run repo integrity checks, unit tests, and confirm CI passes before publishing.

---

## Bundled Files

- [references/distillation-rubric.md](./references/distillation-rubric.md) - Patch vs New Skill vs Skip decision matrix, universalization checklist, trigger disambiguation rules, and skill quality bar.
- [scripts/check-skill-leaks.mjs](./scripts/check-skill-leaks.mjs) - Zero-dependency static scanner catching project-term leaks (`--deny-terms`), absolute local paths, secret patterns, em-dashes, frontmatter mismatches, and oversized `SKILL.md` files.
- [scripts/check-skill-leaks.test.mjs](./scripts/check-skill-leaks.test.mjs) - Automated `node --test` suite covering clean skills and leak/hygiene failures.
