# Archetype E: Continuous 3D OS / App Camera World

**Reference DNA:** `lyrics song4.mp4` (`35.3s`, `1.44:1`, `30fps`, `26%` hold, `48%` subtle, `23%` active, `85%` burst-to-onset sync).

Use this archetype for **narrative lyric videos, cinematic app journeys, product storytelling, and nostalgic digital-meets-physical edits** where every scene lives inside **one shared 3D coordinate space** visited by a roving camera.

---

## Signature Characteristics

| Metric | Target Range | Why |
| :--- | :--- | :--- |
| Duration | `25-60s` | Needs time to travel smoothly across 5-7 spaces |
| Aspect Ratio | `16:9`, `1.44:1`, `4:3`, or `9:16` | Slightly tall ratios (`1.44:1` / `4:3`) frame app windows cleanly |
| FPS | `30fps` or `60fps` | `60fps` keeps diagonal camera tilts ultra-fluid |
| Hold Ratio | **`20-35%`** | Camera drifts continuously (`40-55%` subtle motion) |
| Active / Whip | `18-28%` | Sweeping 3D pans and rotations replace hard cuts |
| Audio Sync | `75-90%` whip peaks on phrase starts/beats | Moves initiate on vocal/drum lift and settle on key lyric |

---

## World-Building & Texture Contrast

Instead of slapping unrelated screens together, alternate **digital OS surfaces** with **tactile physical media** to drive emotional arc:
1. **Desktop / Notes App** (ocean wallpaper + dock + dark Notes pane typing opening line).
2. **Whip-Rotate 3D -> Browser / Google Search** (typing query + live OS notification banner sliding down from top edge).
3. **Vertical Motion-Blur Whip -> Dark-Mode Chat (iMessage)** (floating stacked blue bubbles carrying dialog lines).
4. **Smooth Pan -> Synced Music Lyrics App** (Apple Music / Spotify deep burgundy `#28141A` + crimson cover art; active line bright, adjacent lines dimmed).
5. **Diagonal 3D Spin -> Physical Lined Notebook Paper** (`#F6F5ED` cream sheet + subtle horizontal rules + angled condensed crimson ink!). This sudden jump from glowing screen to paper creates huge emotional punch.
6. **Dark Glide -> Video Platform (YouTube Dark)** (search bar typing title -> expands into sky-blue video player featuring handwritten **script font** for the most vulnerable line).
7. **Climax Tumble -> Deep Burgundy Giant Type** (`#28141A` / `#0A0306` with massive condensed uppercase white words rotating/mirroring `180deg`).

---

## Shared 3D Camera Rig Rules

- **Single coordinate plane (or nested 3D plane graph):** Position every window, sheet, and card at explicit `(x, y, z, rotX, rotY, rotZ)` world coordinates; animate **only the camera** (`fx, fy, fz, yaw, pitch, roll, zoom`) plus local typing/UI states inside the active window.
- **No dead cuts:** Bridge every station with one purposeful travel move:
  - Horizontal pan (`12-20` frames) between sibling apps.
  - Vertical drop whip (`6-10` frames + strong Y blur) between stacked panes.
  - Diagonal 3D spin (`10-16` frames) when jumping from digital UI to physical paper.
- **Typing & Cursor Fidelity:** Keep blinking caret active and pace typing slightly ahead of or synced with vocal phrasing (`18-28 chars/sec` or word-synced burst).
- **Color Palette Anchor:** Maintain moody dark-cinema polarity (`#28141A`, `#0A0306`, `#3B759B`, `#4390E4`) balanced by **1 warm paper relief beat** (`#F6F5ED`) so dark fatigue never sets in.

---

## Best Engines & Pitfalls

- **Best Engines:**
  - **Remotion + CSS 3D / Three.js:** native crisp JSX UI mockups inside `perspective(...)` camera rig.
  - **HTML/CSS/SVG + GSAP + Playwright:** ultra-sharp DOM app windows with `transform-style: preserve-3d`.
  - **After Effects ExtendScript (`.jsx`):** industry standard for 3D camera nulls, depth-of-field, and true shutter motion blur.
  - **Blender `bpy`:** when realistic monitor bevels, ambient reflections, and physical paper shadows elevate the world.
- **Avoid:**
  - Low-resolution fuzzy screenshots zoomed in 300% (rebuild UI panes as crisp vector HTML/JSX/SVG!).
  - Extreme random camera rolls that induce motion sickness: keep micro-tilts subtle (`2-8deg`) during reading holds, reserving larger spins (`35-180deg`) purely for brief whipped transitions.
  - Forgetting motion blur on fast 3D whips (stroboscopic jitter kills the illusion).
