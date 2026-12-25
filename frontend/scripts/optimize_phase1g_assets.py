"""Non-destructive Phase 1G Fire & Steam asset optimization pipeline.

Reads the 4 approved masters from frontend/public/assets/fire stream/ (preserving
all originals untouched) and outputs crisp responsive WebP posters + cleanly named
runtime MP4 copies into frontend/public/assets/fire-steam/optimized/.
"""

import shutil
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC_DIR = ROOT / "public" / "assets" / "fire stream"
OUT_DIR = ROOT / "public" / "assets" / "fire-steam" / "optimized"


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    raw_img = lg_img = sm_img = 0

    for stem in ["fire-poster", "steam-poster"]:
        src = SRC_DIR / f"{stem}.png"
        rs = src.stat().st_size
        raw_img += rs
        with Image.open(src) as im:
            rgb = im.convert("RGB")
            lg = rgb.resize((1600, 900), Image.Resampling.LANCZOS)
            lg_path = OUT_DIR / f"{stem}.webp"
            lg.save(lg_path, "WEBP", quality=82, method=6)
            sm = rgb.resize((960, 540), Image.Resampling.LANCZOS)
            sm_path = OUT_DIR / f"{stem}-sm.webp"
            sm.save(sm_path, "WEBP", quality=78, method=6)
        ls = lg_path.stat().st_size
        ss = sm_path.stat().st_size
        lg_img += ls
        sm_img += ss
        print(f"  {stem:16s} raw {rs/1024:7.1f} KB -> lg 1600x900 {ls/1024:6.1f} KB (-{(1-ls/rs)*100:.1f}%), sm 960x540 {ss/1024:5.1f} KB")

    for vname in ["fire-loop.mp4", "steam-loop.mp4"]:
        src = SRC_DIR / vname
        dst = OUT_DIR / vname
        shutil.copy2(src, dst)
        print(f"  {vname:16s} copied cleanly ({dst.stat().st_size/1024:.1f} KB, H.264 1280x720 24fps 8s)")

    print(f"POSTERS RAW: {raw_img/1024:.1f} KB | LG: {lg_img/1024:.1f} KB (-{(1-lg_img/raw_img)*100:.1f}%) | LG+SM: {(lg_img+sm_img)/1024:.1f} KB")


if __name__ == "__main__":
    main()
