# Bundled CC0 1.0 SFX Library (`assets/audio/`)

All **112 audio files** in this directory (**`10.09 MB` total**) are redistributed strictly under **Creative Commons Zero (CC0 1.0 Universal, Public Domain)**.

Every file preserves natural bandwidth and native stereo/mono channels (**zero destructive low-pass filtering**, **zero mono flattening**, **zero clipping**). All **112 slots** are indexed with `sync_at_sec`, `sync_meets`, `archetypes`, and dry/near-field mixing rules in [../sfx-kit.example.json](../sfx-kit.example.json).

## Provenance (112 Files, All CC0 1.0)

### 1. `wyzowl/sfx-kit` (97 Unprocessed WAVs, `48 kHz` 16-bit PCM)
Source: [`wyzowl/sfx-kit`](https://github.com/wyzowl/sfx-kit) (`v1.0.0`, CC0 1.0). Converted only from 24-bit to 16-bit PCM WAV.

| Category | Count | Archetypes Covered |
| :--- | :---: | :--- |
| `whooshes` (`fast/medium/slow` x `soft/medium/hard`) | 8 | A, B, C, D, E, F, G, H |
| `swishes-and-zips` (`swish-soft/med/hard`, `zip-in/out`) | 5 | B, D1, D2, E, F, H |
| `swipes` (`fast-soft`, `medium-firm`) | 2 | A, B, E |
| `reverse-whooshes` (`short/medium` x `soft/strong`) | 3 | A, B, C, D, F, H |
| `risers-and-fallers` (`riser-1s/2s`, `faller-1s`) | 4 | B, C, D, F, G, H |
| `impacts` (`light/medium/deep`) | 4 | B, C, D, F, H, I |
| `cinematic-hits` (`drum-big`, `slam-big`, `metal-big`) | 3 | B3, B4, D4, F1, F3, H3, H4 |
| `booms-and-bass` (`sub-drop-short/med`, `808-short`) | 3 | B, D, F1, G, H3, H4 |
| `pops` (`small-in/out`, `medium-in`) | 3 | A, B, C, D2, D4, E |
| `appear-and-vanish` (`flip-quick`, `dissolve`, `materialise`, `poof`, `burst`) | 5 | A, B, C, D, G, I |
| `shape-changes` (`morph`, `grow`, `shrink`, `fill`) | 4 | A, B, C, G |
| `bounce-spin-zoom` (`zoom-in/out`, `bounce`, `spring`) | 4 | A, B, D2, E, G |
| `interface` (`button`, `tap`, `mouse`, `toggle`, `hover`) | 6 | A, B, C, E |
| `keyboard` (`letter-soft/med`, `return-firm`, `space-soft`) | 4 | A, B2, B4, C, D5, E |
| `data` (`chart-reveal`, `countup-short`, `bar-grow`) | 3 | B4, C, E, G |
| `digital` (`glitch-subtle/clear`, `process`, `scan`, `power-up`) | 5 | B4, D4, F1, G |
| `writing-and-drawing` (`pen-write/tick`, `marker`, `highlighter`) | 4 | B4, C, D5, I |
| `everyday-props` (`page-turn`, `splash`) | 2 | B1, C, D5, H2, I |
| `foley` (`paper/card/fabric-slide`, `glass/fabric-touch`) | 5 | A, C, D5, F3, H2, I |
| `mechanical` (`shutter-light/heavy`, `ratchet`, `lock`) | 4 | D1, H1, H5 |
| `notifications` (`success-soft/chime`, `message-in`, `error/alert-soft`) | 5 | A, B, C, E |
| `tones` (`ding-mid`, `step-1/2/3`) | 4 | A, B, C, E, G |
| `shimmers` (`short/med/long-soft`, `short-bright`) | 4 | A, B, C, F2, G |
| `logo-stings` (`minimal`, `airy`, `bright`) | 3 | A, B, C, F2, G |

### 2. `soundza/soundkit` (15 Specialty MP3s, Native Format)
Source: [`soundza/soundkit`](https://github.com/soundza/soundkit) (`LICENSE-AUDIO`, CC0 1.0). Kept as original MP3 to preserve small repo footprint (`0.63 MB` vs `7.15 MB` uncompressed WAV).

| Files | Role | Archetypes |
| :--- | :--- | :--- |
| `bamboo-swing-transition.mp3`, `bamboo-swoosh-3.mp3`, `bright-cloth-swish.mp3` | Folding bamboo fan and silk curtain swishes | F3, H1, H2, H5 |
| `camera-shutter-click.mp3`, `camera-shutter-flash.mp3` | Mechanical SLR sequence and flash reveal | D1, D2, H1, H3 |
| `airy-shimmer-riser.mp3`, `airy-sweep.mp3`, `breath-whoosh.mp3`, `reverse-reverbed-breath-whoosh.mp3` | Silky wide risers, breathy sweeps, pull-in cuts | A, B4, C, D, E, G, H |
| `cinematic-dramatic-film-riser.mp3`, `cinematic-strings-riser.mp3` | Trailer & stage orchestral tension builds | B4, F1, F2, F3, H3, H4, H5 |
| `cinematic-sub-drop.mp3`, `dubbed-sub-drop.mp3` | Wide low-end drops for climax hits | B4, D4, F1, F3, H3, H4 |
| `book-page-flip.mp3`, `clean-mouth-pop.mp3` | Authentic zine page flip and organic mouth pop | B1, B4, C, D2, D4, D5, I |

*Mono-compatibility note:* `airy-shimmer-riser.mp3` and `airy-sweep.mp3` are very wide stereo textures (`L/R corr ~0.0`); test mono playback when mastering for single-speaker phones.

## Mixing Reminder
Keep click, tap, pop, and keyboard spot cues **dry and near-field (`0%` reverb)** so they sound natural instead of echoey. Align every cue by `sync_at_sec` (`start_sec = visual_peak_sec - sync_at_sec`).

## Additional External Sources
- **More public-safe CC0 / CC-BY packs:** remaining sounds in `wyzowl/sfx-kit` (320 total), `soundza/soundkit` (225 SFX + 25 music beds), and `romainsimon/uisfx` (936 UI cues).
- **Local-only commercial/free packs (do not commit raw files to public repos):** Sonniss GDC, Mixkit, Pixabay, 99Sounds, Adobe Audition SFX. Override paths locally via `audio.sfx_library_dir` in `motion-spec.json`.
