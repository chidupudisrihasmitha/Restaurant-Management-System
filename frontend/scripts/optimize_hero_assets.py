"""Non-destructive hero asset optimization and QA contact-sheet pipeline.

Reads original master assets in:
  frontend/public/assets/hero/

Writes optimized web variants to:
  frontend/public/assets/hero/optimized/
    linen.webp
    linen-sm.webp
    dishes/<id>.webp        (1024x1024 RGBA WebP)
    dishes/<id>-sm.webp     (512x512 RGBA WebP)
    props/<sprite>.webp     (14 individual RGBA WebP sprites)

Writes local-only QA contact sheets & metrics JSON (gitignored) to:
  tmp_frames/hero_qa/

Original master files are never modified or overwritten.
"""

from __future__ import annotations

import json
import os
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
HERO_DIR = ROOT / "frontend" / "public" / "assets" / "hero"
OUT_DIR = HERO_DIR / "optimized"
QA_DIR = ROOT / "tmp_frames" / "hero_qa"

DISH_IDS = [
    "dish-biryani",
    "dish-tandoori",
    "dish-butterchicken",
    "dish-paneer",
    "dish-mutton",
    "dish-chicken65",
    "dish-dal",
    "dish-gulabjamun",
]

PROPS_SPEC = [
    # (row_index, col_index, filename, label)
    (0, 0, "dried-red-chilli", "Dried red chilli"),
    (0, 1, "green-chilli", "Green chilli"),
    (0, 2, "garlic", "Garlic"),
    (0, 3, "ginger", "Ginger"),
    (1, 0, "star-anise", "Star anise"),
    (1, 1, "cinnamon", "Cinnamon"),
    (1, 2, "cardamom", "Cardamom"),
    (1, 3, "coriander", "Coriander"),
    (2, 0, "mint", "Mint"),
    (2, 1, "curry-leaves", "Curry leaves"),
    (2, 2, "lemon", "Lemon"),
    (2, 3, "red-onion", "Red onion"),
    (3, 0, "saffron", "Saffron"),
    (3, 1, "pistachios", "Pistachios"),
]

QA_BACKGROUNDS = {
    "crimson": (109, 24, 34),
    "linen": (229, 211, 181),
    "black": (0, 0, 0),
    "white": (255, 255, 255),
}


def ensure_dirs() -> None:
    (OUT_DIR / "dishes").mkdir(parents=True, exist_ok=True)
    (OUT_DIR / "props").mkdir(parents=True, exist_ok=True)
    QA_DIR.mkdir(parents=True, exist_ok=True)


def decontaminate_edge_colors(rgba: np.ndarray, bg_thresh: int = 232) -> np.ndarray:
    """Gently remove bright/white/colored halo contamination ONLY on outer semi-transparent pixels.

    Preserves interior pixels and ceramic rim color without aggressive erosion.
    """
    out = rgba.copy().astype(np.float32)
    r, g, b, a = out[:, :, 0], out[:, :, 1], out[:, :, 2], out[:, :, 3]
    opaque = a >= 245

    # Compute nearest opaque interior pixel color via distance transform
    inv = (~opaque).astype(np.uint8)
    _, indices = cv2.distanceTransformWithLabels(
        inv, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL
    )
    # Use iterative dilation of opaque RGB to obtain clean local rim color
    rgb = out[:, :, :3].copy()
    valid = opaque.copy()
    for _ in range(5):
        if np.all(valid):
            break
        kernel = np.ones((3, 3), np.float32)
        mask_f = valid.astype(np.float32)
        denom = cv2.filter2D(mask_f, -1, kernel, borderType=cv2.BORDER_REPLICATE)
        new_valid = denom > 0
        fill = new_valid & (~valid)
        if not np.any(fill):
            break
        for c in range(3):
            num = cv2.filter2D(rgb[:, :, c] * mask_f, -1, kernel, borderType=cv2.BORDER_REPLICATE)
            rgb[:, :, c][fill] = num[fill] / np.maximum(denom[fill], 1e-6)
        valid = new_valid

    # Apply ONLY on outer semi-transparent fringe (0 < a < 245)
    fringe = (a > 0) & (a < 245)
    # Detect unnaturally bright/white or overly saturated fringe relative to neighbor rim color
    luma = 0.299 * r + 0.587 * g + 0.114 * b
    fringe_bright = fringe & (luma > bg_thresh)
    # Blend semi-transparent fringe color gently toward nearest interior rim color
    strength = np.clip((245.0 - a) / 245.0, 0.0, 1.0)
    blend = np.where(fringe_bright, np.maximum(strength, 0.75), strength * 0.65)
    mask = fringe
    for c in range(3):
        ch = out[:, :, c]
        ch[mask] = ch[mask] * (1.0 - blend[mask]) + rgb[:, :, c][mask] * blend[mask]
        out[:, :, c] = ch

    # Suppress very faint dust alpha (< 8) to pure zero
    out[:, :, 3] = np.where(out[:, :, 3] < 8, 0.0, out[:, :, 3])
    return np.clip(out, 0, 255).astype(np.uint8)


