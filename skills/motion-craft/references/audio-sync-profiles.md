# Audio Engineering, Sync Profiles & EBU R128 Mastering

Sound drives half of perceived motion quality. Pick the **audio profile matching the archetype** instead of forcing one sound palette onto every video.

---

## 1. Four Archetype Audio Profiles

| Profile | Best Archetypes | Texture & SFX Palette | Target Cut/Burst Sync | Target Loudness |
| :--- | :--- | :--- | :--- | :--- |
| **Velvet & Tactile** | A (UI Morph), C (Minimalist Editorial) | Soft stereo air whooshes, gentle glass taps, round lip pops, warm marimba cues, subtle harmonic pad or BGM | `75-100%` on calm downbeats & phrase ends | `-14 to -16 LUFS`, `<= -1.0 dBTP` |
| **Crisp Commercial** | B (Brand-Flip Ads), E (OS Camera World) | Fast clean whooshes, crisp clicks, uniform keyboard ticks, marimba/bell notif, controlled sub-drop on polarity flip | `65-95%` on key beats & vocal emphasis | `-14 LUFS`, `<= -1.0 dBTP` |
| **Percussive Cut / Beat-Lock** | D (60fps Lyric, AMV, Geometric Pop) | Music-led (`BPM 86-140`), bass kick hits, real shutter (`ka-chik`), airy risers, sharp 1f impacts | **`80-100%`** (`±33ms` @ 60fps) | `-14 LUFS`, `<= -1.0 dBTP` (social) |
| **Stage Anthem / PA Safe** | F (Event & Stage LED Bumpers) | Orchestral/synth rise, controlled falling sub drop, minimal kalimba/bell sting, optional soft looping bed | `70-100%` on intro reveal & hit | **`-16 to -18 LUFS`**, `<= -1.5 dBTP` (PA headroom) |

---

## 2. Sync-Point Alignment & Beat-Grid Math

1. **Always align using `sync_at_sec` from [assets/sfx-kit.example.json](../assets/sfx-kit.example.json):**
   ```text
   start_sec = visual_peak_sec - sync_at_sec
   ```
   - **Whooshes & swishes** (`sync_meets: "move-peak"`): line `sync_at_sec` up with the **fastest velocity frame** (middle for ease-in-out, `~25%` into ease-out, `~75%` into ease-in).
   - **Risers & reverse whooshes**: `sync_at_sec` sits near the end, so they **terminate right on the cut or reveal**.
   - **Clicks, taps & pops** (`sync_at_sec ~0.009-0.011s`): trigger `0-1` frame ahead of visual ripple peak.
2. **Beat grid:** compute `framesPerBeat = (fps * 60) / BPM`.
3. Measure the soundtrack **before** locking scene durations with `scripts/analyze_motion_ref.py`:
   - Extract BPM, confidence, onset timestamps, and biggest energy rise (`drop_sec`).
   - Solve `startOffsetSec = dropSrcSec - hookAndRiserSec` so hero reveals land dead-on the drop and end cards resolve on a real musical cadence.

---

## 3. Handling Quirky Social / Mobile Audio Headers (`LFE+LFE2`)

Mobile-exported or TikTok/Instagram MP4s sometimes carry a malformed AAC tag (`2 channels (LFE+LFE2)`), making standard FFmpeg `aresample`/`volumedetect` fail.

**Deterministic fix (built into `scripts/analyze_motion_ref.py`):**
```bash
ffmpeg -y -i input.mp4 -vn -af "pan=stereo|c0=c0|c1=c1" -ar 48000 analysis.wav
# Fallback if source genuinely has 1 usable channel:
ffmpeg -y -i input.mp4 -vn -af "pan=mono|c0=c0" -ac 1 -ar 48000 analysis.wav
```

---

## 4. Two-Pass EBU R128 Loudness Mastering (FFmpeg)

Single-pass `loudnorm` pumps dynamically and can miss target loudness by `1-2 LU`. Always run **two-pass measurement + linear application**:

