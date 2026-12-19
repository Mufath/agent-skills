# Audio Engineering, Sync Profiles & EBU R128 Mastering

Sound drives half of perceived motion quality. Pick the **audio profile matching the archetype** instead of forcing one sound palette onto every video.

---

## 1. Four Archetype Audio Profiles

| Profile | Best Archetypes | Texture & SFX Palette | Target Cut/Burst Sync | Target Loudness |
| :--- | :--- | :--- | :--- | :--- |
| **Velvet & Tactile** | A (UI Morph), C (Minimalist Editorial) | Soft low-passed air swells (`140-1050 Hz`), subtle crisp UI click, gentle paper flick, warm pad shimmer | `85-100%` on calm downbeats / phrase ends | `-14 LUFS`, `<= -1.0 dBTP` |
| **Crisp Commercial** | B (Brand-Flip Ads), E (OS Camera World) | Snappy pops, clean keyboard ticks, notification `ding`, short tight whoosh, sub-thump on polarity flip | `65-95%` on key beats & vocal emphasis | `-14 LUFS`, `<= -1.0 dBTP` |
| **Percussive Cut / Beat-Lock** | D (60fps Lyric, AMV, Geometric Pop) | Music-led (`BPM 86-140`), bass kick hits, shutter click (`35mm`), vinyl/glitch risers, sharp 1f impacts | **`80-100%`** (`±33ms` @ 60fps!) | `-14 LUFS`, `<= -1.0 dBTP` (social) |
| **Stage Anthem / PA Safe** | F (Event & Stage LED Bumpers) | Cinematic orchestral/synth rise, controlled sub drop, gong/chime/fan whoosh, optional soft looping bed | `70-100%` on intro reveal & glitch hit | **`-16 to -18 LUFS`**, `<= -1.5 dBTP` (PA headroom) |

*Timing tip:* Place impact SFX peaks **1-2 frames (`16-33ms`) ahead of** visual settle so cuts feel razor-tight rather than sluggish.

---

## 2. Beat-Grid Math & Drop Alignment

1. Compute frames per beat: `framesPerBeat = (fps * 60) / BPM`.
2. Measure the soundtrack **before** locking scene durations:
   - Run `python scripts/analyze_motion_ref.py <track_or_video> --out ./qa_out` to extract BPM, confidence, onset timestamps, and biggest energy rise (drop timestamp).
   - For SaaS/brand drops, compute `startOffsetSec = dropSrcSec - hookAndRiserSec` so the hero reveal lands **dead-on the drop** and the end card resolves on a real musical cadence.
3. For **Archetype D (60fps lyric edits)**: place major cuts on beats (`1x`, `2x`, `4x` `framesPerBeat`) and rapid montage flashes on half-beats (`0.5x`) or snare hits.

---

## 3. Handling Quirky Social / Mobile Audio Headers (`LFE+LFE2`)

Many videos exported from mobile editors or downloaded from TikTok/Instagram contain a malformed AAC channel layout tag (`2 channels (LFE+LFE2)`), which causes standard FFmpeg `volumedetect` or `aresample` filters to fail with `Input channel layout '2 channels (LFE+LFE2)' is not supported`.

**Deterministic fix (built into `scripts/analyze_motion_ref.py`):**
```bash
ffmpeg -y -i input.mp4 -vn -af "pan=mono|c0=c0" -ac 1 -ar 22050 analysis.wav
```
If stereo is needed when remuxing, inspect channel count first and remap safely via `-af "pan=stereo|c0=c0|c1=c1"`.

---

## 4. Two-Pass EBU R128 Loudness Mastering (FFmpeg)

Single-pass `loudnorm` compresses dynamically and can miss target loudness by `1-2 LU`. Always run **two-pass measurement + linear application**:

**Pass 1 (Measure):**
```bash
ffmpeg -i mix.wav -af "loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json" -f null -
```
*(Use `I=-16:TP=-1.5` for live stage LED bumpers.)*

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

## 5. Anti-Generic-Audio System (Why AI Audio Sounds Cheap & How to Fix It)

