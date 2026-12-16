"""
Beat-synced BGM slicer + low-passed velvet SFX synthesizer + sidechain ducker.

Usage inside a Remotion launch video project:
1. Point `BGM_SRC` to your chosen music file and `OUT_WAV` to `public/audio/soundtrack.wav`.
2. Measure `DROP_SRC_SEC` and `END_SRC_SEC` in the track, then set `START_OFFSET_SEC`
   so your hero scene reveal lands cleanly on the drop and the end card resolves on the finale.
3. Place foley events 1-2 frames before visual peaks inside `build_sfx()`.
"""

import io
import os
import shutil
import subprocess
import wave
from pathlib import Path
import numpy as np

SR = 48000
DURATION_SEC = 45.0
START_OFFSET_SEC = 0.0
BGM_SRC = Path("assets/bgm.mp3")
OUT_WAV = Path("public/audio/soundtrack.wav")

N = int(SR * DURATION_SEC)
rng = np.random.default_rng(2026)


def resolve_ffmpeg() -> str:
    env_bin = os.environ.get("FFMPEG_BIN")
    if env_bin and Path(env_bin).exists():
        return env_bin
    sys_bin = shutil.which("ffmpeg")
    if sys_bin:
        return sys_bin
    remotion_bins = list(Path("node_modules").glob("**/ffmpeg*"))
    for p in remotion_bins:
        if p.is_file() and p.name in ("ffmpeg", "ffmpeg.exe"):
            return str(p)
    raise FileNotFoundError("FFmpeg not found. Install ffmpeg or set FFMPEG_BIN.")


def decode_bgm_stereo(ffmpeg_bin: str, src: Path, start_sec: float, duration_sec: float) -> np.ndarray:
    cmd = [
        ffmpeg_bin,
        "-v",
        "error",
        "-ss",
        f"{start_sec:.3f}",
        "-i",
        str(src),
        "-t",
        f"{duration_sec:.3f}",
        "-ac",
        "2",
        "-ar",
        str(SR),
        "-f",
        "wav",
        "-acodec",
        "pcm_s16le",
        "-",
    ]
    out = subprocess.check_output(cmd)
    with wave.open(io.BytesIO(out), "rb") as w:
        raw = w.readframes(w.getnframes())
    stereo = np.frombuffer(raw, dtype=np.int16).astype(np.float64).reshape(-1, 2) / 32768.0
    if len(stereo) < N:
        stereo = np.vstack([stereo, np.zeros((N - len(stereo), 2), dtype=np.float64)])
    return stereo[:N]


def add_stereo(buf: np.ndarray, sig: np.ndarray, start_sec: float, gain: float = 1.0, pan: float = 0.0) -> None:
    i0 = int(round(start_sec * SR))
    if sig.ndim == 1:
        l_gain = gain * np.cos((pan + 1.0) * np.pi / 4.0)
        r_gain = gain * np.sin((pan + 1.0) * np.pi / 4.0)
        s = np.column_stack([sig * l_gain, sig * r_gain])
    else:
        s = sig * gain
    i1 = i0 + len(s)
    src0 = 0
    if i0 < 0:
        src0 = -i0
        i0 = 0
    if i1 > N:
        s = s[: N - i0 + src0]
        i1 = N
    if i0 < i1:
        buf[i0:i1] += s[src0 : src0 + (i1 - i0)]


def make_velvet_air(
    dur: float = 0.34,
    peak_pos: float = 0.55,
    low_hz: float = 140.0,
    high_hz: float = 1050.0,
    sub_gain: float = 0.28,
) -> np.ndarray:
    """Two-pole cascaded low-pass air swell (plush & warm, zero harsh hiss)."""
    n = int(SR * dur)
    t = np.linspace(0.0, 1.0, n)
    env = np.where(
        t < peak_pos,
        np.maximum(0.0, np.sin((t / peak_pos) * (np.pi / 2.0))) ** 2.2,
        np.maximum(0.0, np.cos(((t - peak_pos) / (1.0 - peak_pos)) * (np.pi / 2.0))) ** 2.0,
    )
    noise_l = rng.standard_normal(n)
    noise_r = rng.standard_normal(n)
    out_l = np.zeros(n)
    out_r = np.zeros(n)
    lp1_l = lp2_l = lp1_r = lp2_r = 0.0
    for i in range(n):
        cutoff = low_hz + (high_hz - low_hz) * (env[i] ** 1.2)
        alpha = min(0.55, 2.0 * np.pi * cutoff / SR)
        lp1_l += alpha * (noise_l[i] - lp1_l)
        lp2_l += alpha * (lp1_l - lp2_l)
        lp1_r += alpha * (noise_r[i] - lp1_r)
        lp2_r += alpha * (lp1_r - lp2_r)
        out_l[i] = lp2_l * env[i]
        out_r[i] = lp2_r * env[i]
    t_sec = np.arange(n) / SR
    sub = np.sin(2.0 * np.pi * (96.0 - 38.0 * t) * t_sec) * (env**2.8) * sub_gain
    stereo = np.column_stack([out_l + sub, out_r + sub])
    return stereo / (np.max(np.abs(stereo)) + 1e-9)


