# Skill Distillation Rubric

Use this rubric before writing any skill content so every addition raises signal instead of inflating context windows or leaking source-project details.

## 1. Decision Matrix: Patch vs New Skill vs Skip

| Situation | Action | Why |
| :--- | :--- | :--- |
| 1-3 new guardrails, bug patterns, or checklists inside an existing domain | **Patch existing skill** | Zero extra frontmatter token cost and zero trigger collision |
| A reusable technical sub-topic fits cleanly under an existing skill (e.g., Durable Objects inside Cloudflare Edge) | **Add `references/` file** | Progressive disclosure keeps `SKILL.md` lean |
| Distinct problem domain with unique invariants, failure modes, and reusable pure helpers/tests | **Create new skill** | Agents get sharp trigger accuracy and runnable verification |
| Specific business policy, brand slogan, one-off migration script, or client name | **Skip** | Belongs in the project's own repo/docs, not a universal skill |
| Generic advice ("write clean code", "handle errors") with no concrete failure mechanism | **Skip** | Adds noise without changing agent behavior |

## 2. Universalization Checklist

Before copying any pattern from a source project:

- [ ] Replace product/client/repo names, domains, handles, and internal table/route names with generic domain concepts (`tenantId`, `order`, `entity`, `venue`).
- [ ] Strip machine-specific absolute paths (Windows user dirs, macOS/Linux home dirs, `file:` URIs), account IDs, and env values.
- [ ] Frame stack-specific mechanics either inside a stack-scoped skill (e.g., `cloudflare-edge-fullstack`) or abstractly across runtimes.
- [ ] Keep **why** a rule exists alongside **what** to do (describe the real bug or risk it prevents).
- [ ] Verify the rule is not already covered verbatim by another skill in the repository.

## 3. Trigger Disambiguation Rules

Two skills with fuzzy descriptions compete and confuse agents. For every new skill:

1. State the exact task shapes that **should** trigger it in the YAML `description`.
2. Add a crisp boundary sentence in `SKILL.md` naming adjacent skills and when to switch (e.g., outdoor maps vs indoor 360 tours; chaptered stories vs real-time simulation games).
3. Author one `shouldTrigger` and one adjacent `shouldNotTrigger` prompt in `evals/golden-prompts.json` to lock the boundary.

## 4. Evidence & Limitations Report

Before promoting rules into the library, summarize each extraction honestly in three buckets:

- **Verified evidence:** Specific files, commits, tests, or bugs actually inspected in the source project.
- **Inferred generalization:** The universal rule abstracted from that evidence (and why it applies beyond one repo).
- **Uninspected boundaries:** Subsystems, runtime behaviors, or external services you did *not* read or test (never pretend they are covered).

## 5. Quality Bar Before Merging

- `SKILL.md` is concise (`<= 200` lines, ideally `50-90` lines) and zero em-dashes (`U+2014`).
- `scripts/` helpers (when included) are zero-dependency where feasible, with real `node --test` edge-case tests.
- `check-skill-leaks.mjs --deny-terms ... --strict` passes with `0` errors and `0` warnings.
- Root catalogs, counts, previews, and CI checks stay accurate and green.
