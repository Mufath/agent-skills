#!/usr/bin/env python3
"""
Motion Craft reference analyzer & post-render QA CLI.

Extracts objective motion, color, cut, continuity (visual carry), and audio/beat
metrics from one video file or a directory of MP4/MOV/MKV files, and renders:
  - sheets/<slug>_sheet.jpg   labeled overview contact sheet
  - strips/<slug>_strip.jpg   high-density fast-transition motion strips
  - plots/<slug>_plot.png     color ribbon + motion energy + audio envelope plot
  - metrics.json              full quantitative report

Handles malformed mobile/social AAC headers (e.g. LFE+LFE2) automatically.
Requires: ffmpeg, ffprobe, Python 3.10+ (opencv-python, numpy, scipy, Pillow).
"""

import argparse
import json
import math
import os
import re
import subprocess
import wave
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import signal

VIDEO_EXTS = {".mp4", ".mov", ".mkv", ".webm", ".m4v"}


def slugify(name: str) -> str:
    base = re.sub(r"\.[^.]+$", "", name)
    return re.sub(r"[^a-zA-Z0-9]+", "_", base).strip("_").lower() or "video"


def get_font(size: int = 14):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        "/System/Library/Fonts/Menlo.ttc",
        r"C:\Windows\Fonts\consola.ttf",
        r"C:\Windows\Fonts\arial.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                pass
    return ImageFont.load_default()


def ffprobe_info(video_path: Path) -> dict:
    cmd = [
        "ffprobe", "-v", "error", "-print_format", "json",
        "-show_format", "-show_streams", str(video_path),
    ]
    out = subprocess.check_output(cmd, text=True, errors="replace")
    return json.loads(out)


def extract_audio_wav(video_path: Path, wav_path: Path, sr: int = 48000, channels: int = 2) -> bool:
    """Decode audio to WAV with fallback overrides for quirky mobile channel tags."""
    if channels == 2:
        attempts = [
            [],
            ["-af", "pan=stereo|c0=c0|c1=c1"],
            ["-af", "pan=mono|c0=c0", "-ac", "1"],
            ["-ch_layout", "stereo"],
        ]
    else:
        attempts = [
            [],
            ["-af", "pan=mono|c0=c0"],
            ["-ch_layout", "stereo"],
        ]
    for extra in attempts:
        cmd = [
            "ffmpeg", "-y", "-v", "error", "-i", str(video_path),
            "-vn", *extra, "-ac", str(channels), "-ar", str(sr), "-f", "wav", str(wav_path),
        ]
        # Respect explicit mono fallback in attempt #3
        if "-ac" in extra:
            cmd = [
                "ffmpeg", "-y", "-v", "error", "-i", str(video_path),
                "-vn", *extra, "-ar", str(sr), "-f", "wav", str(wav_path),
            ]
        res = subprocess.run(cmd, capture_output=True)
        if res.returncode == 0 and wav_path.exists() and wav_path.stat().st_size > 1000:
            return True
    return False


