# context-grounding

A lightweight, domain-agnostic micro-skill that turns broad or underspecified requests into grounded, concrete briefs before an AI agent starts guessing.

## What It Includes

- [`SKILL.md`](./SKILL.md): Lean 4-step grounding protocol (`Scan -> Diagnose Ambiguity -> Clarify or Brief -> Lock & Route`).
- [`references/clarification-and-brief-protocol.md`](./references/clarification-and-brief-protocol.md): Matrix for when to execute immediately vs assume vs ask, plus sharp question templates across code, product, research, docs, and creative work.
- [`assets/CONTEXT-BRIEF-TEMPLATE.md`](./assets/CONTEXT-BRIEF-TEMPLATE.md): Reusable 5-field `CONTEXT.md` / task-brief template so future sessions stay anchored.

## When to Use

Use whenever a request feels general or open-ended ("improve this app", "build a dashboard", "write a strategy/report", "plan a video") so the agent checks workspace facts first and asks at most 3 decisive questions instead of improvising blindly.
