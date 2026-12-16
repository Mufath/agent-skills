# Broadcast Audio Design & Synthesis (`build_audio.py`)

Sound drives half of how polished a launch video feels. Generic loud white-noise whooshes ruin soft craft/productivity videos — design custom velvet transitions synced cleanly to the music grid.

---

## 1. Music-First Beat & Drop Choreography

Before sizing visual scenes:
1. Listen/inspect the chosen soundtrack (`MP3`/`WAV`) and find:
   - **Track BPM** and exact bar length (`240 / BPM` seconds per 4-beat bar).
   - **Build-up & Drop timestamp (`DROP_SRC_SEC`)** — where the main beat/percussion blooms cleanly.
   - **Natural musical resolve (`END_SRC_SEC`)** — a real cadence/chord decay rather than chopping mid-beat with a jarring volume fade.
2. Solve `START_OFFSET_SEC`:
   If your Hook (`S1`) + Title Riser (`S2`) span e.g. `9.90s`, then pick:
   `START_OFFSET_SEC = DROP_SRC_SEC - 9.90`
   Now **S3 Living Hero hits dead-on the musical drop (`f594 @ 60fps`)**, and check that `START_OFFSET_SEC + TOTAL_DURATION` lands right on the track's natural ending!
3. Automate the music bed gently:
   - Keep intro airy or warm (`0.90–0.98` gain) if the chosen track slice is already a soft intro; taper smoothly (`~0.8s` ramp) down to `~0.50–0.58` once full percussion/chords enter so SFX remain crisp.
   - Add smooth `0.25s` fade-in and `0.50s` fade-out tails at clip boundaries to guarantee zero clicks.

---

## 2. Tactile DSP Sound Palette (Zero Harsh Whoosh Hiss)

Use `scripts/audio_kit_template.py` (Python + NumPy + FFmpeg) to synthesize deterministic, ultra-clean stereo SFX:

1. **Velvet Low-Passed Air Swells (`make_velvet_air`):**
   - Pass dual-channel Gaussian noise through a **two-pole cascaded low-pass filter** whose cutoff opens/closes smoothly with the swell envelope (`140 Hz -> 1050 Hz` instead of bright full-spectrum white noise!).
   - Layer a soft pitched sub-sine glide (`96 Hz -> 58 Hz`, gain ~`0.28`) underneath so whip pans and transitions feel plush like Apple Keynote transitions, never abrasive.
2. **Soft Paper Card Flick (`make_soft_card_flick`):**
   - Short (`0.26s`) velvet air tail peaked slightly early (`0.38`) + muted pitch-dropping thump (`145 Hz` decaying rapidly). Ideal for swiping cards or dismissing old UI.
3. **Organic Pops (`make_pop`):**
   - Clean upward-pitched sine fundamental (`460–920 Hz`) + gentle 2nd harmonic (`0.25x`) decaying fast (`0.06–0.09s`) — pan slightly left/right (`pan = -0.35..+0.35`) when cards or chips pop in spatially.
4. **Crisp UI Clicks (`make_click`):**
   - High body pitch-drop (`1850–2100 Hz`) + crisp harmonic snap (`2.15x`) + micro 5ms transient noise burst. Place **exactly 1 frame before or ON the press ripple peak**.
5. **Natural Mechanical Keystroke Bursts (`make_key_tick`) & Scramble Ticks (`make_scramble_tick`):**
   - Vary cutoff pitch & stereo pan per keystroke (`variant = (k % 5) / 5 - 0.5`) and alternate micro-gaps (`44ms` vs `72ms`) so typing sequences sound human rather than robotic machine-gun loops.
6. **Notification & Outcome Chimes (`make_chime`, `make_pwa_notif_ding`):**
   - Arpeggiated major triads (`523.25 / 659.25 / 783.99 Hz` staggered `36ms`) for confirmations; bright fourth/fifth twin-tone `ding` (`1.3348x` ratio spaced `88ms`) for push notifications.
7. **Warm Detuned Shimmer (`make_shimmer`):**
   - Slow detuned L/R chord (`C4, G4, D5, E5, G5` shifted `±0.4–0.6 Hz` stereo) blooming smoothly behind the final End Card.

---

## 3. Timing, Sidechain Ducking & Mastering

- **Lead impacts by 1–2 frames (`~16–33ms`):** Placing clicks, whooshes, and pops 1–2 frames slightly ahead of visual settle makes cuts feel razor-synced (audio slightly behind the visual feels sluggish).
- **Automatic Sidechain Ducking (`apply_sidechain_duck`):**
  - Compute stereo peak envelope of the `sfx` bus, smooth attack (`15ms`) + decay (`90ms`), and automatically attenuate `bgm_bed` up to `~42%` (`-4.7 dB`) whenever SFX or chimes speak — zero manual volume keyframing needed!
- **Soft Limiter + Target RMS:**
  - Normalize combined stereo mix toward **`-14.5 dBFS` integrated RMS** (capping automatic gain boost at `1.55x` so quiet sections aren't over-pumped) and apply soft `tanh` saturation against a **`0.891` (`-1.0 dBFS`) peak ceiling** so nothing ever clips cleanly.
  - Fade final `90ms` to silence and verify printed terminal stats (`Master RMS`, `Peak`, `BGM`, `SFX` balance) before rendering final `.mp4`.
