"""Non-destructive optimization pipeline for the 12 new Set Your Own Table dish masters.

Reads master files from:
  frontend/public/assets/tables/dishes/

Writes normalized RGBA WebP derivatives to:
  frontend/public/assets/tables/optimized/dishes/<stem>.webp     (1024x1024)
  frontend/public/assets/tables/optimized/dishes/<stem>-sm.webp  (512x512)

Writes local-only QA contact sheets & metrics (gitignored) to:
  tmp_frames/phase1c_qa/

Original master files are never modified or overwritten.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

from PIL import Image

# Reuse proven non-destructive helpers from optimize_hero_assets.py
SCRIPTS_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPTS_DIR))
import optimize_hero_assets as hero_opt  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
SRC_DIR = ROOT / "frontend" / "public" / "assets" / "tables" / "dishes"
OUT_DIR = ROOT / "frontend" / "public" / "assets" / "tables" / "optimized" / "dishes"
QA_DIR = ROOT / "tmp_frames" / "phase1c_qa"


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    QA_DIR.mkdir(parents=True, exist_ok=True)

    master_files = sorted(
        p for p in SRC_DIR.iterdir() if p.is_file() and p.suffix.lower() in {".webp", ".png"}
    )
    results = []
    sheet_items = []

    for src in master_files:
        orig_bytes = src.stat().st_size
        im = Image.open(src).convert("RGBA")
        orig_w, orig_h = im.size
        import numpy as np
        import cv2

        arr = np.array(im)
        cleaned, removed = hero_opt.remove_small_disconnected(arr, min_area=4000)
        cleaned = hero_opt.decontaminate_edge_colors(cleaned)

        a = cleaned[:, :, 3]
        band = (a > 0) & (a < 252)
        if np.any(band):
            blur_a = cv2.GaussianBlur(a.astype(np.float32), (3, 3), 0.6)
            a_new = a.astype(np.float32)
            a_new[band] = 0.55 * a_new[band] + 0.45 * blur_a[band]
            cleaned[:, :, 3] = np.clip(a_new, 0, 255).astype(np.uint8)

        out_1024 = hero_opt.center_and_normalize(cleaned, target_size=1024, target_diam=904)
        out_512 = out_1024.resize((512, 512), resample=Image.Resampling.LANCZOS)

        p1024 = OUT_DIR / f"{src.stem}.webp"
        p512 = OUT_DIR / f"{src.stem}-sm.webp"
        sz1024 = hero_opt.save_webp_rgba(out_1024, p1024, quality=88)
        sz512 = hero_opt.save_webp_rgba(out_512, p512, quality=86)

        _, _, orig_diam, orig_bbox = hero_opt.fit_circle_center_and_diameter(arr[:, :, 3])
        _, _, new_diam, new_bbox = hero_opt.fit_circle_center_and_diameter(np.array(out_1024)[:, :, 3])

        results.append({
            "stem": src.stem,
            "orig_file": src.name,
            "orig_bytes": orig_bytes,
            "orig_dims": f"{orig_w}x{orig_h}",
            "orig_bbox": list(orig_bbox),
            "orig_diam": round(orig_diam, 1),
            "removed_speckles": removed,
            "opt_1024_bytes": sz1024,
            "opt_512_bytes": sz512,
            "opt_1024_bbox": list(new_bbox),
            "opt_1024_diam": round(new_diam, 1),
            "has_alpha": True,
        })
        sheet_items.append((src.stem, p1024))

    hero_opt.build_contact_sheet(
        sheet_items,
        QA_DIR / "table_dishes_4bg_contact_sheet.png",
        thumb=180,
    )

    report = {
        "count": len(results),
        "dishes": results,
        "totals": {
            "orig_bytes": sum(d["orig_bytes"] for d in results),
            "opt_1024_bytes": sum(d["opt_1024_bytes"] for d in results),
            "opt_512_bytes": sum(d["opt_512_bytes"] for d in results),
        },
    }
    (QA_DIR / "table_asset_metrics.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
