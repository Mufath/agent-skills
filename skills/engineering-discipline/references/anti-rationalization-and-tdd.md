# Anti-Rationalization Table & TDD Slices

AI coding agents predictably invent plausible-sounding excuses to skip hard steps. Use this sheet to catch shortcuts before they land.

## 1. Pre-Code Scoping (Ask Only What Matters)

Before writing code on an ambiguous request, verify these 4 items (ask the user briefly if any answer would change data models, security, or UX):

1. **Goal & user:** Who triggers this action and what exact outcome counts as done?
2. **Non-goals:** What are we explicitly *not* building right now?
3. **Failure & edge cases:** What happens on empty data, invalid input, duplicate submit, or unauthorized access?
4. **Verification proof:** What command or visible browser check will prove it works?

## 2. Small TDD Slices (Bug Fixes & Critical Logic)

1. **Red:** Write the smallest test that reproduces the bug or asserts the new contract. Run it and confirm it fails for the right reason.
2. **Green:** Write the minimal production code to pass that test.
3. **Refactor:** Clean duplication or awkward naming without changing behavior. Re-run tests.

For purely cosmetic UI changes where unit tests add little value, replace step 1-2 with a **real browser check** at desktop and mobile viewports plus any static scanner.

## 3. Anti-Rationalization Table

| Excuse the Agent Might Tell Itself | Reality / Required Response |
| :--- | :--- |
| "This edit is too small to test or verify." | Small edits break builds and routes constantly. Run the fastest real check anyway. |
| "I read the code carefully, so it definitely works." | Reading code is not verification. Execute the command, test, or browser inspection. |
| "I'll skip tests now and add them in a follow-up." | Unrequested follow-ups rarely happen. Add the focused test in this slice or explicitly report the gap. |
| "Let's refactor these 5 neighboring files while I'm here." | Unrequested refactors bloat diffs and introduce regressions. Keep changes strictly scoped. |
| "Installing a library is faster than writing 20 lines." | Dependencies carry maintenance, bundle, and security costs. Check the complexity ladder first. |
| "Let me create a generic factory/manager for future cases." | Wait until the second or third real caller exists. Solve today's concrete case cleanly. |
| "I'll catch and ignore this error so the UI won't crash." | Silent catches hide real outages. Handle the expected failure explicitly and surface safe feedback. |
| "CI/lint warnings are annoying; I'll disable the rule." | Never weaken gates to get green. Fix the issue or report pre-existing lint debt transparently. |
| "Looks close enough in code; no need to open the browser." | Visual bugs (clipping, hover contrast, overflow, broken curves) only show up rendered. Inspect it. |