Measured across all **23 reference videos**, great edits share clear acoustic fingerprints that generic AI audio pipelines break constantly:
- **Spectral warmth:** Low-end (`<200 Hz`) carries **`85-98%`** of total energy, mean centroid stays warm (`1,535-2,400 Hz`), and harsh high-end (`>2.5 kHz`) stays **`<= 0.6%`**. Naive AI white-noise whooshes flood `3-12 kHz` and instantly sound tinny/synthetic.
- **Intentional silence & high crest factor:** Top commercial and creative spots leave **`8-22%` silence pockets** (e.g., pre-drop vacuums of `0.15-0.40s` before major reveals) and **`12-19 dB` crest factor** so hits punch cleanly instead of wall-to-wall mushy compression.

### A. Honest 3-Tier Audio Sourcing Hierarchy
1. **Tier 1 (Always Prefer): Real Recorded Assets.** Ask for or use the user's chosen music track, real voiceover, and real recorded foley/SFX. A ready-to-use **20-file CC0 1.0 starter kit (`1.42 MB` total)** is already bundled in `assets/audio/` and mapped in [assets/sfx-kit.example.json](../assets/sfx-kit.example.json) (`assets/audio/CREDITS.md`). For hero commercial projects, override any slot locally via `audio.sfx_library_dir` using Sonniss GDC, Freesound CC0, Mixkit, Pixabay, or 99Sounds (keep non-CC0 files outside public repos). **Never** pretend Python sine-wave beeps replace real orchestral hits, paper rips, folding fans, camera shutters, food crunches, or music tracks.
2. **Tier 2 (Glue Only): Controlled Python/FFmpeg DSP.** Use synthesis strictly for elements that are legitimately electronic/clean: sub-bass thumps (`45-95 Hz`), short low-passed air swells (`140-1050 Hz`), subtle `<40ms` UI ticks with **micro-variation (`±10-15%` pitch/pan/filter)**, sidechain ducking, EQ dips, and two-pass `loudnorm`.
3. **Tier 3 (No Suitable Real Asset? Ship Clean Stems + Cue Sheet).** When authentic music or foley is unavailable in the workspace, **do not burn cheap placeholder audio into the master.** Export `video_clean.mp4` + separate stems (`vo.wav` if present, `dsp_glue.wav`) + `audio_cue_sheet.json` (exact frame timestamps, suggested real SFX texture, mood/BPM, target LUFS) so a human editor can drop real audio in Premiere/AE/CapCut/DaVinci immediately.

### B. Three-Layer Mix Architecture (Not Just "BGM + Whoosh")
1. **Room Tone / Ambience (`-28 to -36 dBFS`):** Subtle world-matched bed (analog tape hiss, quiet night street, stage hall air, soft wind) gluing cuts together so silence feels cinematic, never digitally dead.
2. **Diegetic Foley Matched to the Metaphor:** Tie SFX to the actual visual object (35mm mechanical shutter & film advance in D1, crisp keystrokes & notification chime in E/B2, bamboo fan snap & silk swish in F3, subtle pencil/paper texture in H5/I, macro crunch/pour in H2). **Limit to 1 hero SFX per beat** to prevent muddy stacking.
3. **Music Bed + Frequency Carving:** High-pass BGM cleanly (`~30 Hz`), carve a gentle **`-2 to -4 dB` pocket around `1-4 kHz`** under voiceover or key UI clicks, and apply automatic sidechain ducking when impacts/VO fire. End cleanly on a real musical cadence (never a random mid-beat fade-out).

### C. Pre-Drop Silence & Ear-Check Gate
- **Insert breath pockets:** Cut or filter-sweep the music `0.15-0.40s` before major logo reveals, polarity flips, or beat-drop titles.
- **Vary repeated cues:** Alternate timing (`44-72ms` uneven gaps on typing) and pitch/pan across repeated pops/ticks so nothing sounds like a machine gun.
- **Check objective audio metrics before delivery:** Check `rms_dbfs`, `peak_dbfs` (never `>= -0.1 dBFS` clipping!), `crest_db`, `silence_ratio`, `band_ratio.high_gt2500`, and `cut_to_onset` sync via `scripts/analyze_motion_ref.py`.
- **Honesty rule (human taste gate):** An AI agent cannot *hear* emotional groove or vibe like a human ear. When choosing music, mood, or hero SFX, always surface a **short 5-10s audio preview or 2-3 cue options** for human approval before locking the final master.
