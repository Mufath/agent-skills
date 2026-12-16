"""
Extract Lottie JSON animation data from a .lottie (dotLottie zip) archive
and report natural frame rate, duration, and ideal seamless-loop playbackRate.

Usage:
  python extract_lottie.py <input.lottie> <output.json> [target_loop_sec]
"""

import json
import sys
import zipfile
from pathlib import Path


def main() -> None:
    if len(sys.argv) < 3:
        print("Usage: python extract_lottie.py <input.lottie> <output.json> [target_loop_sec]")
        sys.exit(1)

    in_path = Path(sys.argv[1])
    out_path = Path(sys.argv[2])
    target_loop_sec = float(sys.argv[3]) if len(sys.argv) >= 4 else 6.0

    with zipfile.ZipFile(in_path, "r") as zf:
        candidates = [
            name
            for name in zf.namelist()
            if name.endswith(".json") and "manifest" not in name.lower()
        ]
        anim_entries = [n for n in candidates if "animations/" in n] or candidates
        if not anim_entries:
            raise RuntimeError(f"No animation JSON found inside {in_path}")

        chosen = anim_entries[0]
        raw = zf.read(chosen)
        data = json.loads(raw.decode("utf-8"))

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(data, separators=(",", ":")), encoding="utf-8")

    fr = float(data.get("fr", 30))
    ip = float(data.get("ip", 0))
    op = float(data.get("op", 0))
    dur = (op - ip) / max(1e-6, fr)

    print(f"Extracted: {chosen} -> {out_path}")
    print(f"Natural: fr={fr:.2f} fps | ip={ip:.1f} | op={op:.1f} | duration={dur:.3f}s")

    for loops in (1, 2, 3):
        loop_target = target_loop_sec / loops
        rate = dur / loop_target
        if 0.45 <= rate <= 1.65:
            print(
                f"  For {loops} loop(s) inside {target_loop_sec:.2f}s ({loop_target:.2f}s each): playbackRate={rate:.4f}"
            )


if __name__ == "__main__":
    main()
