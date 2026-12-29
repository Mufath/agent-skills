# Complexity Ladder (YAGNI & Reuse First)

Core rule: **the best code is the code you never had to write or maintain.** Climb from rung 1 to rung 6 and stop at the **lowest rung** that fully satisfies the real requirement.

## The 6-Rung Ladder

| Rung | Question to Ask | Action |
| :--- | :--- | :--- |
| **1. Does this need to exist?** | Is this requirement real today, or speculative future-proofing? | Skip speculative toggles, unused plugin systems, and "maybe later" abstractions. |
| **2. Can existing config/data solve it?** | Does a feature flag, schema rule, CSS property, or existing route config already handle it? | Edit configuration or data instead of adding branching logic. |
| **3. Does the codebase already have it?** | Is there an existing helper, hook, middleware, query, or test harness? | Reuse and extend existing repo utilities (never duplicate near-identical helpers). |
| **4. Does the platform or stdlib have it?** | Can HTML/CSS, SQL constraints, Web Crypto, `node:sqlite`, `Intl`, or native APIs solve it? | Prefer built-ins (`<dialog>`, `URLSearchParams`, `UNIQUE`, `AbortController`) over custom code. |
| **5. Write the minimal local code.** | Can a single clean function or inline block solve it with clear readability? | Avoid premature wrappers, factories, or single-caller indirection files. |
| **6. Add a dependency (last resort).** | Is the problem genuinely hard/standardized (auth crypto, parsing, layout engines, PDF)? | Pick one maintained, well-scoped package and justify bundle/security cost. |

## Never Put These on the Chopping Block

"Simple" does **not** mean unsafe or fragile. Never simplify away:

- **Trust-boundary validation:** Schema validation (`zod`, typed parsers) on HTTP, webhook, CLI, and form inputs.
- **Auth & authorization:** Ownership checks, session integrity, CSRF protection, signature verification, and replay guards.
- **Data-loss safeguards:** Transactions, idempotency keys, foreign keys, `UNIQUE` constraints, and safe migration rollbacks.
- **Clear error handling:** Explicit failure states and non-leaking user error messages (no silent empty `catch {}` blocks).
- **Accessibility essentials:** Keyboard focus states, labels, contrast, and semantic HTML controls.

## Quick Dependency Gate

Before installing any package, confirm:
1. It saves meaningful complexity or hard security risk (not a 10-line helper).
2. It runs cleanly on the target runtime (especially edge runtimes like Cloudflare Workers).
3. It is actively maintained with reasonable size and license compatibility.
