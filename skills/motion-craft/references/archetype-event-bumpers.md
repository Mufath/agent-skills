# Archetype F: Event & Stage LED Bumpers

**Reference DNA:**
- `bumper/bumper highlanation.mp4` (**Stage Emblem Reveal + Living Loop**, `18.8s`, `16:9`, `30fps`, `94%` hold, `129 BPM`, `100%` burst sync)
- `bumper/bumper lara aksara.mp4` (**Cultural Watercolor Lineup Deck**, `56.1s`, `16:9`, `30fps`, `83%` hold, `89 BPM`, `100%` cut & burst sync)
- `bumper/bumper panggung gembira.mp4` (**Palindrome Cultural Curtain Bumper**, `21.9s`, **`2:1` ultrawide LED**, `30fps`, `60%` hold, `78 BPM`)

Use this archetype for **campus/community festivals, conferences, e-sport openings, cultural performances, stage LED backdrops, MC bumpers, speaker lineups, and act-change stingers**.

*Critical difference from Reels/Ads:* **Do NOT force `<3s` frantic cutting.** Stage audiences read from `5-30m` away while lights dim or MCs walk onstage; calm living holds (`10-15s` on emblem loops, `3-5s` per speaker) are intentional and required.

---

## Aspect Ratios & Stage Hardware Safety

| Stage Format | Common Pixel Canvas | Key Rule |
| :--- | :--- | :--- |
| Standard Ballroom / Hall (`16:9`) | `1920x1080` or `3840x2160` | Keep corner sponsor pills `>= 5%` inset from edge |
| Wide Event LED (`2:1`) | `2048x1024` or `1152x576` proxy | Center hero emblem inside middle `60%` width; let motifs breathe on wings |
| Panoramic Stage Wall (`32:9`) | `3840x1080` or `7680x2160` | Even dimensions (divisible by `2` or `16`) for Resolume / NovaStar / Watchout stability |

- **Keep persistent chrome lightweight:** thin top/bottom white pills for organizer logos and social handles stay legible against bright **and** dark stage washes.
- **Audio headroom:** Stage PA systems amplify aggressively. Aim for `-16 to -18 LUFS` integrated (or `-14 LUFS` if streamed online simultaneously) with true peak `<= -1.5 dBTP` and zero harsh high-frequency clipping.

---

## Three Proven Bumper Sub-Patterns

### F1: Stage Emblem Reveal -> Living Loop (`bumper highlanation`)
Best for **tech, cyber, e-sport, or theatrical stage themes**.
- **Timeline (`15-22s`):**
  1. `0.0-1.6s`: **Symmetric outside-in wordmark reveal** (`H | N` -> `HIG | ON` -> full centered emblem) over textured dark stage backdrop (e.g., deep crimson velvet curtain `#460912` / `#6A111D` / `#8F1826`, `75%` of frame).
  2. `1.6-3.0s`: Mascot/crest settles at crown center.
  3. `3.0-4.0s`: **Thematic wireframe / neon-circuit border** traces outward symmetrically (controlled thematic glow IS appropriate here!).
  4. `4.0-5.0s`: Brushed-metal/solid tagline plaque (`GLITCHED SYSTEM`) blurs/slides in below + corner org badges pop in.
  5. `5.0-end` (**`10-15s` Living Loop**): Subtle lighting shimmer, breathing emblem glow, and one beat-synced glitch accent pulse (`14.93s`) so the LED screen stays alive while the MC speaks.

