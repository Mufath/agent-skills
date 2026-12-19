# Engine Adapters: Tool-Agnostic AI Agent Backends

`motion-craft` locks the creative spec in `motion-spec.json` **first**, then executes on whichever rendering engine is installed, license-appropriate, and best suited to the chosen archetype.

---

## 1. Core Programmatic Rendering Matrix

| Backend / Project | Language / Stack | License | Best Archetypes | Key Strength | Watch-Out |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Remotion** | React / TypeScript + Chromium + FFmpeg | Source-available (free up to 3-person teams; paid above) | A, B, C, D1-D3, E, F2 | Huge ecosystem, React UI clones, Three.js, Lambda scale | Commercial team-size license |
| **HyperFrames** (`heygen-com/hyperframes`) | HTML / CSS / JS / GSAP + headless Chrome + FFmpeg | **Apache-2.0** | A, B, C, D1-D4, E, F2 | Zero-fee agent-native HTML-to-video; fast `preview` / `render` CLI | Verify font & third-party asset licenses |
| **Motion Canvas** | TypeScript (`yield*` generators) | **MIT** | A, C, D4 | Live browser timeline editor, crisp vector/Bezier choreography | Not ideal for DOM-heavy React UI clones |
| **Revideo** (`midrender/revideo`) | TypeScript / Canvas + headless API | **MIT** | A, B, C, D4, F2 | MIT programmatic video with React preview player | Smaller community than Remotion |
| **GSAP + Playwright / Chromium** | HTML / CSS / SVG / WebGL | GSAP free for commercial use | A, B, C, D1-D4, E | Industry-standard timelines, `Flip`, SVG morphs, CSS 3D | Needs deterministic frame-stepping script |
| **Manim Community** | Python (`Mobject` scenes) | **MIT** | C, D4, G | Precision math curves, radial dials, blueprint wireframes | Slow renders; poor for UI mockups |
| **Diffusion Studio** (`diffusionstudio/core`) | TypeScript / WebCodecs + HTML5 Canvas | Check repo license before commercial bundling | B, D, F2 | Fast client-side NLE track/clip/keyframe model | Browser WebCodecs support constraints |
| **Blender (`bpy` headless CLI)** | Python 3D (`EEVEE_NEXT` / `CYCLES`) | **GPL** (outputs free) | A (3D spin), E, F1/F3 (fans, velvet curtains) | Real 3D lighting, metallic plaques, folding props | Heavy render time without GPU |
| **FFmpeg + Python** (`OpenCV`/`Pillow`/`SciPy`) | Shell + Python | LGPL/GPL CLI | Post/QA for **ALL**, F3 palindromes | `xfade`, `tmix`/`tblend`, `reverse`, `loudnorm`, `LFE+LFE2` fix | Poor alone for rich UI motion |
| **After Effects + ExtendScript (`.jsx`)** | JS `.jsx` + `aerender` CLI | Commercial Adobe | D1-D3, E, F1-F3, AE handoff | Real shutter blur, Turbulent Displace, editable `.aep` | Requires licensed AE installed |
| **Theatre.js** (`theatre-js/theatre`) | JS/TS visual curve editor + Three.js/DOM | Apache-2.0 | E, 3D WebGL sequences | Bridges code scenes with visual Bezier keyframing | Extra studio authoring step |

---

## 2. Notable GitHub Agent-Video Patterns Worth Integrating (Respecting Licenses!)

These open-source repos pioneered workflow patterns that complement `motion-craft` directly:

| Repo / Concept | License Note | What to Adopt / When to Pair |
| :--- | :--- | :--- |
| **`heygen-com/hyperframes`** | **Apache-2.0** (code/docs) | Primary open-license alternative to Remotion for **HTML/CSS/GSAP -> MP4** agent builds (`npx hyperframes preview` / `npx hyperframes render`). Ideal for Archetypes A, B, C, E, and F2. |
| **`lemomo-ai/lemo-opuscar`** | **MIT** (code/docs; separate terms may apply to style prompts/demos) | Proves pure **HTML5 Canvas + WebGL + Playwright + local TTS + FFmpeg** mini-film rendering across 99 visual styles (pixel RPG, ink wash, Ukiyo-e, Art Deco, whiteboard). Useful pattern for **Archetype G** and stylized Canvas worlds: keep **style grammar (`STYLE`), direction rhythm (`DIRECTOR`), and engine technique (`TECHNIQUE`)** cleanly separated. |
| **`feitangyuan/onetake`** | **PolyForm Noncommercial 1.0.0** (personal/research only; do NOT copy code into commercial MIT repos) | Key conceptual insight: **Continuous Visual Carry** (anti-slideshow auditing). Before final render, verify each beat evolves physically from the previous one rather than cutting blindly to disconnected slides (especially valuable for **Archetypes A & E**). |
| **`pyang5166/gbro-collage-broll`** (and Vox-style collage skills) | Verify per-repo license before copying code | Key workflow insight: **3-Gate Approval** (1. visual metaphor -> 2. still frame -> 3. animated clip) for editorial halftone paper-collage B-roll (**Archetype I**). Saves wasted renders and image-gen credits. |
| **`OpenMontageInc/OpenMontage` & `openfilm/openfilm`** | Check repo license per project | Multi-stage agentic orchestrators wiring scripting, TTS, asset lookup, timeline assembly, and final encode when running full automated media pipelines. |

> **Licensing hygiene:** Never paste code from Noncommercial repos (e.g., `onetake`) into MIT-licensed skills or commercial client deliverables. Adopt general concepts and re-implement cleanly when needed.

---

## 3. Quick Selection Tree for AI Agents

1. **Product/app UI cards, modals, real CSS/DOM typography?** -> `HyperFrames` (Apache-2.0) or `Remotion` (check team license).
2. **Vector geometry, graph-grid Bezier diagrams, kinetic pop?** -> `Motion Canvas` (MIT), `Revideo` (MIT), or `Manim` (MIT).
3. **Artistic shaders, ink/watercolor/retro Canvas worlds, no React overhead?** -> `HTML5 Canvas + WebGL + Playwright + FFmpeg` (Lemo-Opuscar architecture).
4. **Hardware spins, folding batik fans, velvet curtain lighting, true 3D?** -> `Blender bpy` headless -> PNG sequence -> composite via `HyperFrames`/`Remotion`/`FFmpeg`.
5. **Client needs editable Adobe project or Turbulent Displace / Optical Flow?** -> `After Effects .jsx + aerender` (or generate a structured keyframe/timing brief).
6. **Final assembly, palindromes, LED aspect scaling (`2:1`, `32:9`), EBU R128 loudness, QA?** -> Always `FFmpeg` + `scripts/analyze_motion_ref.py`.
