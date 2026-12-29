# Clarification & Brief Protocol

Use this guide when a request is broad, open-ended, or underspecified so you strengthen context **fast** without interrogating the user unnecessarily.

## 1. Act vs Assume vs Ask

| Situation | Decision | Behavior |
| :--- | :--- | :--- |
| Concrete, reversible request with all inputs present | **Act immediately** | Do not delay with needless questions |
| Minor preference (naming, spacing tweak, minor default) | **Assume & disclose** | Pick a clean default, note it in 1 line, proceed |
| Missing goal, audience, deliverable format, safety boundary, or conflicting facts | **Ask (max 3)** | Ask concise questions with a recommended option first |
| User explicitly asks to plan/interview thoroughly | **Deep align** | Walk through remaining trade-offs systematically before editing |

## 2. High-Leverage Question Patterns (By Domain)

Pick only the questions that truly change the output:

- **Software / Apps:** Target user & core action? Existing stack/data constraints? MVP vs production-hardened?
- **UI / Design:** Surface intent (`persuade` / `operate` / `read` / `experience`)? Visual reference or existing `DESIGN.md`? Desktop, mobile, or both?
- **Docs / Academic / Strategy:** Audience & tone (formal/casual, EN/ID)? Format (Markdown, `.docx`/`.pdf`, slides)? Verified sources or draft assumptions?
- **Video / Creative:** Duration & aspect ratio (`9:16`, `4:5`, `16:9`)? Exact visual reference/mood? Audio/VO included or silent?
- **Research / Analysis:** Decision this research informs? Depth (quick summary vs deep evidence matrix)? Constraints or comparison criteria?

## 3. Question Quality Rules

1. **Read first, never re-ask known facts.** If `package.json`, `README.md`, or prior files already answer a question, cite them briefly instead of asking.
2. **Maximum 3 questions per turn.** Group related choices cleanly and offer a clear recommended default for each.
3. **Avoid open-ended essay prompts.** Prefer concrete options (`A (Recommended) vs B vs C`) over `"Can you tell me everything about your vision?"`.
4. **Never stall harmless edits.** Do not stop a simple rename, typo fix, or requested audit just to demand a formal brief.

## 4. Compact Output Brief Pattern

Once clarified (or when proceeding with transparent assumptions), open multi-step work with:

- **Goal:** `<One plain sentence>`
- **Context / Constraints:** `<Verified facts from workspace + user answers>`
- **Assumptions:** `<Explicit defaults taken>`
- **Non-Goals:** `<What stays untouched>`
- **Done When:** `<Concrete check or deliverable>`
