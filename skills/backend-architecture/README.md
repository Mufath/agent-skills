# backend-architecture

A comprehensive, **framework-agnostic** AI agent skill for designing, structuring, evolving, and auditing backend systems across any stack (Node.js/Express/Fastify/NestJS/Hono, Next.js API, Laravel, Django/FastAPI, Go).

Built with **progressive disclosure**: `SKILL.md` acts as a crisp tier-based router, while 7 deep reference guides and 3 fillable templates stay unloaded until the specific architectural topic is needed.

---

## Sample Output (Illustrative)

Order Service sample pack filled from the 3 templates in `assets/` ([Blueprint](./examples/sample-architecture-blueprint.md) · [ADR-001](./examples/sample-adr-001-outbox.md) · [API Contract](./examples/sample-api-contract.md)):

![backend-architecture sample pack preview](../../docs/previews/backend-architecture-sample.png)

**Example Prompt -> Output:**
- **Prompt:** `"Design a Tier 2 Order Service backend with atomic stock reservation, payment webhooks, and zero overselling."`
- **What you get:** Tier-scoped Architecture Blueprint, ADR with options and revisit triggers, API Contract with AuthZ/ownership matrix and machine-readable error envelope, plus review checklists.

---

## Installation

### Antigravity (Global - Available in All Projects)
Copy `skills/backend-architecture/` from `Mufath/agent-skills` into your global Antigravity skills directory:
```text
~/.gemini/config/skills/backend-architecture/
```

Using `npx skills`:
```bash
npx skills add Mufath/agent-skills --skill backend-architecture
```

Or manually on Windows (PowerShell):
```powershell
git clone https://github.com/Mufath/agent-skills.git
Copy-Item -Recurse -Force ".\agent-skills\skills\backend-architecture" "$env:USERPROFILE\.gemini\config\skills\backend-architecture"
```

### Project-Scoped (`.agents/skills/`)
To check this skill into a specific repository for a team:
```text
<project-root>/.agents/skills/backend-architecture/
```

---

## What's Included

| Path | Purpose |
| :--- | :--- |
| `SKILL.md` | Tier matrix (MVP -> Modular Monolith -> Distributed), core principles, and router |
| `references/architecture-styles-and-scaling.md` | Comparing monolith/layered/hexagonal/event-driven/microservices + migration strategies |
| `references/stack-database-and-storage.md` | Runtime, DB, storage, indexing, caching, and zero-downtime migration guide |
| `references/domain-modeling-and-state.md` | Bounded contexts, state machines, locking, idempotency, deletion policies, and audit trails |
| `references/api-contract-and-integration.md` | API styles, REST conventions, error envelopes, pagination, webhooks, and outbound resilience |
| `references/auth-security-and-privacy.md` | AuthN/AuthZ, OWASP API Top 10 controls (risk-scoped), secrets, and data minimization |
| `references/async-jobs-testing-and-ops.md` | Queues/outbox/cron, backend testing pyramid, observability, shutdown, and backup drills |
| `references/review-checklist-and-anti-patterns.md` | Pre-code/PR/release checklists and anti-pattern remediation catalog |
| `assets/ARCHITECTURE-BLUEPRINT-TEMPLATE.md` | Reusable system design spec template |
| `assets/ADR-TEMPLATE.md` | Reusable Architecture Decision Record template |
| `assets/API-CONTRACT-TEMPLATE.md` | Reusable API contract & AuthZ matrix template |