**Pass 1 (Measure):**
```bash
ffmpeg -i mix.wav -af "loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json" -f null -
```
*(Use `I=-16:TP=-1.5` for live stage LED bumpers or calm tutorials.)*

**Pass 2 (Apply measured values linearly):**
```bash
ffmpeg -i mix.wav -af "loudnorm=I=-14:TP=-1.0:LRA=11:measured_I=<input_i>:measured_TP=<input_tp>:measured_LRA=<input_lra>:measured_thresh=<input_thresh>:offset=<target_offset>:linear=true" -ar 48000 mix_master.wav
```

**Verify:**
```bash
ffmpeg -i mix_master.wav -af ebur128=peak=true -f null -
```

Confirm integrated loudness (`I`) sits within `±1.0 LU` of target and true peak (`TP`) stays `<= -1.0 dBTP` (`<= -1.5 dBTP` for stage PA).

---

## 5. Anti-Generic & Anti-Stiff Audio System

Measured accurately (true integrated STFT bin energy via `np.sum` at `48 kHz` stereo) across all **28 curated reference videos**:
- **Natural spectral balance & air (never over-muffled!):**
  - Low (`<250 Hz`): **`35-86%`** (typical `50-76%`)
  - Mid (`250-2,500 Hz`): **`11-56%`** (typical `20-47%`)
  - Presence + Air (`>2.5 kHz`): **`0.5-12.0%`** (typical `1.5-12.0%`; `2.5-8 kHz`: `0.5-9.7%`; `>8 kHz`: `0.1-2.3%`, e.g., `apple ad` `12.0%`, `design.mp4` `3.2%`, `apple style ad` `3.4%`)
  - Mean centroid: **`1,599-3,548 Hz`** (typical `2,000-3,500 Hz`, never `<1,200 Hz` muffled!)
  - Spectral `rolloff95`: **`797-6,914 Hz`** (commercial/UI typical `1,148-2,461 Hz`)
- **Full, cohesive dynamic glue:**
  - Silence ratio: **`0.00-0.23`** (commercial ads `0.02-0.23`; music/lyric/bumpers `0.00-0.07`). Bare SFX sitting in `40-85%` dead silence immediately sound robotic and stone-like.
  - Crest factor: **`6.4-20.9 dB`** (social/music `6-14 dB`, commercial/tactile `15-21 dB`).
  - Stereo width (`L/R corr` on stereo sources): **`0.74-0.98`** (typical commercial/editorial `0.87-0.93`, `Side/Mid = -11.5 to -16.6 dB`).

> [!WARNING]
> **Never blindly low-pass SFX below `6 kHz` or flatten stereo assets to mono.** Destructive `600-3,200 Hz` low-pass filters strip the silkiness and air that distinguish studio foley from dull, rock-like knocks.

### A. Honest 3-Tier Audio Sourcing Hierarchy
1. **Tier 1 (Preferred): Real Recorded Music & Purpose-Built Motion SFX.**
   - **112 curated CC0 1.0 audio files (`10.09 MB` total)** are bundled in `assets/audio/` (`97` unprocessed `48 kHz` 16-bit PCM WAVs from `wyzowl/sfx-kit` + `15` specialty MP3s from `soundza/soundkit` covering bamboo fans, silk curtains, camera flash, cinematic strings/film risers, breath sweeps, and wide sub drops), indexed in [assets/sfx-kit.example.json](../assets/sfx-kit.example.json) ([assets/audio/CREDITS.md](../assets/audio/CREDITS.md)).
   - For richer variety or music beds, pull additional CC0 packs from `wyzowl/sfx-kit` (320 SFX), `soundza/soundkit` (225 SFX + 25 music beds), `romainsimon/uisfx` (936 UI sounds), or CC-BY packs with attribution.
   - For hero commercial projects, override any slot locally via `audio.sfx_library_dir` or env var `MOTION_CRAFT_EXTRA_SFX_DIR` using Sonniss GDC, Mixkit, Pixabay, 99Sounds, or Adobe Audition SFX (keep non-CC0/non-redistributable raw files outside public repos).
