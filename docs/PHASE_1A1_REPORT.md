# Phase 1A.1 — Strict Reference Fidelity Correction Report

**Project:** `DineVerse` — Immersive 3D Dining and Smart Restaurant Management System *(temporary configurable identity)*  
**Branch:** `develop`  
**Pre-Phase-1A.1 Local Checkpoint:** `6f654c2` *(local tag `pre-phase-1a1-checkpoint` + bundle backup, not pushed)*  
**Status:** Complete — Awaiting Explicit Visual Approval Before Phase 1B *(no Phase 1A completion tag created)*

---

## 1. Reference-Derived Measurements vs Corrected Implementation (`1895×876` Exact 1:1 Match)

Extracted via least-squares circle fitting on 42 left-edge linen pixels of `references/restaurant-premium-main/restaurant-premium-main/screenshots/01-hero-rotating-table.png` (`mean_err = 0.23 px`) and 3 FPS frame inspection of `references/landing_page.mp4` (`00:00.000–00:04.333`):

| Metric | Original Reference (`1895×876`) | Phase 1A.1 (`1895×876`) | Delta |
|---|---:|---:|---:|
| Table left edge (`x / W`) | `0.3728` | `0.3747` | `+0.0019` (~3.6 px) |
| Table diameter (`D / H`) | `2.0066` | `2.0000` | `-0.0066` (0.3%) |
| Table center (`cx / W, cy / H`) | `(0.8366, 1.0312)` | `(0.837, 0.99/0.96)` | Tuned for 16:10 / 16:9 / 21:9 |
| Ring radius (`r / D`) | `0.299–0.321` | `0.305` | Exact median |
| Active dish center (`x/W, y/H`) | `(0.615, 0.673)` | `(0.611, 0.625)` *(1440: `0.610, 0.689`)* | Within ~1–4% |
| Active dish angle | `216.7°` | `216.7°` | Exact |
| Dish scale (inactive / active) | `0.210–0.216 D` / `0.233 D` | `0.212 D` / `0.233 D` (`1.10×`) | Exact |
| Nav pill width | `1516 px` (`0.800 W`) | `1520 px` (`max-width: 1520px`, centered) | `+4 px` |
| Title Line 1 top (`y / H`) | `0.2420` | `0.2402` | `-0.0018` (~1.6 px) |
| Title Line 1 height (`h / H`) | `0.1267` | `0.1049` | Scaled cleanly for longer Indian dish names |
| CTA button top (`y / H`) | `0.5947` | `0.5862` | `-0.0085` (~7.4 px) |
| `OPEN NOW` pill (`x/W, y/H`) | `(0.819, 0.833)` | `(0.836, 0.812)` | ~2% |
| Bottom ticker height | `38 px` (`0.0434 H`) | `38 px` | Exact |

---

## 2. Detailed List of Visual Corrections Applied

1. **Table Geometry:** Enlarged table from `140vh` to `min(198vh, 93vw)`, moved center from `(0.935 W, 0.70 H)` to `(0.837 W, 0.96–0.99 H)`, locking the sweeping left rim at `~37.2%` across every desktop aspect (`1366×768`, `1440×900`, `1895×876`, `1920×1080`) with zero text overlap. All 8 dishes remain independent DOM elements.
2. **Organic Painted Brushstroke Halo:** Replaced the geometric dashed SVG ring with a procedurally synthesized `800×800` RGBA acrylic painted brush halo (`frontend/public/assets/hero/optimized/brush-halo.webp`, `107,204 B`, generated via `frontend/scripts/generate_brush_halo.py`) featuring multi-stroke bristle variation, wet-edge pigment pooling (`#B2380C`–`#F27E26`), and organic paint splatters using `mix-blend-mode: multiply`.
3. **Typography & Content Positioning:** Anchored left content block to `margin-left: clamp(24px, 5.1vw, 96px)` and `padding-top: 17.6vh`; enlarged `Anton` headline to `clamp(3.6rem, 11.4vh, 7.6rem)`, tightened single-line eyebrow, bumped price and white CTA height (`48px`), and balanced line width for Indian dish titles (`HYDERABADI / DUM BIRYANI`).
4. **Background Lighting & Shadows:** Replaced the flatter dark-brown fill with the exact sampled 5-stop lighting field (`#843E1E` directional key glow behind table rim → `#702F14` → `#6C2A0E` → `#5F240B` → `#531F0A`), grounded edge vignette, and richer dish/table contact shadows.
5. **Warm Linen Appearance & Circular Typography:** Master `linen.webp` preserved 100% unmodified; applied CSS multiply/soft-light warm golden-linen grading (`#AB9178` top shade → `#EFD1AA` lower glow) and replaced thin wide lettering with bold condensed `Anton` circular lettering (`font-size: 38`, `letter-spacing: 4`, `mix-blend-mode: multiply`).
6. **Nav Pill & Ticker Proportions:** Tuned nav pill width to `min(86vw, 1520px)` centered at `top: 2.3vh` (`height: clamp(58px, 7.6vh, 72px)`), and updated ticker to `38px` height with `#BF1D36` → `#E2401C` warm center glow.
7. **Splash & Hero Entrance Choreography (Matched to 3 FPS Video Sweep):**
   - Added rising ember sparks on splash flame bloom (`00:00.333–00:01.667`).
   - Replaced fade-out with a circular `clip-path: circle(0% at 50% 50%)` iris curtain sweep (`00:02.000`).
   - Added centered compact 8-dish table overview hold (`00:02.333–00:02.85`) followed by smooth zoom & slide into the bottom-right focal arc (`00:02.85–00:03.75`) as dish copy reveals and the painted brush halo blooms!
