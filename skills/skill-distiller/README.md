# skill-distiller

A modular meta-skill for extracting **universal, leak-free engineering lessons** from completed projects and turning them into either targeted patches on existing skills or new, well-tested agent skills.

## What It Includes

- [`SKILL.md`](./SKILL.md): Lean 5-step workflow (`Audit -> Filter & Route -> Draft -> Leak Scan -> Integrate`).
- [`references/distillation-rubric.md`](./references/distillation-rubric.md): Decision matrix (`Patch` vs `New Skill` vs `Skip`), generalization rules, and trigger disambiguation checklist.
- [`scripts/check-skill-leaks.mjs`](./scripts/check-skill-leaks.mjs): Zero-dependency static scanner checking `--deny-terms`, local paths, potential secrets, em-dashes (`U+2014`), frontmatter validity, and `SKILL.md` line limits.
- [`scripts/check-skill-leaks.test.mjs`](./scripts/check-skill-leaks.test.mjs): Automated `node --test` suite verifying scanner rules.

## Quick Check

```bash
node skills/skill-distiller/scripts/check-skill-leaks.mjs skills/<skill-name> --deny-terms "myproject,mydomain.com" --strict
```
