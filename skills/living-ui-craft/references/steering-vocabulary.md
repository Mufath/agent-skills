# Design Steering Vocabulary

Short, precise adjustment modes inspired by structured design-direction workflows. Use these when iterating on an existing screen so feedback translates into concrete edits rather than vague "make it nicer" rewrites.

| Mode | Goal | Concrete Changes to Make | What NOT to Do |
| :--- | :--- | :--- | :--- |
| `bolder` | Raise presence on a safe or bland screen | Increase display-to-body type ratio, tighten negative space around the focal artifact, introduce one confident brand fill | Do not add neon glows, drop-shadow soup, or rainbow gradients |
| `quieter` | Calm down a noisy or aggressive UI | Soften saturated fills to tinted neutrals, remove redundant borders/chips, widen breathing room between groups | Do not collapse everything into lifeless gray text with black buttons |
| `distill` | Strip clutter to the essential task | Remove duplicate CTAs, redundant icons, extra wrapper cards, and secondary labels that repeat the heading | Do not hide primary actions or necessary error/status feedback |
| `typeset` | Fix weak typographic hierarchy | Pair distinct display + UI sans + `tabular-nums` mono, set clear size/weight jumps, constrain prose to `<= 70ch` | Do not default every heading and body element to one flat weight of `Inter` |
| `colorize` | Escape monochrome "unslop" flatness | Add one living surface tint, semantic status hues, and zero-seam gradient continuity into headers/footers | Do not apply purple-to-cyan gradients or low-contrast pastel text |
| `clarify` | Upgrade UX writing and form microcopy | Rewrite vague labels into verb-first actions, explain errors empathetically without blame, remove em-dashes and hype | Do not leak backend/crypto jargon onto end-user buttons or empty states |
| `harden` | Prepare UI for real-world edge cases | Add empty, loading, 1-item, long-text, overflow, error, and narrow-mobile (`360px`) states plus `noValidate` inline errors | Do not test only with idealized 2-word dummy strings |
| `animate` | Add tactile, purposeful motion | Animate compositor-only properties (`transform`, `opacity`), add sliding pill tabs or gentle spring hover feedback, guard `prefers-reduced-motion` | Do not use `transition: all`, heavy scroll-linked SVG blur filters, or perpetual bouncing badges |
| `audit` | Run objective technical & anti-slop checks | Execute `node scripts/anti-slop-scan.mjs <target>`, verify contrast, keyboard focus rings, ARIA labels, and image ratios | Do not claim accessibility or responsiveness passed without checking |
| `polish` | Final pre-ship visual refinement | Align optical baselines, equalize desktop/mobile rhythm, fix button hover contrast, remove dead CSS/unused spacing, inspect on localhost | Do not introduce new features or redesign layout grammar during a polish pass |