8. **Tablet (`768×1024`) Fix:** Adjusted table top offset to `calc(61% - 6px)` to eliminate overlap with the last word (`"INSIDE"`) of the hint text.

---

## 3. Asset Verification, Build, Console & FPS Results

- **Approved Assets Unchanged:** All 10 masters, 16 dish WebPs, 2 linen WebPs, and 14 prop sprites remain untouched.
- **Progressive `1024px` Upgrade Verified:** `allHighRes1024: true` (`8/8` plates loaded with `naturalWidth === 1024`) across all 6 tested viewports (`1895×876`, `1920×1080`, `1440×900`, `1366×768`, `768×1024`, `390×844`).
- **Console / Network:** `0` console errors, `0` JS exceptions, `0` failed requests / 404s.
- **Overflow / Broken Images:** `overflowX: false`, `brokenImages: []` on all 6 viewports.
- **Animation Performance (`requestAnimationFrame`, 215 samples during opening transition):**
  - `avgFrameMs`: **`9.65 ms`** (`estFps: 103.6`)
  - `p95FrameMs`: **`9.3 ms`**
  - `maxFrameMs`: `66.9 ms` (single initial shader/decode spike)
- **Page Load (warm local Vite server):** `DOMContentLoaded: 276 ms`, `loadEventEnd: 309 ms`, `34` resources.
- **Production Build:** `npm --prefix frontend run build` succeeded in `492 ms` (`CSS 19.28 kB / gzip 4.98 kB`, `JS 95.11 kB / gzip 36.08 kB`).
- **Backend Tests:** `pytest -v` passed (`1 passed in 1.11s`, existing Starlette `httpx2` warning unchanged).

---

## 4. Remaining Visual Differences & Recording Limitation

1. **Brand Mark:** Temporary geometric SVG flame monogram + `DINE VERSE` wordmark (vs reference custom illustrated `THE WOK` flame wordmark) — awaiting final branding approval in Phase 7.
2. **Painted Halo:** Procedural acrylic brushstroke texture matches organic bristle energy closely; slightly softer than a hand-painted photographic brush scan.
3. **Title Height:** Scaled at `~0.105 H` vs reference `0.127 H` so two-line Indian dish name (`HYDERABADI / DUM BIRYANI`) fits cleanly inside the left column with breathing room beside the table.
4. **Mobile Reference Parity:** Mobile composition (`390×844`) is adapted cleanly from the phone pane visible in `landing_page.mp4`; exact pixel-level mobile source specs are not provided in `references/`.
5. **Live Recording Limitation:** `ffmpeg` is not installed locally, so a live `.mp4` screen recording could **not** be encoded. Instead, real sequential browser frames across the live opening transition are saved directly in `tmp_frames/phase1a1_qa/frame_01_splash_draw.png` through `frame_06_settled_open.png`. *(No GIF is misrepresented as a live recording.)*

---

## 5. Local QA Evidence Locations (Gitignored)

- `tmp_frames/phase1a1_qa/ref_vs_1a1_exact_1895x876.png` *(exact 1:1 viewport comparison)*
- `tmp_frames/phase1a1_qa/before_vs_after_1440x900.png` *(Phase 1A vs Phase 1A.1)*
- `tmp_frames/phase1a1_qa/hero_{1895x876,1920x1080,1440x900,1366x768,768x1024,390x844}.png`
- `tmp_frames/phase1a1_qa/frame_{01_splash_draw,02_splash_flame,03_iris_reveal,04_centered_8dish,05_zoom_mid,06_settled_open}.png`
- `tmp_frames/phase1a1_qa/brush_halo_preview.png`
- `tmp_frames/phase1a1_qa/qa_1a1_report.json`

---

*Stopping after Phase 1A.1. Awaiting your explicit visual approval before starting Phase 1B or tagging Phase 1A.*
