"""Non-destructive Phase 1E booking zone image optimization pipeline."""

from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC_DIR = ROOT / "public" / "assets" / "booking"
OUT_DIR = SRC_DIR / "optimized"


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    raw_total = 0
    opt_lg_total = 0
    opt_all_total = 0
    for stem in ["zone-terrace", "zone-lounge"]:
        src = SRC_DIR / f"{stem}.webp"
        rs = src.stat().st_size
        raw_total += rs
        with Image.open(src) as im:
            orig_size = im.size
            rgb = im.convert("RGB")
            lg = rgb.resize((1200, 900), Image.Resampling.LANCZOS)
            lg_path = OUT_DIR / f"{stem}.webp"
            lg.save(lg_path, "WEBP", quality=82, method=6)
            sm = rgb.resize((720, 540), Image.Resampling.LANCZOS)
            sm_path = OUT_DIR / f"{stem}-sm.webp"
            sm.save(sm_path, "WEBP", quality=78, method=6)
        ls = lg_path.stat().st_size
        ss = sm_path.stat().st_size
        opt_lg_total += ls
        opt_all_total += ls + ss
        print(f"{stem}: raw {orig_size} {rs/1024:.1f} KB -> lg 1200x900 {ls/1024:.1f} KB (-{(1-ls/rs)*100:.1f}%), sm 720x540 {ss/1024:.1f} KB")
    print(f"TOTAL RAW: {raw_total/1024:.1f} KB | LG: {opt_lg_total/1024:.1f} KB (-{(1-opt_lg_total/raw_total)*100:.1f}%) | LG+SM: {opt_all_total/1024:.1f} KB")


if __name__ == "__main__":
    main()