def analyze_audio(wav_path: Path) -> dict:
    with wave.open(str(wav_path), "rb") as wf:
        raw = wf.readframes(wf.getnframes())
        ch = wf.getnchannels()
        sr = wf.getframerate()
        pcm = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0

    if ch >= 2:
        st = pcm.reshape(-1, ch)[:, :2]
        left, right = st[:, 0], st[:, 1]
        data = 0.5 * (left + right)
        side = 0.5 * (left - right)
        mid_rms = float(np.sqrt(np.mean(data ** 2) + 1e-12))
        side_rms = float(np.sqrt(np.mean(side ** 2) + 1e-12))
        lr_corr = float(np.corrcoef(left, right)[0, 1]) if (np.std(left) > 1e-6 and np.std(right) > 1e-6) else 1.0
        side_over_mid_db = round(20.0 * math.log10((side_rms + 1e-12) / (mid_rms + 1e-12)), 2)
    else:
        data = pcm
        lr_corr = 1.0
        side_over_mid_db = None

    if data.size < sr * 0.2:
        return {"present": False}

    rms = float(np.sqrt(np.mean(data ** 2) + 1e-12))
    peak = float(np.max(np.abs(data)) + 1e-12)
    rms_db = 20.0 * math.log10(rms)
    peak_db = 20.0 * math.log10(peak)

    hop = max(256, int(round(sr * 0.016)))
    n_fft = max(1024, 1 << int(math.ceil(math.log2(hop * 2))))
    freqs, times, zxx = signal.stft(data, fs=sr, nperseg=n_fft, noverlap=n_fft - hop)
    mag = np.abs(zxx)
    pwr = mag ** 2

    # True integrated band energy (sum over FFT bins, NEVER mean which biases by bin count)
    tot_e = float(np.sum(pwr)) + 1e-12
    sub_bass_e = float(np.sum(pwr[freqs < 250]))
    mid_e = float(np.sum(pwr[(freqs >= 250) & (freqs < 2500)]))
    pres_e = float(np.sum(pwr[(freqs >= 2500) & (freqs < 8000)]))
    air_e = float(np.sum(pwr[freqs >= 8000]))
    high_e = pres_e + air_e

    frame_energy = np.sqrt(np.sum(pwr, axis=0) + 1e-12)
    silence_ratio = float(np.mean(frame_energy < (np.max(frame_energy) * 0.05)))
    active_mask = frame_energy > (np.max(frame_energy) * 0.05)
    centroid = np.sum(freqs[:, None] * mag, axis=0) / (np.sum(mag, axis=0) + 1e-12)
    spec_cum = np.cumsum(np.sum(pwr, axis=1)) / tot_e
    rolloff85_hz = float(freqs[min(len(freqs) - 1, int(np.searchsorted(spec_cum, 0.85)))])
    rolloff95_hz = float(freqs[min(len(freqs) - 1, int(np.searchsorted(spec_cum, 0.95)))])

    log_mag = np.log1p(mag * 10.0)
    flux = np.maximum(0.0, np.diff(log_mag, axis=1, prepend=log_mag[:, :1]))
    onset_env = np.mean(flux, axis=0)
    onset_norm = onset_env / (np.max(onset_env) + 1e-12)
    onset_smooth = np.convolve(onset_norm, np.ones(3) / 3.0, mode="same")

    hop_sec = hop / sr
    min_dist = max(1, int(0.14 / hop_sec))
    peaks, _ = signal.find_peaks(onset_smooth, height=0.22, prominence=0.10, distance=min_dist)
    onset_times = [round(float(times[p]), 3) for p in peaks]

    ac = signal.correlate(onset_smooth - np.mean(onset_smooth), onset_smooth - np.mean(onset_smooth), mode="full")
    ac = ac[len(ac) // 2:]
    lag_min = int((60.0 / 180.0) / hop_sec)
    lag_max = min(len(ac) - 1, int((60.0 / 70.0) / hop_sec))
    bpm = None
    bpm_conf = 0.0
    if lag_max > lag_min + 2:
        sub = ac[lag_min:lag_max]
        best_lag = int(np.argmax(sub)) + lag_min
        bpm = round(60.0 / (best_lag * hop_sec), 1)
        bpm_conf = round(float(ac[best_lag] / (ac[0] + 1e-12)), 3)

    win = max(1, int(0.4 / hop_sec))
    e_smooth = np.convolve(frame_energy, np.ones(win) / win, mode="same")
    step = max(1, int(0.5 / hop_sec))
    jump = np.zeros_like(e_smooth)
    if len(e_smooth) > step:
        jump[step:] = e_smooth[step:] - e_smooth[:-step]
    drop_time = round(float(times[int(np.argmax(jump))]), 2) if len(times) else 0.0

    plot_n = min(600, len(times))
    p_idx = np.linspace(0, len(times) - 1, plot_n).astype(int)

    return {
        "present": True,
        "sample_rate": sr,
        "channels": ch,
        "duration_sec": round(len(data) / sr, 3),
        "rms_dbfs": round(rms_db, 2),
        "peak_dbfs": round(peak_db, 2),
        "crest_db": round(peak_db - rms_db, 2),
        "silence_ratio": round(silence_ratio, 3),
        "lr_correlation": round(lr_corr, 4),
        "side_over_mid_db": side_over_mid_db,
        "mean_centroid_hz": round(float(np.mean(centroid)), 1),
        "active_median_centroid_hz": round(float(np.median(centroid[active_mask])), 1) if np.any(active_mask) else 0.0,
        "rolloff85_hz": round(rolloff85_hz, 1),
        "rolloff95_hz": round(rolloff95_hz, 1),
        "band_ratio": {
            "low_lt250": round(sub_bass_e / tot_e, 3),
            "mid_250_2500": round(mid_e / tot_e, 3),
            "presence_2500_8000": round(pres_e / tot_e, 3),
            "air_gt8000": round(air_e / tot_e, 3),
            "high_gt2500": round(high_e / tot_e, 3),
        },
        "estimated_bpm": bpm,
        "bpm_confidence": bpm_conf,
        "onset_count": len(onset_times),
        "onsets_per_sec": round(len(onset_times) / max(0.1, len(data) / sr), 2),
        "onset_times": onset_times[:250],
        "biggest_energy_rise_sec": drop_time,
        "_t": times[p_idx].tolist(),
        "_energy": (e_smooth[p_idx] / (np.max(e_smooth) + 1e-12)).tolist(),
        "_onset": onset_smooth[p_idx].tolist(),
    }


def extract_palette(pixels_rgb: np.ndarray, k: int = 7) -> list:
    if pixels_rgb.shape[0] < k:
        return []
    sample = pixels_rgb
    if sample.shape[0] > 40000:
        rng = np.random.default_rng(42)
        sample = sample[rng.choice(sample.shape[0], 40000, replace=False)]
    criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 15, 1.0)
    _, labels, centers = cv2.kmeans(sample.astype(np.float32), k, None, criteria, 3, cv2.KMEANS_PP_CENTERS)
    counts = np.bincount(labels.flatten(), minlength=k)
    order = np.argsort(-counts)
    total = float(np.sum(counts))
    out = []
    for i in order:
        r, g, b = [int(round(max(0, min(255, v)))) for v in centers[i]]
        out.append({"hex": f"#{r:02X}{g:02X}{b:02X}", "pct": round(float(counts[i]) / total * 100, 1)})
    return out