def remove_small_disconnected(rgba: np.ndarray, min_area: int = 4000) -> tuple[np.ndarray, int]:
    """Remove tiny disconnected alpha speckles while preserving the main plate."""
    a = rgba[:, :, 3]
    num, labels, stats, _ = cv2.connectedComponentsWithStats((a > 10).astype(np.uint8))
    if num <= 2:
        return rgba, 0
    keep = np.zeros_like(a, dtype=bool)
    removed = 0
    # Always keep largest component
    largest = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    for i in range(1, num):
        if i == largest or stats[i, cv2.CC_STAT_AREA] >= min_area:
            keep |= labels == i
        else:
            removed += 1
    out = rgba.copy()
    out[~keep, 3] = 0
    return out, removed


def fit_circle_center_and_diameter(alpha: np.ndarray) -> tuple[float, float, float, tuple[int, int, int, int]]:
    """Measure the visible plate bbox and circle center/diameter accurately."""
    nz = np.argwhere(alpha > 15)
    y0, x0 = nz.min(axis=0)
    y1, x1 = nz.max(axis=0)
    # Use bbox center & max dimension to preserve full circular silhouette
    cx = (x0 + x1) / 2.0
    cy = (y0 + y1) / 2.0
    diam = float(max(x1 - x0 + 1, y1 - y0 + 1))
    return cx, cy, diam, (int(x0), int(y0), int(x1), int(y1))


def center_and_normalize(rgba: np.ndarray, target_size: int = 1024, target_diam: int = 900) -> Image.Image:
    """Center plate precisely on target_size square canvas with uniform transparent padding."""
    cx, cy, diam, (x0, y0, x1, y1) = fit_circle_center_and_diameter(rgba[:, :, 3])
    crop = rgba[y0 : y1 + 1, x0 : x1 + 1]
    ch, cw = crop.shape[:2]
    scale = target_diam / diam
    new_w = max(1, int(round(cw * scale)))
    new_h = max(1, int(round(ch * scale)))

    # Premultiplied-alpha resize prevents dark/white fringe bleeding during resampling
    crop_f = crop.astype(np.float32)
    alpha_f = crop_f[:, :, 3:4] / 255.0
    premul = crop_f.copy()
    premul[:, :, :3] *= alpha_f
    resized = cv2.resize(premul, (new_w, new_h), interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC)
    ra = np.clip(resized[:, :, 3:4], 0, 255)
    safe_a = np.where(ra > 1e-3, ra / 255.0, 1.0)
    rgb = np.where(ra > 1e-3, resized[:, :, :3] / safe_a, 0.0)
    norm = np.concatenate([np.clip(rgb, 0, 255), ra], axis=2).astype(np.uint8)

    canvas = np.zeros((target_size, target_size, 4), dtype=np.uint8)
    ox = (target_size - new_w) // 2
    oy = (target_size - new_h) // 2
    canvas[oy : oy + new_h, ox : ox + new_w] = norm
    return Image.fromarray(canvas, mode="RGBA")


def save_webp_rgba(img: Image.Image, path: Path, quality: int = 90) -> int:
    img.save(path, format="WEBP", quality=quality, method=6, alpha_quality=100)
    return path.stat().st_size