2. **Tier 2 (Glue, Space & Fallback Bed Only): Controlled Stereo DSP.**
   - Use Python/FFmpeg DSP for what synthesis genuinely excels at: a **subtle, dry-clean warm bed** when no external BGM is provided, **gentle rate/pitch jitter (`0.95-1.05x`)** and **subtle stereo panning (`-0.25..+0.25`)** for repeated taps/keys/pops, **sidechain ducking** (`-3 to -4 dB` dip on bed when hero cues speak), gentle EQ dips, and two-pass `loudnorm`. Keep **click, tap, pop, and keyboard SFX dry/near-field (`0%` reverb)**; reserve tiny room air (`<= 4%` wet, no discrete slapback delays) strictly for chimes or end-card stings when needed.
3. **Tier 3 (No Suitable Real Asset? Ship Clean Stems + Cue Sheet).**
   - When authentic foley or hero music is unavailable, do not burn harsh placeholders into the master. Export `video_clean.mp4` + separate stems + `audio_cue_sheet.json` (timestamps, suggested texture, target LUFS).

### B. Three-Layer Mix Architecture (Anti-Stone Checklist)
1. **Continuous Bed (BGM or Soft Stereo Pad, `-20 to -28 dBFS` under tutorial/UI, fuller on music edits):** Glues cuts together so `silence_ratio` stays `<0.23` instead of jarring black voids. Never use a `<100 Hz` rumble loop as "room tone".
2. **1 Hero SFX Per Micro-Beat (Anti-Stacking Rule):**
   - **Never stack** an impact/thud on top of a pop for the same UI entrance.
   - Reserve `bass-sub-drop-short` / `impact-light-soft` strictly for major scene transitions or logo lands (1-3 times per 30s), NOT every button or card.
   - Vary repeated cues: alternate rate (`0.95-1.05x`), light stereo pan (`-0.25..+0.25`), and uneven typing rhythm (`44-78ms` gaps + soft/medium variants).
   - **Keep spot UI SFX dry and intimate (`0%` reverb on clicks/pops/keys):** adding `10-20%` hall/room reverb with early-reflection delays turns crisp foley into unnatural bathroom/cavern echoes. Only long musical resolves (`chime`, `sting`) may carry a whisper of stereo tail (`<= 4%` wet).
3. **Pre-Drop Breath + Musical Resolve:**
   - Optionally filter-dip or mute the BGM `0.15-0.35s` before major logo reveals or beat drops.
   - High-pass BGM gently (`~30-45 Hz`), carve `-2 to -4 dB` around `1.5-3.5 kHz` under voiceover or key UI clicks, and end on a real musical cadence (`sting-minimal-short` or `shimmer-medium-soft` tail).

### C. Objective Audio QA + Human Ear-Check Gate
- Run `python scripts/analyze_motion_ref.py render.mp4 --out ./qa_out` and check:
  - `mean_centroid_hz` stays balanced (`1,600-3,600 Hz` with music/pad; not `<1,200 Hz` muffled mud).
  - `band_ratio.high_gt2500` sits naturally (`0.5-12%`, typical `1.5-12%`, `air_gt8000` `>= 0.1%`, never crushed to `0%`!).
  - `silence_ratio` `< 0.25` when a bed is present (intentional breath pockets only).
  - `lr_correlation` `< 0.96` on stereo mixes (no accidental mono collapse!).
  - Zero clipping (`peak_dbfs <= -1.0 dBFS`) and `ebur128` within `±1.0 LU` of target.
- **Honesty rule (human taste gate):** An AI agent cannot *hear* emotional groove or texture like a human ear. Always render a **short 10-15s preview or A/B comparison** for human ear-approval before locking the final master.