def compute_carry_score(prev_gray: np.ndarray, cur_gray: np.ndarray) -> float:
    """
    Lightweight proxy for visual continuity (0=total hard reset, 1=strong carried structure).
    Combines normalized edge overlap with coarse luminance correlation.
    """
    e1 = cv2.Canny(prev_gray, 50, 140) > 0
    e2 = cv2.Canny(cur_gray, 50, 140) > 0
    union = float(np.sum(e1 | e2))
    edge_iou = float(np.sum(e1 & e2)) / union if union > 0 else 1.0

    g1 = prev_gray.astype(np.float32).flatten()
    g2 = cur_gray.astype(np.float32).flatten()
    s1, s2 = np.std(g1), np.std(g2)
    corr = float(np.corrcoef(g1, g2)[0, 1]) if (s1 > 1e-3 and s2 > 1e-3) else (1.0 if abs(np.mean(g1) - np.mean(g2)) < 8 else 0.0)
    corr_01 = max(0.0, min(1.0, (corr + 1.0) * 0.5))
    return round(0.55 * edge_iou + 0.45 * corr_01, 3)


def analyze_video_frames(video_path: Path) -> dict:
    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise RuntimeError(f"Cannot open video: {video_path}")

    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 0)
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 0)

    aw = 160
    ah = max(80, int(round(160 * h / max(1, w))))

    prev_gray = None
    prev_hist = None
    diffs, hdiffs, lumas, sats, frame_times = [], [], [], [], []
    palette_samples, row_colors, grays_at_idx = [], [], {}

    idx = 0
    while True:
        ret, frame = cap.read()
        if not ret:
            break
        small = cv2.resize(frame, (aw, ah), interpolation=cv2.INTER_AREA)
        gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
        hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)
        hist = cv2.calcHist([hsv], [0, 1], None, [16, 8], [0, 180, 0, 256])
        cv2.normalize(hist, hist)

        if prev_gray is not None:
            ad = float(np.mean(np.abs(gray.astype(np.float32) - prev_gray.astype(np.float32)))) / 255.0
            hd = float(cv2.compareHist(prev_hist, hist, cv2.HISTCMP_BHATTACHARYYA))
        else:
            ad, hd = 0.0, 0.0

        diffs.append(ad)
        hdiffs.append(hd)
        lumas.append(float(np.mean(gray)) / 255.0)
        sats.append(float(np.mean(hsv[:, :, 1])) / 255.0)
        frame_times.append(idx / fps)

        if idx % max(1, int(round(fps * 0.5))) == 0:
            rgb = cv2.cvtColor(small, cv2.COLOR_BGR2RGB)
            palette_samples.append(rgb[::2, ::2].reshape(-1, 3))
            row_colors.append(tuple(int(x) for x in np.median(rgb.reshape(-1, 3), axis=0)))
        else:
            row_colors.append(row_colors[-1] if row_colors else (128, 128, 128))

        # Keep sparse grayscale frames (~6Hz) for boundary carry scoring
        if idx % max(1, int(round(fps / 6.0))) == 0:
            grays_at_idx[idx] = gray

        prev_gray = gray
        prev_hist = hist
        idx += 1

    cap.release()
    n_frames = idx
    dur = n_frames / fps if fps > 0 else 0.0

    diffs_arr = np.array(diffs)
    hdiffs_arr = np.array(hdiffs)
    lumas_arr = np.array(lumas)
    sats_arr = np.array(sats)

    cut_score = diffs_arr * 1.5 + hdiffs_arr * 0.7
    med = float(np.median(cut_score))
    mad = float(np.median(np.abs(cut_score - med))) + 1e-4
    cut_thresh = max(0.32, med + 5.5 * mad)
    min_cut_dist = max(4, int(round(fps * 0.25)))
    c1, _ = signal.find_peaks(cut_score, height=cut_thresh, distance=min_cut_dist)
    c2, _ = signal.find_peaks(hdiffs_arr, height=0.42, distance=min_cut_dist)
    merged_cuts = []
    for c in sorted(set(c1.tolist() + c2.tolist())):
        if not merged_cuts or (c - merged_cuts[-1]) >= min_cut_dist:
            merged_cuts.append(c)
    cut_times = [round(c / fps, 3) for c in merged_cuts]

    # Visual carry proxy around each detected cut (±0.25s)
    carry_scores = []
    if grays_at_idx and merged_cuts:
        keys = sorted(grays_at_idx.keys())
        win_f = max(2, int(round(fps * 0.25)))
        for c in merged_cuts:
            before = [k for k in keys if k <= c - win_f]
            after = [k for k in keys if k >= c + win_f]
            if before and after:
                carry_scores.append(compute_carry_score(grays_at_idx[before[-1]], grays_at_idx[after[0]]))

    motion_thresh = max(0.06, float(np.percentile(diffs_arr, 88)))
    burst_peaks, _ = signal.find_peaks(diffs_arr, height=motion_thresh, distance=max(3, int(round(fps * 0.35))))
    burst_times = [round(b / fps, 3) for b in burst_peaks]
    top_bursts = sorted(burst_peaks.tolist(), key=lambda i: diffs_arr[i], reverse=True)[:4]
    if not top_bursts and n_frames > 10:
        top_bursts = [int(np.argmax(diffs_arr))]

    boundaries = [0.0] + cut_times + [dur]
    shot_lens = [round(boundaries[i + 1] - boundaries[i], 2) for i in range(len(boundaries) - 1) if boundaries[i + 1] - boundaries[i] > 0.05]

    all_pix = np.vstack(palette_samples) if palette_samples else np.zeros((10, 3), dtype=np.uint8)
    first_move = int(np.argmax(diffs_arr > 0.015)) if np.any(diffs_arr > 0.015) else 0

    return {
        "fps": round(fps, 3),
        "frames": n_frames,
        "duration_sec": round(dur, 3),
        "width": w,
        "height": h,
        "aspect": round(w / max(1, h), 3),
        "first_motion_sec": round(first_move / fps, 3),
        "mean_motion": round(float(np.mean(diffs_arr)), 4),
        "median_motion": round(float(np.median(diffs_arr)), 4),
        "p95_motion": round(float(np.percentile(diffs_arr, 95)), 4),
        "hold_ratio_lt008": round(float(np.mean(diffs_arr < 0.008)), 3),
        "subtle_ratio": round(float(np.mean((diffs_arr >= 0.008) & (diffs_arr < 0.04))), 3),
        "active_ratio": round(float(np.mean((diffs_arr >= 0.04) & (diffs_arr < 0.12))), 3),
        "burst_ratio_gt12": round(float(np.mean(diffs_arr >= 0.12)), 3),
        "mean_luma": round(float(np.mean(lumas_arr)), 3),
        "mean_saturation": round(float(np.mean(sats_arr)), 3),
        "cut_count": len(cut_times),
        "cuts_per_10s": round(len(cut_times) / max(0.1, dur) * 10.0, 2),
        "cut_times": cut_times,
        "avg_shot_len_sec": round(float(np.mean(shot_lens)) if shot_lens else dur, 2),
        "mean_visual_carry_proxy": round(float(np.mean(carry_scores)), 3) if carry_scores else None,
        "burst_times": burst_times[:40],
        "palette": extract_palette(all_pix, k=7),
        "_top_burst_frames": sorted(top_bursts),
        "_t": frame_times,
        "_diffs": diffs_arr.tolist(),
        "_row_colors": row_colors,
    }


