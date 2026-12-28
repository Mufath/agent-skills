# ADR-[001]: [Short Decision Title]

- **Date:** YYYY-MM-DD
- **Status:** Proposed | Accepted | Superseded by ADR-XXX
- **Owners:** [Name / Team]

## Context
What problem, constraint, or scaling pressure forces a decision now? Stick to concrete facts (traffic numbers, team skills, budget, security requirements, runtime limits).

## Decision
State the exact architectural choice in 1-3 clear sentences.

## Options Considered

| Option | Pros | Cons |
| :--- | :--- | :--- |
| **Option A (Chosen):** [...] | [...] | [...] |
| **Option B:** [...] | [...] | [...] |
| **Option C (Do nothing / simpler):** [...] | [...] | [...] |

## Consequences
- **Positive:** What becomes simpler, faster, safer, or cheaper?
- **Negative / Trade-offs:** What extra complexity, lock-in, or limitation are we accepting?
- **Operational Impact:** Migrations, monitoring, secrets, backup, or cost changes required.

## Trigger to Revisit
Define the measurable threshold that justifies revisiting this decision (e.g., "Revisit SQLite/D1 if sustained write contention causes > 1% lock errors or p95 write latency > 250ms").