def process_dishes() -> list[dict]:
    results = []
    for dish_id in DISH_IDS:
        src = HERO_DIR / "dishes" / f"{dish_id}.webp"
        orig_bytes = src.stat().st_size
        im = Image.open(src).convert("RGBA")
        orig_w, orig_h = im.size
        arr = np.array(im)

        cleaned, removed = remove_small_disconnected(arr, min_area=4000)
        cleaned = decontaminate_edge_colors(cleaned)

        # Gentle alpha-edge antialias smoothing (only on boundary band)
        a = cleaned[:, :, 3]
        band = (a > 0) & (a < 252)
        if np.any(band):
            blur_a = cv2.GaussianBlur(a.astype(np.float32), (3, 3), 0.6)
            a_new = a.astype(np.float32)
            a_new[band] = 0.55 * a_new[band] + 0.45 * blur_a[band]
            cleaned[:, :, 3] = np.clip(a_new, 0, 255).astype(np.uint8)

        out_1024 = center_and_normalize(cleaned, target_size=1024, target_diam=904)
        out_512 = out_1024.resize((512, 512), resample=Image.Resampling.LANCZOS)

        p1024 = OUT_DIR / "dishes" / f"{dish_id}.webp"
        p512 = OUT_DIR / "dishes" / f"{dish_id}-sm.webp"
        sz1024 = save_webp_rgba(out_1024, p1024, quality=88)
        sz512 = save_webp_rgba(out_512, p512, quality=86)

        _, _, orig_diam, orig_bbox = fit_circle_center_and_diameter(arr[:, :, 3])
        _, _, new_diam, new_bbox = fit_circle_center_and_diameter(np.array(out_1024)[:, :, 3])

        results.append({
            "id": dish_id,
            "orig_size": orig_bytes,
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
    return results


def make_seamless_linen(rgb: np.ndarray, blend_frac: float = 0.14) -> np.ndarray:
    """Periodic cross-fade seam removal preserving fine woven texture without blurring center."""
    h, w, _ = rgb.shape
    f = rgb.astype(np.float32)

    # Shift half-image horizontally and blend only along seam edge
    shifted_x = np.roll(f, w // 2, axis=1)
    bx = max(8, int(w * blend_frac))
    wx = np.ones((1, w, 1), dtype=np.float32)
    ramp = 0.5 * (1 - np.cos(np.linspace(0, np.pi, bx, dtype=np.float32)))
    wx[0, :bx, 0] = ramp
    wx[0, -bx:, 0] = ramp[::-1]
    res = f * wx + shifted_x * (1.0 - wx)

    # Shift half-image vertically and blend only along seam edge
    shifted_y = np.roll(res, h // 2, axis=0)
    by = max(8, int(h * blend_frac))
    wy = np.ones((h, 1, 1), dtype=np.float32)
    ramp_y = 0.5 * (1 - np.cos(np.linspace(0, np.pi, by, dtype=np.float32)))
    wy[:by, 0, 0] = ramp_y
    wy[-by:, 0, 0] = ramp_y[::-1]
    res = res * wy + shifted_y * (1.0 - wy)
    return np.clip(res, 0, 255).astype(np.uint8)


def process_linen() -> dict:
    src = HERO_DIR / "linen.webp"
    orig_bytes = src.stat().st_size
    im = Image.open(src).convert("RGB")
    arr = np.array(im)

    lr_before = float(np.abs(arr[:, 0, :].astype(float) - arr[:, -1, :].astype(float)).mean())
    tb_before = float(np.abs(arr[0, :, :].astype(float) - arr[-1, :, :].astype(float)).mean())

    seamless = make_seamless_linen(arr, blend_frac=0.14)
    lr_after = float(np.abs(seamless[:, 0, :].astype(float) - seamless[:, -1, :].astype(float)).mean())
    tb_after = float(np.abs(seamless[0, :, :].astype(float) - seamless[-1, :, :].astype(float)).mean())

    out_1024 = Image.fromarray(seamless, mode="RGB").resize((1024, 1024), Image.Resampling.LANCZOS)
    out_512 = out_1024.resize((512, 512), resample=Image.Resampling.LANCZOS)

    p1024 = OUT_DIR / "linen.webp"
    p512 = OUT_DIR / "linen-sm.webp"
    out_1024.save(p1024, format="WEBP", quality=88, method=6)
    out_512.save(p512, format="WEBP", quality=85, method=6)

    # Save 2x2 tile QA comparison
    tile_before = np.tile(cv2.resize(arr, (320, 320)), (2, 2, 1))
    tile_after = np.tile(cv2.resize(seamless, (320, 320)), (2, 2, 1))
    comp = np.concatenate([tile_before, np.full((640, 12, 3), 255, dtype=np.uint8), tile_after], axis=1)
    Image.fromarray(comp).save(QA_DIR / "linen_seam_before_after.png")

    return {
        "orig_size": orig_bytes,
        "orig_dims": f"{im.size[0]}x{im.size[1]}",
        "opt_1024_bytes": p1024.stat().st_size,
        "opt_512_bytes": p512.stat().st_size,
        "seam_lr_before": round(lr_before, 2),
        "seam_lr_after": round(lr_after, 2),
        "seam_tb_before": round(tb_before, 2),
        "seam_tb_after": round(tb_after, 2),
        "has_alpha": False,
    }


def extract_props() -> list[dict]:
    src = HERO_DIR / "props" / "props-grid.webp"
    arr = np.array(Image.open(src).convert("RGBA"))
    h, w, _ = arr.shape
    a = arr[:, :, 3]

    # Identify the 4 exact row bands where alpha > 15
    row_any = (a > 15).any(axis=1)
    row_bands = []
    in_band = False
    for y, v in enumerate(row_any):
        if v and not in_band:
            s = y
            in_band = True
        elif not v and in_band:
            if y - s > 40:
                row_bands.append((s, y))
            in_band = False
    if in_band:
        row_bands.append((s, h))

    # Row-wise connected-component extraction so overlapping X-extents never clip stems
    results = []
    for r_idx, (ry0, ry1) in enumerate(row_bands):
        sub_rgba = arr[ry0:ry1, :].copy()
        sub_a = sub_rgba[:, :, 3]
        num, labels, stats, centroids = cv2.connectedComponentsWithStats((sub_a > 12).astype(np.uint8))

        # Expected number of groups in this row
        row_spec = [item for item in PROPS_SPEC if item[0] == r_idx]
        expected_k = len(row_spec)

        # Gather non-noise components
        comps = []
        for i in range(1, num):
            area = int(stats[i, cv2.CC_STAT_AREA])
            if area < 45:  # ignore micro dust speckles
                continue
            comps.append({
                "label": i,
                "area": area,
                "cx": float(centroids[i][0]),
                "cy": float(centroids[i][1]),
                "x0": int(stats[i, cv2.CC_STAT_LEFT]),
                "x1": int(stats[i, cv2.CC_STAT_LEFT] + stats[i, cv2.CC_STAT_WIDTH]),
            })

        # Assign each component to the closest horizontal cell slot using 1D weighted k-means / seed centers
        # Use exact visual seed centers for 4-col grid across 1254px width
        cell_centers = np.array([175.0, 475.0, 785.0, 1085.0])[:expected_k]
        if r_idx == 0:
            # Dried red chillies left (~175), green chillies (~475), garlic (~780), ginger (~1085)
            # Assign by centroid x with slight check: dried chilli stem leans right up to ~330
            cell_centers = np.array([175.0, 475.0, 780.0, 1085.0])
        elif r_idx == 2:
            # Mint ends at 310, curry leaves start at 311
            cell_centers = np.array([162.0, 460.0, 780.0, 1090.0])

        # Refined assignment: each connected component belongs to one cell based on its centroid x,
        # OR for row 0 / row 2 use component bbox midpoint if large.
        groups: list[list[int]] = [[] for _ in range(expected_k)]
        for c in comps:
            # Saffron (row 3 col 0) is wide spread of fine strands, check x < 330 strictly
            if r_idx == 3:
                slot = 0 if c["cx"] < 323 else 1
            elif r_idx == 2:
                if c["cx"] < 311:
                    slot = 0
                elif c["cx"] < 628:
                    slot = 1
                elif c["cx"] < 928:
                    slot = 2
                else:
                    slot = 3
            elif r_idx == 1:
                if c["cx"] < 323:
                    slot = 0
                elif c["cx"] < 640:
                    slot = 1
                elif c["cx"] < 928:
                    slot = 2
                else:
                    slot = 3
            else:  # r_idx == 0 — handle dried red chilli vs green chilli by color + x!
                if c["cx"] >= 920:
                    slot = 3
                elif c["cx"] >= 638:
                    slot = 2
                else:
                    # Distinguish red chilli vs green chilli directly by pixel hue!
                    mask_c = labels == c["label"]
                    rgb_c = sub_rgba[mask_c, :3].mean(axis=0)
                    # Red chilli has R >> G; green chilli has G > R
                    if rgb_c[0] > rgb_c[1] + 20:
                        slot = 0
                    elif rgb_c[1] > rgb_c[0] + 10:
                        slot = 1
                    else:
                        slot = 0 if c["cx"] < 325 else 1
            groups[slot].append(c["label"])

        for col_idx, (_, _, name, display_label) in enumerate(row_spec):
            grp_labels = groups[col_idx]
            mask = np.isin(labels, grp_labels)
            if not np.any(mask):
                results.append({"name": name, "status": "EMPTY_ERROR"})
                continue

            sprite_arr = np.zeros_like(sub_rgba)
            sprite_arr[mask] = sub_rgba[mask]

            # Gentle decontamination of edge pixels (do NOT eat saffron or onion rings)
            # Only suppress pure white fringe on semi-transparent outer pixels
            sprite_clean = decontaminate_edge_colors(sprite_arr, bg_thresh=238)

            # Tight crop with 12px uniform padding
            nz = np.argwhere(sprite_clean[:, :, 3] > 8)
            y0, x0 = nz.min(axis=0)
            y1, x1 = nz.max(axis=0)
            crop = sprite_clean[y0 : y1 + 1, x0 : x1 + 1]
            ch, cw = crop.shape[:2]

            # Fit cleanly into 288x288 max box (preserving aspect ratio, uniform 14px margin)
            pad = 14
            max_inner = 260
            scale = min(max_inner / max(cw, 1), max_inner / max(ch, 1), 1.0)
            nw = max(1, int(round(cw * scale)))
            nh = max(1, int(round(ch * scale)))

            crop_f = crop.astype(np.float32)
            af = crop_f[:, :, 3:4] / 255.0
            pm = crop_f.copy()
            pm[:, :, :3] *= af
            rs = cv2.resize(pm, (nw, nh), interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC)
            ra = np.clip(rs[:, :, 3:4], 0, 255)
            sa = np.where(ra > 1e-3, ra / 255.0, 1.0)
            rgb = np.where(ra > 1e-3, rs[:, :, :3] / sa, 0.0)
            norm = np.concatenate([np.clip(rgb, 0, 255), ra], axis=2).astype(np.uint8)

            # Keep tight natural aspect canvas with uniform padding
            canvas = np.zeros((nh + 2 * pad, nw + 2 * pad, 4), dtype=np.uint8)
            canvas[pad : pad + nh, pad : pad + nw] = norm
            img_out = Image.fromarray(canvas, mode="RGBA")
            out_path = OUT_DIR / "props" / f"{name}.webp"
            sz = save_webp_rgba(img_out, out_path, quality=88)

            results.append({
                "name": name,
                "label": display_label,
                "row": r_idx,
                "col": col_idx,
                "components": len(grp_labels),
                "orig_crop_dims": f"{cw}x{ch}",
                "opt_dims": f"{img_out.size[0]}x{img_out.size[1]}",
                "opt_bytes": sz,
                "has_alpha": True,
                "status": "ok",
            })

    return results


def build_contact_sheet(images_info: list[tuple[str, Path]], out_path: Path, thumb: int = 210) -> None:
    """Render each RGBA asset against crimson, linen, black, and white strips."""
    cols = len(QA_BACKGROUNDS)
    rows = len(images_info)
    label_h = 24
    pad = 8
    sheet_w = cols * (thumb + pad) + pad
    sheet_h = rows * (thumb + label_h + pad) + pad
    sheet = Image.new("RGB", (sheet_w, sheet_h), (28, 28, 30))
    draw = ImageDraw.Draw(sheet)

    bg_list = list(QA_BACKGROUNDS.items())
    for r, (label, path) in enumerate(images_info):
        im = Image.open(path).convert("RGBA")
        # Fit preserving aspect ratio
        iw, ih = im.size
        s = min((thumb - 16) / iw, (thumb - 16) / ih)
        nw, nh = max(1, int(iw * s)), max(1, int(ih * s))
        im_r = im.resize((nw, nh), Image.Resampling.LANCZOS)
        y = pad + r * (thumb + label_h + pad)
        draw.text((pad + 4, y + 4), f"{label} ({iw}x{ih}, {path.stat().st_size//1024}KB)", fill=(235, 235, 235))
        for c, (bg_name, bg_rgb) in enumerate(bg_list):
            x = pad + c * (thumb + pad)
            tile = Image.new("RGBA", (thumb, thumb), (*bg_rgb, 255))
            ox = (thumb - nw) // 2
            oy = (thumb - nh) // 2
            tile.alpha_composite(im_r, (ox, oy))
            sheet.paste(tile.convert("RGB"), (x, y + label_h))
    sheet.save(out_path)


def build_before_after_dishes(out_path: Path, thumb: int = 200) -> None:
    rows = len(DISH_IDS)
    pad = 10
    label_h = 22
    sheet = Image.new("RGB", (2 * (thumb + pad) + pad, rows * (thumb + label_h + pad) + pad), (32, 18, 20))
    draw = ImageDraw.Draw(sheet)
    for r, dish_id in enumerate(DISH_IDS):
        y = pad + r * (thumb + label_h + pad)
        orig = Image.open(HERO_DIR / "dishes" / f"{dish_id}.webp").convert("RGBA").resize((thumb, thumb), Image.Resampling.LANCZOS)
        opt = Image.open(OUT_DIR / "dishes" / f"{dish_id}.webp").convert("RGBA").resize((thumb, thumb), Image.Resampling.LANCZOS)
        draw.text((pad, y + 3), f"{dish_id} — BEFORE (master) vs AFTER (optimized, normalized)", fill=(248, 224, 150))
        for c, im in enumerate([orig, opt]):
            bg = Image.new("RGBA", (thumb, thumb), (109, 24, 34, 255))
            bg.alpha_composite(im)
            sheet.paste(bg.convert("RGB"), (pad + c * (thumb + pad), y + label_h))
    sheet.save(out_path)


def main() -> None:
    ensure_dirs()
    linen_stats = process_linen()
    dish_stats = process_dishes()
    prop_stats = extract_props()

    build_contact_sheet(
        [(d["id"], OUT_DIR / "dishes" / f"{d['id']}.webp") for d in dish_stats],
        QA_DIR / "dishes_4bg_contact_sheet.png",
        thumb=220,
    )
    build_contact_sheet(
        [(p["name"], OUT_DIR / "props" / f"{p['name']}.webp") for p in prop_stats if p["status"] == "ok"],
        QA_DIR / "props_4bg_contact_sheet.png",
        thumb=160,
    )
    build_before_after_dishes(QA_DIR / "dishes_before_after.png")

    report = {
        "linen": linen_stats,
        "dishes": dish_stats,
        "props": prop_stats,
        "totals": {
            "orig_dishes_bytes": sum(d["orig_size"] for d in dish_stats),
            "opt_dishes_1024_bytes": sum(d["opt_1024_bytes"] for d in dish_stats),
            "opt_dishes_512_bytes": sum(d["opt_512_bytes"] for d in dish_stats),
            "orig_props_grid_bytes": (HERO_DIR / "props" / "props-grid.webp").stat().st_size,
            "opt_props_total_bytes": sum(p["opt_bytes"] for p in prop_stats if "opt_bytes" in p),
        },
    }
    (QA_DIR / "asset_metrics.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
