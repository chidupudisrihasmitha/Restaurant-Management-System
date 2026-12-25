"""Non-destructive Phase 1F asset optimization pipeline.

Reads all 12 approved masters from frontend/public/assets/beverages/ (preserving every
original untouched) and outputs crisp responsive WebP derivatives into:
- frontend/public/assets/beverages/optimized/  (900x1200 lg + 540x720 sm)
- frontend/public/assets/moods/optimized/      (1200x900 lg + 720x540 sm)
"""

from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
BEV_SRC = ROOT / "public" / "assets" / "beverages"
BEV_OUT = BEV_SRC / "optimized"
MOOD_OUT = ROOT / "public" / "assets" / "moods" / "optimized"


def opt_pair(src: Path, out_dir: Path, lg_wh: tuple[int, int], sm_wh: tuple[int, int]):
    rs = src.stat().st_size
    with Image.open(src) as im:
        rgb = im.convert("RGB")
        lg = rgb.resize(lg_wh, Image.Resampling.LANCZOS)
        lg_path = out_dir / f"{src.stem}.webp"
        lg.save(lg_path, "WEBP", quality=82, method=6)
        sm = rgb.resize(sm_wh, Image.Resampling.LANCZOS)
        sm_path = out_dir / f"{src.stem}-sm.webp"
        sm.save(sm_path, "WEBP", quality=78, method=6)
    ls = lg_path.stat().st_size
    ss = sm_path.stat().st_size
    print(f"  {src.stem:22s} raw {rs/1024:7.1f} KB -> lg {ls/1024:6.1f} KB (-{(1-ls/rs)*100:.1f}%), sm {ss/1024:5.1f} KB")
    return rs, ls, ss


def main():
    BEV_OUT.mkdir(parents=True, exist_ok=True)
    MOOD_OUT.mkdir(parents=True, exist_ok=True)
    raw_t = lg_t = sm_t = 0

    print("=== BEVERAGES (900x1200 / 540x720) ===")
    for f in sorted(BEV_SRC.glob("drink-*.webp")):
        r, l, s = opt_pair(f, BEV_OUT, (900, 1200), (540, 720))
        raw_t += r; lg_t += l; sm_t += s

    print("=== MOODS (1200x900 / 720x540) ===")
    for f in sorted(BEV_SRC.glob("mood-*.webp")):
        r, l, s = opt_pair(f, MOOD_OUT, (1200, 900), (720, 540))
        raw_t += r; lg_t += l; sm_t += s

    print(
        f"TOTAL RAW: {raw_t/(1024*1024):.2f} MB | LG: {lg_t/(1024*1024):.2f} MB "
        f"(-{(1-lg_t/raw_t)*100:.1f}%) | LG+SM: {(lg_t+sm_t)/(1024*1024):.2f} MB"
    )


if __name__ == "__main__":
    main()