### F2: Full Event Lineup Deck (`bumper lara aksara`)
Best for **literary/cultural/academic/music events introducing guests, speakers, performers, sponsors, and media partners**.
- **Palette:** One rich monochromatic cultural wash (e.g., **Mega-Mendung watercolor sky blues** `#86BDE3`, `#6BABDA`, `#A6CDE9`, `#CBE0EF`, `#5C8EC4`, `#F0F4F9`, navy ink `#395881`).
- **Persistent Event Chrome:** Top translucent/white bar of organizer logos + bottom bar of social handles remain pinned across the entire `45-70s` bumper.
- **Standard Lineup Sequence:**
  1. **Opening Event Emblem** (`10-13s` including cloud parting + date/venue).
  2. **Section Divider** (`GUEST STAR`, `3-4s`) -> group cutout photo rising through mist.
  3. **Section Divider** (`NARASUMBER ACARA`, `2-3s`) -> **Signature Full-Screen Cultural Wipe** (giant swirling watercolor clouds sweep cleanly across the viewport).
  4. **Speaker Cards (`3-4s` each):** Cutout portraits with crisp **white paper-cutout outline** emerging from misty floor; **alternate left/right asymmetric layout** per speaker; bold sans title + **script/serif accent for names** + concise 2-line bio.
  5. **Performance Showcase:** (`SPECIAL PERFORMANCE` -> soloist/band cutouts + glowing script logo).
  6. **Sponsor & Media Partner Cards (`3-4s` each):** Clean white rounded grid card holding official vector/PNG logos (zero distorted stretching).
- **Transitions:** Zero jarring hard cuts! Use one cohesive textured wipe (clouds, ink wash, paper curtains, light mist) synced onto musical phrase boundaries.

### F3: Palindrome Curtain Bumper (`bumper panggung gembira`)
Best for **cultural galas, traditional-modern stage shows, and seamless act-to-act LED curtain transitions (`2:1` or `32:9`)**.
- **Palette:** Warm parchment cream `#F0D9C5` / `#EAC8AB` (`~52%`) + earthy batik soga browns `#7C442A` / `#9F6B4B` / `#522816` (`~29%`). Zero neon.
- **Exact Palindrome Architecture (`Open -> Living Hold -> Exact Reverse Close`):**
  1. **Dual-Side Curtain Open (`0.0-0.9s`):** Opposing full-frame folding batik fans whip sideways with heavy directional motion blur revealing a spinning center 360-degree dual-tone fan.
  2. **Ornamental Sprout (`0.9-3.6s`):** Center fan unfolds while symmetrical floral/batik tendrils bloom left and right.
  3. **Title Reveal (`3.6-4.4s`):** Center fan splits/slides aside to expose hero emblem (`PANGGUNG GEMBIRA 1231`) + small top subtitle.
  4. **Living Stage Hold (`4.4-17.4s`):** Gentle floral breathing/sway (`13s` clear readability).
  5. **Exact Reverse Close (`17.4-21.9s`):** Mirror the intro frames in reverse (`FFmpeg reverse` or inverted timeline curve!) so the folding fans slam shut full-frame, letting stage operators cut cleanly to the next act or loop invisibly.

---

## Best Engines & Verification

- **Best Engines:**
  - **After Effects ExtendScript / `aerender`:** layered cultural paintings, cloud displacement wipes, glow/circuit trim-paths, real shutter blur.
  - **Remotion / HTML+GSAP+Playwright:** persistent chrome lineup decks (`F2`) with data-driven JSON speaker rosters, crisp SVG circuit trace-ons (`F1`).
  - **Blender `bpy`:** true 3D folding fans, velvet stage curtain physics, metallic bevelled plaques.
  - **FFmpeg (`reverse` + `concat` + `pad`):** assembling exact palindrome closing sequences and verifying `2:1` / `32:9` hardware dimensions.
- **Quick Palindrome FFmpeg Pattern (from rendered intro + hold):**
  ```bash
  ffmpeg -i intro_4s.mp4 -i hold_13s.mp4 -filter_complex \
    "[0:v]split[fwd][torev];[torev]reverse[rev];[fwd][1:v][rev]concat=n=3:v=1:a=0[outv]" \
    -map "[outv]" -c:v libx264 -pix_fmt yuv420p -crf 17 bumper_palindrome.mp4
  ```
- **Avoid:** Crushing speaker names under busy background textures (add subtle radial haze behind text); leaving uneven/odd resolutions that crash stage LED processors; placing text right on outer `5%` bezels where physical stage frames clip LED tiles.