def make_soft_card_flick() -> np.ndarray:
    air = make_velvet_air(dur=0.26, peak_pos=0.38, low_hz=160.0, high_hz=1150.0, sub_gain=0.38)
    n = len(air)
    t = np.arange(n) / SR
    thump = np.sin(2.0 * np.pi * 145.0 * np.exp(-t * 11.0) * t) * np.exp(-t * 20.0) * 0.55
    out = air * 0.65 + np.column_stack([thump, thump])
    return out / (np.max(np.abs(out)) + 1e-9)


def make_pop(pitch: float = 640.0, dur: float = 0.085) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = (1.0 - np.exp(-t * 420.0)) * np.exp(-t * 42.0)
    freq = pitch * (0.82 + 0.42 * (1.0 - np.exp(-t * 45.0)))
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    sig = (np.sin(phase) + 0.25 * np.sin(phase * 2.0) * np.exp(-t * 60.0)) * env
    return sig / (np.max(np.abs(sig)) + 1e-9)


def make_click(pitch: float = 1950.0) -> np.ndarray:
    n = int(SR * 0.052)
    t = np.arange(n) / SR
    body = np.sin(2.0 * np.pi * pitch * t * np.exp(-t * 16.0)) * np.exp(-t * 115.0)
    snap = np.sin(2.0 * np.pi * (pitch * 2.15) * t) * np.exp(-t * 235.0) * 0.70
    tick = rng.standard_normal(n) * np.exp(-t * 380.0) * 0.22
    sig = body + snap + tick
    return sig / (np.max(np.abs(sig)) + 1e-9)


def make_key_tick(variant: float = 0.0) -> np.ndarray:
    n = int(SR * 0.034)
    t = np.arange(n) / SR
    f_click = 2650.0 + variant * 480.0
    f_thock = 450.0 + variant * 65.0
    click = (np.sin(2.0 * np.pi * f_click * t) * 0.72 + rng.standard_normal(n) * 0.25) * np.exp(-t * 195.0)
    thock = np.sin(2.0 * np.pi * f_thock * t) * np.exp(-t * 145.0) * 0.58
    sig = click + thock
    return sig / (np.max(np.abs(sig)) + 1e-9)


def make_notif_ding(base_hz: float = 880.0) -> np.ndarray:
    n = int(SR * 0.54)
    t = np.arange(n) / SR
    sig = np.zeros(n)
    for delay, f, amp in [(0.0, base_hz, 0.90), (0.088, base_hz * 1.3348, 1.0)]:
        tt = np.maximum(0.0, t - delay)
        mask = (t >= delay).astype(np.float64)
        env = np.exp(-tt * 7.8) * (1.0 - np.exp(-tt * 380.0)) * mask
        tone = (
            np.sin(2.0 * np.pi * f * tt)
            + 0.32 * np.sin(2.0 * np.pi * (f * 2.0) * tt) * np.exp(-tt * 14.0)
            + 0.12 * np.sin(2.0 * np.pi * (f * 3.0) * tt) * np.exp(-tt * 24.0)
        )
        sig += tone * env * amp
    return sig / (np.max(np.abs(sig)) + 1e-9)


def make_chime(freqs=(523.25, 659.25, 783.99), dur: float = 0.56) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    sig = np.zeros(n)
    for idx, f in enumerate(freqs):
        delay = idx * 0.036
        tt = np.maximum(0.0, t - delay)
        mask = (t >= delay).astype(np.float64)
        env = np.exp(-tt * 6.8) * (1.0 - np.exp(-tt * 280.0)) * mask
        sig += (np.sin(2.0 * np.pi * f * tt) + 0.22 * np.sin(2.0 * np.pi * f * 2.0 * tt) * np.exp(-tt * 15.0)) * env * (0.78**idx)
    return sig / (np.max(np.abs(sig)) + 1e-9)


