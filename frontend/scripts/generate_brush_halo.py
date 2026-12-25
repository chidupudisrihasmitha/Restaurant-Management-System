"""Generate an organic, hand-painted acrylic circular brushstroke halo (RGBA WebP).

Uses layered angular value noise, dry-brush bristle streaks, wet-edge pigment
variation, organic overlapping arc ends, and fine scattered paint splatters.
Zero geometric dashes. Designed to sit behind the active dish on cream linen.
"""

from __future__ import annotations

from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT_PATH = ROOT / "frontend" / "public" / "assets" / "hero" / "optimized" / "brush-halo.webp"
QA_PATH = ROOT / "tmp_frames" / "phase1a1_qa" / "brush_halo_preview.png"


def periodic_noise_1d(rng: np.random.Generator, n: int, harmonics: int, decay: float = 0.65) -> np.ndarray:
    t = np.linspace(0, 2 * np.pi, n, endpoint=False)
    out = np.zeros(n, dtype=np.float32)
    amp = 1.0
    for k in range(1, harmonics + 1):
        phase = rng.uniform(0, 2 * np.pi)
        out += amp * np.sin(k * t + phase)
        amp *= decay
    out /= max(np.std(out), 1e-5)
    return out


def main() -> None:
    rng = np.random.default_rng(42)
    size = 800
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    cx = cy = (size - 1) / 2.0
    dx = xx - cx
    dy = yy - cy
    dist = np.hypot(dx, dy) / (size * 0.5)  # 0 at center, 1 at edge
    ang = np.arctan2(dy, dx)  # -pi..pi
    ang_idx = ((ang + np.pi) / (2 * np.pi) * 2048).astype(np.int32) % 2048

    # High-resolution angular modulation curves
    r_wobble = periodic_noise_1d(rng, 2048, 9, 0.62) * 0.015
    w_wobble = periodic_noise_1d(rng, 2048, 12, 0.68) * 0.014
    bristle_1 = periodic_noise_1d(rng, 2048, 48, 0.78)
    bristle_2 = rng.standard_normal((size, size)).astype(np.float32)
    bristle_2 = gaussian_filter(bristle_2, sigma=(0.8, 0.8))

    # Build 2 layered concentric organic strokes + subtle inner dry streak
    alpha = np.zeros((size, size), dtype=np.float32)
    pigment = np.zeros((size, size), dtype=np.float32)

    strokes = [
        # (mean_radius, half_width, opacity, wobble_scale, phase_seed)
        (0.758, 0.068, 0.96, 1.0, 11),
        (0.790, 0.040, 0.78, 1.35, 29),
        (0.715, 0.026, 0.62, 1.15, 47),
        (0.844, 0.011, 0.48, 1.75, 73),
    ]

    for mean_r, half_w, op, wscale, seed in strokes:
        srng = np.random.default_rng(seed)
        rw = periodic_noise_1d(srng, 2048, 11, 0.62) * 0.014 * wscale
        ww = periodic_noise_1d(srng, 2048, 15, 0.66) * (half_w * 0.38)
        br = periodic_noise_1d(srng, 2048, 36, 0.82)

        r_center = mean_r + rw[ang_idx] + r_wobble[ang_idx] * 0.35
        hw = np.maximum(0.003, half_w + ww[ang_idx] + w_wobble[ang_idx] * 0.25)

        d_norm = np.abs(dist - r_center) / hw
        # Soft bristled outer falloff with irregular teeth
        streak = 0.5 + 0.5 * np.sin((dist - mean_r) * 260.0 + br[ang_idx] * 2.2)
        tooth = 0.82 + 0.28 * bristle_1[ang_idx] * 0.16 + 0.20 * (streak - 0.5)

        band = np.clip(1.0 - np.power(np.clip(d_norm, 0, 1.4), 2.3), 0, 1)
        # Organic dry-brush breaks near edges
        edge_break = np.where(d_norm > 0.62, np.clip(streak * 1.15 - 0.12 + bristle_2 * 0.55, 0, 1), 1.0)
        # Slight overlap variation along angle so stroke reads hand-swept
        gap_ang = periodic_noise_1d(srng, 2048, 5, 0.55)[ang_idx]
        pressure = np.clip(0.84 + 0.16 * gap_ang, 0.52, 1.0)

        layer_a = band * edge_break * pressure * op * np.clip(tooth, 0.68, 1.08)
        # Wet-edge pigment pooling (slightly darker/richer right inside edge)
        wet_edge = np.exp(-((d_norm - 0.72) ** 2) / 0.08) * 0.25
        pigment = np.maximum(pigment, layer_a * (0.72 + wet_edge))
        alpha = 1.0 - (1.0 - alpha) * (1.0 - np.clip(layer_a, 0, 1))

    # Add fine organic hand-flicked paint splatters around outer perimeter
    splatter_layer = np.zeros((size, size), dtype=np.float32)
    for _ in range(135):
        a_sp = rng.uniform(0, 2 * np.pi)
        r_sp = rng.normal(0.825, 0.048) if rng.random() < 0.78 else rng.uniform(0.68, 0.74)
        rad = rng.uniform(1.1, 4.8) if rng.random() < 0.84 else rng.uniform(5.0, 9.2)
        sx = cx + np.cos(a_sp) * r_sp * (size * 0.5)
        sy = cy + np.sin(a_sp) * r_sp * (size * 0.5)
        # Elongate slightly along tangent for flicked look
        y0, y1 = max(0, int(sy - rad * 2)), min(size, int(sy + rad * 2 + 1))
        x0, x1 = max(0, int(sx - rad * 2)), min(size, int(sx + rad * 2 + 1))
        ly = yy[y0:y1, x0:x1] - sy
        lx = xx[y0:y1, x0:x1] - sx
        ca, sa = np.cos(a_sp), np.sin(a_sp)
        u = lx * (-sa) + ly * ca
        v = lx * ca + ly * sa
        ell = np.hypot(u / (rad * rng.uniform(1.0, 1.55)), v / rad)
        drop = np.clip(1.0 - np.power(ell, 3.0), 0, 1) * rng.uniform(0.35, 0.92)
        splatter_layer[y0:y1, x0:x1] = np.maximum(splatter_layer[y0:y1, x0:x1], drop)

    alpha = 1.0 - (1.0 - alpha) * (1.0 - splatter_layer * 0.85)
    alpha = gaussian_filter(alpha, sigma=0.55)
    # Fine subtle granulation matching acrylic on woven linen
    grain = gaussian_filter(rng.standard_normal((size, size)).astype(np.float32), sigma=0.9)
    alpha = np.clip(alpha * (0.94 + 0.08 * grain), 0, 1)

    # Rich warm painted orange palette sampled from reference (mean ~224, 103, 31)
    # Deeper terracotta pigment wet-edges + vibrant tangerine stroke body
    deep = np.array([178.0, 56.0, 12.0], dtype=np.float32)
    base = np.array([224.0, 96.0, 22.0], dtype=np.float32)
    bright = np.array([242.0, 126.0, 38.0], dtype=np.float32)

    tone = np.clip(pigment + 0.14 * bristle_2, 0, 1)[:, :, None]
    rgb = np.where(
        tone < 0.55,
        deep + (base - deep) * (tone / 0.55),
        base + (bright - base) * ((tone - 0.55) / 0.45),
    )

    rgba = np.zeros((size, size, 4), dtype=np.uint8)
    rgba[:, :, :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    rgba[:, :, 3] = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    QA_PATH.parent.mkdir(parents=True, exist_ok=True)
    img = Image.fromarray(rgba, mode="RGBA")
    img.save(OUT_PATH, format="WEBP", quality=92, method=6, alpha_quality=100)

    # Render QA preview on warm cream linen
    linen = Image.new("RGBA", (size, size), (226, 196, 158, 255))
    linen.alpha_composite(img)
    linen.convert("RGB").save(QA_PATH)
    print(f"Saved {OUT_PATH} ({OUT_PATH.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
