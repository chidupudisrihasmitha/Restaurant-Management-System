"""Non-destructive Phase 1D image & video runtime optimization pipeline.

Preserves all 15 approved master files inside frontend/public/assets/kitchen/
and writes crisp WebP derivatives + cleanly named video copy into
frontend/public/assets/kitchen/optimized/.
"""

import json
import shutil
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC_DIR = ROOT / "public" / "assets" / "kitchen"
OUT_DIR = SRC_DIR / "optimized"


def save_webp(src_path: Path, dst_path: Path, target_w: int, target_h: int, quality: int) -> dict:
    with Image.open(src_path) as im:
        im = im.convert("RGB")
        if im.size != (target_w, target_h):
            im = im.resize((target_w, target_h), Image.Resampling.LANCZOS)
        im.save(dst_path, "WEBP", quality=quality, method=6)
    return {
        "file": dst_path.name,
        "width": target_w,
        "height": target_h,
        "bytes": dst_path.stat().st_size,
    }


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    report = {"images": [], "video": None, "raw_bytes": 0, "opt_bytes": 0}

    # 1. Kitchen poster (16:9)
    poster_src = SRC_DIR / "kitchen-fire-poster.png"
    raw_sz = poster_src.stat().st_size
    report["raw_bytes"] += raw_sz
    p_lg = save_webp(poster_src, OUT_DIR / "kitchen-fire-poster.webp", 1600, 900, 82)
    p_sm = save_webp(poster_src, OUT_DIR / "kitchen-fire-poster-sm.webp", 960, 540, 78)
    report["opt_bytes"] += p_lg["bytes"] + p_sm["bytes"]
    report["images"].append({"master": poster_src.name, "raw_bytes": raw_sz, "lg": p_lg, "sm": p_sm})

    # 2. Combo photos (4:3)
    for name in ["combo-tandoor", "combo-biryani", "combo-kadhai", "combo-feast"]:
        src = SRC_DIR / f"{name}.webp"
        rs = src.stat().st_size
        report["raw_bytes"] += rs
        lg = save_webp(src, OUT_DIR / f"{name}.webp", 960, 720, 82)
        report["opt_bytes"] += lg["bytes"]
        report["images"].append({"master": src.name, "raw_bytes": rs, "lg": lg})

    # 3. Expanding dining strips (4:3)
    strip_names = [
        "strip-01-biryani",
        "strip-02-tandoor",
        "strip-03-live-fire",
        "strip-04-bread-bar",
        "strip-05-masala-chai",
        "strip-06-spice-pantry",
        "strip-07-chaat-bar",
        "strip-08-the-bar",
        "strip-09-long-tables",
    ]
    for name in strip_names:
        src = SRC_DIR / f"{name}.webp"
        rs = src.stat().st_size
        report["raw_bytes"] += rs
        lg = save_webp(src, OUT_DIR / f"{name}.webp", 1200, 900, 82)
        sm = save_webp(src, OUT_DIR / f"{name}-sm.webp", 720, 540, 78)
        report["opt_bytes"] += lg["bytes"] + sm["bytes"]
        report["images"].append({"master": src.name, "raw_bytes": rs, "lg": lg, "sm": sm})

    # 4. Kitchen video (no ffmpeg installed locally — copy cleanly without double extension)
    vid_src = SRC_DIR / "kitchen-fire-loop.mp4.mp4"
    vid_dst = OUT_DIR / "kitchen-fire-loop.mp4"
    shutil.copy2(vid_src, vid_dst)
    vs = vid_src.stat().st_size
    report["video"] = {
        "master": vid_src.name,
        "runtime": vid_dst.name,
        "bytes": vs,
        "note": "Retained original 1280x720 H.264 clip (2.72 MB); ffmpeg unavailable for re-encoding/540p mobile split.",
    }

    raw_img_mb = report["raw_bytes"] / (1024 * 1024)
    opt_img_mb = report["opt_bytes"] / (1024 * 1024)
    opt_lg_only_bytes = sum(i["lg"]["bytes"] for i in report["images"])
    opt_lg_mb = opt_lg_only_bytes / (1024 * 1024)
    savings_pct = (1 - opt_lg_only_bytes / report["raw_bytes"]) * 100
    print(f"Images raw:      {raw_img_mb:.2f} MB")
    print(f"Images lg only:  {opt_lg_mb:.2f} MB  (-{savings_pct:.1f}%)")
    print(f"Images lg + sm:  {opt_img_mb:.2f} MB")
    print(f"Video retained:  {vs / (1024 * 1024):.2f} MB ({vid_dst.name})")

    summary_path = ROOT / ".." / "tmp_frames" / "phase1d_qa" / "asset_opt_report.json"
    summary_path.parent.mkdir(parents=True, exist_ok=True)
    summary_path.write_text(json.dumps(report, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