def make_shimmer(dur: float = 3.1) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = (1.0 - np.exp(-t * 4.5)) * np.exp(-t * 0.95)
    l = np.zeros(n)
    r = np.zeros(n)
    for f, det in [(261.63, 0.35), (392.0, -0.45), (587.33, 0.6), (659.25, -0.5), (783.99, 0.4)]:
        l += np.sin(2.0 * np.pi * (f + det) * t) * 0.22
        r += np.sin(2.0 * np.pi * (f - det) * t) * 0.22
    stereo = np.column_stack([l * env, r * env])
    return stereo / (np.max(np.abs(stereo)) + 1e-9)


def apply_sidechain_duck(bgm: np.ndarray, sfx: np.ndarray) -> np.ndarray:
    mono_sfx = np.max(np.abs(sfx), axis=1)
    win = int(SR * 0.015)
    env = np.convolve(mono_sfx, np.ones(win) / win, mode="same")
    win_rel = int(SR * 0.09)
    kernel_rel = np.linspace(1.0, 0.0, win_rel)
    kernel_rel /= kernel_rel.sum()
    env = np.maximum(env, np.convolve(env, kernel_rel, mode="same"))
    duck = 1.0 - np.clip(env * 1.1, 0.0, 0.42)
    return bgm * duck[:, None]


def build_sfx(sfx: np.ndarray) -> None:
    """Populate timeline cues synced to scene transitions and UI interactions."""
    add_stereo(sfx, make_pop(460.0, 0.09), 0.08, gain=0.38)
    add_stereo(sfx, make_soft_card_flick(), 2.94, gain=0.28)
    add_stereo(sfx, make_velvet_air(), 9.60, gain=0.22)
    add_stereo(sfx, make_click(1950.0), 12.15, gain=0.66)
    add_stereo(sfx, make_notif_ding(880.0), 35.10, gain=0.70, pan=-0.2)
    add_stereo(sfx, make_shimmer(3.05), max(0.0, DURATION_SEC - 3.2), gain=0.42)


def main() -> None:
    ffmpeg_bin = resolve_ffmpeg()
    bgm = decode_bgm_stereo(ffmpeg_bin, BGM_SRC, START_OFFSET_SEC, DURATION_SEC)

    fi = int(SR * 0.25)
    fo = int(SR * 0.50)
    bgm[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    bgm[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]

    # Example bed curve: full intro transitioning down to 0.52 after the drop at 9.90s
    gain_curve = np.ones(N, dtype=np.float64) * 0.52
    drop_ramp_start = int(SR * 9.10)
    drop_ramp_end = int(SR * 9.90)
    gain_curve[:drop_ramp_start] = 0.95
    gain_curve[drop_ramp_start:drop_ramp_end] = np.linspace(0.95, 0.52, drop_ramp_end - drop_ramp_start)
    bgm_bed = bgm * gain_curve[:, None]

    sfx = np.zeros_like(bgm_bed)
    build_sfx(sfx)

    ducked_bgm = apply_sidechain_duck(bgm_bed, sfx)
    combined = ducked_bgm + sfx

    rms = np.sqrt(np.mean(combined**2) + 1e-12)
    target_rms = 10 ** (-14.5 / 20.0)
    combined *= min(1.55, target_rms / rms)
    ceiling = 0.891
    combined = ceiling * np.tanh(combined / ceiling)

    tail = int(SR * 0.09)
    combined[-tail:] *= np.linspace(1.0, 0.0, tail)[:, None]

    pcm = np.clip(combined * 32767.0, -32768, 32767).astype(np.int16)
    OUT_WAV.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT_WAV), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())

    peak_db = 20.0 * np.log10(np.max(np.abs(combined)) + 1e-12)
    rms_db = 20.0 * np.log10(np.sqrt(np.mean(combined**2)) + 1e-12)
    sfx_rms = 20.0 * np.log10(np.sqrt(np.mean(sfx**2)) + 1e-12)
    bgm_rms = 20.0 * np.log10(np.sqrt(np.mean(ducked_bgm**2)) + 1e-12)
    print(
        f"Wrote {OUT_WAV} | Dur: {DURATION_SEC:.2f}s | Master RMS: {rms_db:.2f} dBFS | Peak: {peak_db:.2f} dBFS | BGM: {bgm_rms:.2f} dB | SFX: {sfx_rms:.2f} dB"
    )


if __name__ == "__main__":
    main()