def make_contact_sheet(video_path: Path, out_path: Path, fps: float, n_frames: int, cols: int = 5, title: str = ""):
    cap = cv2.VideoCapture(str(video_path))
    dur = n_frames / max(0.001, fps)
    tile_count = 20 if dur <= 10 else (25 if dur <= 22 else (30 if dur <= 36 else 35))
    rows = math.ceil(tile_count / cols)
    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    tw = 320
    th = max(140, min(360, int(round(tw * h / max(1, w)))))
    if th == 360:
        tw = max(160, int(round(th * w / max(1, h))))

    pad, header_h, label_h = 8, 34, 20
    sheet = Image.new("RGB", (pad + cols * (tw + pad), header_h + pad + rows * (th + label_h + pad)), (18, 18, 22))
    draw = ImageDraw.Draw(sheet)
    font, tfont = get_font(13), get_font(15)
    draw.text((pad, 8), title, fill=(240, 240, 245), font=tfont)

    indices = np.linspace(0, max(0, n_frames - 2), tile_count).astype(int)
    for i, fidx in enumerate(indices):
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(fidx))
        ok, frame = cap.read()
        if not ok:
            continue
        im = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)).resize((tw, th), Image.Resampling.LANCZOS)
        x = pad + (i % cols) * (tw + pad)
        y = header_h + pad + (i // cols) * (th + label_h + pad)
        sheet.paste(im, (x, y))
        draw.text((x + 2, y + th + 2), f"{fidx / fps:05.2f}s (f{fidx})", fill=(195, 200, 212), font=font)

    cap.release()
    sheet.save(out_path, quality=88)


def make_motion_strip(video_path: Path, out_path: Path, fps: float, n_frames: int, centers: list, title: str = ""):
    if not centers:
        return
    cap = cv2.VideoCapture(str(video_path))
    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    tw = 210
    th = max(100, min(250, int(round(tw * h / max(1, w)))))
    if th == 250:
        tw = max(110, int(round(th * w / max(1, h))))

    step = max(2, int(round(fps / 15.0)))
    n_seq = 8
    selected = centers[:3]
    pad, header_h, rlabel_h = 6, 30, 18
    sheet = Image.new(
        "RGB",
        (pad + n_seq * (tw + pad), header_h + pad + len(selected) * (th + rlabel_h + 16 + pad)),
        (14, 14, 18),
    )
    draw = ImageDraw.Draw(sheet)
    font, tfont = get_font(12), get_font(14)
    draw.text((pad, 6), f"{title} | Transition Strips (step={step}f / {step / fps * 1000:.0f}ms)", fill=(240, 240, 245), font=tfont)

    for ri, center in enumerate(selected):
        start_f = max(0, center - (n_seq // 2) * step)
        y = header_h + pad + ri * (th + rlabel_h + 16 + pad)
        draw.text((pad, y), f"Burst #{ri + 1} around {center / fps:.2f}s (f{center})", fill=(255, 200, 120), font=font)
        for j in range(n_seq):
            fidx = min(n_frames - 1, start_f + j * step)
            cap.set(cv2.CAP_PROP_POS_FRAMES, int(fidx))
            ok, frame = cap.read()
            if not ok:
                continue
            im = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)).resize((tw, th), Image.Resampling.LANCZOS)
            x = pad + j * (tw + pad)
            sheet.paste(im, (x, y + rlabel_h))
            draw.text((x + 2, y + rlabel_h + th + 1), f"{fidx / fps:.2f}s", fill=(180, 185, 200), font=font)

    cap.release()
    sheet.save(out_path, quality=88)


def make_timeline_plot(out_path: Path, vinfo: dict, ainfo: dict, title: str):
    W, H = 1280, 420
    img = Image.new("RGB", (W, H), (16, 18, 22))
    draw = ImageDraw.Draw(img)
    font, tfont = get_font(12), get_font(14)
    ml, mr = 58, 24
    pw = W - ml - mr
    dur = max(0.1, vinfo["duration_sec"])

    draw.text(
        (ml, 10),
        f"{title} | {dur:.2f}s | {vinfo['width']}x{vinfo['height']}@{vinfo['fps']}fps | Cuts:{vinfo['cut_count']} | BPM~:{ainfo.get('estimated_bpm')}",
        fill=(240, 242, 248),
        font=tfont,
    )

    colors = vinfo["_row_colors"]
    if colors:
        for px in range(pw):
            ci = min(len(colors) - 1, int(px / pw * len(colors)))
            draw.line([(ml + px, 44), (ml + px, 70)], fill=colors[ci])
    draw.text((8, 50), "Color", fill=(170, 175, 190), font=font)

    vy0, vy1 = 88, 218
    draw.rectangle([ml, vy0, W - mr, vy1], fill=(24, 27, 34), outline=(55, 60, 72))
    draw.text((6, vy0 + 4), "Motion", fill=(120, 200, 255), font=font)
    diffs = np.array(vinfo["_diffs"])
    times = np.array(vinfo["_t"])
    dmax = max(0.15, float(np.percentile(diffs, 99.5)) * 1.15)
    pts = [
        (ml + int(times[i] / dur * pw), vy1 - int(min(1.0, diffs[i] / dmax) * (vy1 - vy0 - 8)) - 4)
        for i in range(0, len(diffs), max(1, len(diffs) // pw))
    ]
    if len(pts) > 1:
        draw.line(pts, fill=(90, 195, 255), width=2)
    for ct in vinfo["cut_times"]:
        x = ml + int(ct / dur * pw)
        draw.line([(x, vy0), (x, vy1)], fill=(255, 95, 95), width=2)

    ay0, ay1 = 238, 368
    draw.rectangle([ml, ay0, W - mr, ay1], fill=(24, 27, 34), outline=(55, 60, 72))
    draw.text((6, ay0 + 4), "Audio", fill=(140, 235, 165), font=font)
    if ainfo.get("present"):
        at, ae, ao = ainfo["_t"], ainfo["_energy"], ainfo["_onset"]
        apts = [(ml + int(at[i] / dur * pw), ay1 - int(ae[i] * (ay1 - ay0 - 8)) - 4) for i in range(len(at))]
        opts = [(ml + int(at[i] / dur * pw), ay1 - int(ao[i] * (ay1 - ay0 - 8)) - 4) for i in range(len(at))]
        if len(apts) > 1:
            draw.line(apts, fill=(110, 225, 150), width=2)
        if len(opts) > 1:
            draw.line(opts, fill=(255, 210, 95), width=1)
        for ot in ainfo["onset_times"]:
            x = ml + int(ot / dur * pw)
            draw.line([(x, ay1 - 12), (x, ay1)], fill=(255, 200, 70), width=1)

    step_s = 1 if dur <= 12 else (2 if dur <= 28 else 5)
    t_tick = 0
    while t_tick <= dur:
        x = ml + int(t_tick / dur * pw)
        draw.line([(x, 368), (x, 374)], fill=(150, 155, 170))
        draw.text((x - 8, 376), f"{t_tick}s", fill=(175, 180, 195), font=font)
        t_tick += step_s

    sx = ml
    for sw in vinfo["palette"][:7]:
        hx = sw["hex"]
        rgb = (int(hx[1:3], 16), int(hx[3:5], 16), int(hx[5:7], 16))
        draw.rectangle([sx, 398, sx + 22, 412], fill=rgb, outline=(100, 105, 120))
        draw.text((sx + 26, 398), f"{hx} {sw['pct']:.0f}%", fill=(205, 210, 222), font=font)
        sx += 135

    img.save(out_path)


def sync_rate(events: list, onsets: list, tol_sec: float = 0.12):
    if not events or not onsets:
        return None
    arr = np.array(onsets)
    return round(sum(1 for t in events if np.min(np.abs(arr - t)) <= tol_sec) / len(events), 3)


def main():
    parser = argparse.ArgumentParser(description="Analyze motion graphics videos/renders for craft metrics and QA sheets.")
    parser.add_argument("target", help="Path to a video file or folder containing videos")
    parser.add_argument("--out", default="./motion_qa", help="Output directory (default: ./motion_qa)")
    parser.add_argument("--tol-ms", type=int, default=120, help="Audio onset sync tolerance in ms (default: 120)")
    args = parser.parse_args()

    target = Path(args.target)
    out_dir = Path(args.out)
    for sub in ("sheets", "strips", "plots", "audio"):
        (out_dir / sub).mkdir(parents=True, exist_ok=True)

    if target.is_file():
        videos = [target]
    elif target.is_dir():
        videos = sorted(p for p in target.rglob("*") if p.suffix.lower() in VIDEO_EXTS)
    else:
        raise FileNotFoundError(f"Target not found: {target}")

    results = []
    tol_sec = args.tol_ms / 1000.0
    for vp in videos:
        slug = slugify(str(vp.name if target.is_file() else vp.relative_to(target)))
        print(f"Analyzing [{slug}] {vp} ...")
        probe = ffprobe_info(vp)
        wav_path = out_dir / "audio" / f"{slug}.wav"
        has_audio = extract_audio_wav(vp, wav_path)
        ainfo = analyze_audio(wav_path) if has_audio else {"present": False}
        vinfo = analyze_video_frames(vp)

        cut_sync = sync_rate(vinfo["cut_times"], ainfo.get("onset_times", []), tol_sec)
        burst_sync = sync_rate(vinfo["burst_times"], ainfo.get("onset_times", []), tol_sec)

        label = f"{vp.name} ({vinfo['duration_sec']:.2f}s, {vinfo['width']}x{vinfo['height']}@{vinfo['fps']}fps)"
        make_contact_sheet(vp, out_dir / "sheets" / f"{slug}_sheet.jpg", vinfo["fps"], vinfo["frames"], title=label)
        make_motion_strip(vp, out_dir / "strips" / f"{slug}_strip.jpg", vinfo["fps"], vinfo["frames"], vinfo["_top_burst_frames"], title=vp.name)
        make_timeline_plot(out_dir / "plots" / f"{slug}_plot.png", vinfo, ainfo, title=vp.name)

        results.append({
            "file": vp.name,
            "slug": slug,
            "size_mb": round(vp.stat().st_size / (1024 * 1024), 2),
            "format_name": probe.get("format", {}).get("format_name"),
            "video": {k: v for k, v in vinfo.items() if not k.startswith("_")},
            "audio": {k: v for k, v in ainfo.items() if not k.startswith("_")},
            "sync": {
                "tolerance_ms": args.tol_ms,
                "cut_to_onset": cut_sync,
                "burst_to_onset": burst_sync,
            },
        })

    out_json = out_dir / "metrics.json"
    out_json.write_text(json.dumps(results, indent=2), encoding="utf-8")
    print(f"Done! Analyzed {len(results)} file(s). Report saved to {out_json}")


if __name__ == "__main__":
    main()
