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
| "My threshold `if` branches look obvious; no need for boundary tests." | Identical return paths and silent dead-zones (e.g., `0.05 <= rms < 0.15` falling through to `pass`) slip past eyeballing. Test lower bound, dead-zone, upper bound, and override flags. |
| "I'll paste this multi-thousand-line dataset straight into `.ts`." | Huge inline arrays bloat bundles, diffs, and editor load times. Store large static datasets as `.json`/`.geojson` under `public/data/` and load on demand. |
| "I'll turn on `ignoreBuildErrors` / `ignoreDuringBuilds` to deploy faster." | Disabled build gates silently ship schema-vs-code mismatches and runtime crashes. Fix the type/lint errors instead of bypassing the gate. |
| "The service module is written, so the feature is done (route can return mock data for now)." | Dead services create an illusion of completeness. Trace every module end-to-end from UI/API to storage, and never label random/mock outputs as real algorithms or AI. |
| "I installed this helper library earlier; leaving it unused in `package.json` is harmless." | Unused dependencies bloat installs, lockfiles, and security advisories. Remove unused packages (or use them instead of hand-rolling fragile parsers like `split(',')` for CSV). |
| "I'll duplicate this entity list or scoring/total formula in the second page for speed." | Parallel key lists and copied calculations drift silently (a typo like `"item_a: "` under `if (map[k] !== undefined)` becomes a silent no-op). Share one canonical catalog and pure helper, and match rules by structured IDs rather than free-text `.includes()`. |
| "Calling `localStorage.clear()` is the cleanest way to reset state or recover in an `ErrorBoundary`." | Global `clear()` wipes unrelated keys on the same origin (preferences, other sessions, dev apps on the same port). Use a namespaced key registry, remove only owned session keys explicitly, and validate parsed preferences per field (allowlist IDs, check types, clamp numeric ranges, keep key names aligned with UI labels). |
| "Overwriting a config, state, or bundle file directly with `writeFileSync` is fine for a small CLI." | Partial writes or locked targets corrupt user data and re-runs can clobber clean backups. Write to a same-directory `.tmp` file, verify hash/syntax before atomic `renameSync`, preserve the original unpatched backup across re-runs, and translate Windows `EPERM`/`EBUSY` locks into clear actionable errors. |
| "My interval/timeout or `Math.random()` inside render is fine for a small UI widget." | Uncleaned nested timers leak after unmount, unstable `useEffect` deps tear down intervals on every click, and render-time randomness causes jitter on every state tick. Clean up every timer/listener and memoize or seed random positions/values. |
| "I'll delete the old module later after the rewrite/migration finishes." | Superseded modules linger for months, confuse searches, and hide dead bugs (e.g., an unused 600-line legacy admin controller next to the new page). Sweep and remove unreferenced modules in the same migration PR. |
| "Using a JS `Map` with `keys().next().value` eviction is an LRU cache." | Without deleting and re-inserting keys on cache hits, `Map` eviction is FIFO, not LRU, evicting hot assets right when users return to them. Refresh key order on reads or label it FIFO honestly, and expose a `destroy()` method to detach window listeners, observers, and GPU/canvas resources. |

## 4. Pre-Push & Runtime Resilience Baseline

Before pushing frontend or full-stack changes to production:
- Run real `typecheck` + `build` commands (e.g., `tsc --noEmit && npm run build`) to catch missing hook imports, unused symbols, and broken types before deployment crashes.
- Wrap top-level routes and heavy client-only widgets (maps, WebGL/canvas, rich editors) in an `ErrorBoundary` with a calm recovery action instead of leaving users on a blank white screen.
- Keep static assets durable and budgeted: store local `public/` files or stable permanent storage (never expiring preview/hotlink URLs), enforce a size budget on images/media before committing (e.g., catch uncompressed 10-20 MB PNGs/JPEGs early), and delete unused starter leftovers, dead modules, dead refs, and unused imports before shipping.
