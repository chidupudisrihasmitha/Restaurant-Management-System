# Phase 1A Implementation Report

**Project:** `DineVerse` — Immersive 3D Dining and Smart Restaurant Management System *(temporary configurable identity)*  
**Course:** Advanced Data Structures (ADS)  
**Branch:** `develop`  
**Pre-Phase-1A Asset Checkpoint:** `a1bcb49`  
**Status:** Complete — Awaiting User Review & Approval Before Phase 1B

---

## 1. Reference Inspection Findings

Directly observed from `references/landing_page.mp4` (`00:00–00:10`), `references/restaurant-premium-main/restaurant-premium-main/screenshots/01-hero-rotating-table.png` (`1895×876`), `README.md`, `HOW-WE-MADE.md`, `PROMPTS.md`, and `PSEUDOCODE.md`:

- **Splash Loader (`00:00–00:01.5`):** Dark espresso radial gradient, centered glowing vessel outline revealing flame and wordmark, exiting cleanly into the hero.
- **Sampled Palette (`01-hero-rotating-table.png`):** Background `#7B3314` (top-left) → `#6D2B0E` (mid) → `#56200A` (bottom) → `#391708` (top-right corner); nav pill `#991C2A` with gold outline; active pill & accents `#FED557` / `#F6B800`; ticker strip `#B41F2F`; linen cream `#DCBF9D`.
- **Typography:** `Anton` (400 condensed poster display for hero dish title & price) paired with `Archivo` (variable width `100..125`, weights `400..800` matching `Archivo Expanded`).
- **Hero Layout & Layering:** Floating rounded pill navbar (`HOME`, `COCKTAILS`, `MENU`, `KITCHEN`, `BOOK IN 3D`, `BOOK A TABLE →`), left editorial dish info panel (~31% width), oversized circular cream linen table entering from bottom-right with subtle inner rings and curved typography, 8 independent dishes positioned radially via polar coordinates, active dish brushstroke halo, bottom-right `OPEN NOW` pill, and persistent bottom crimson ticker.
- **Mobile Adaptation (`landing_page.mp4` `00:02–00:09`):** Stacked vertical layout — compact pill header with menu toggle, dish metadata/title/price/CTA above, generous cropped linen table arc rising across the lower half displaying the active dish at 12 o'clock.

---

## 2. Asset Optimization Pipeline & Quantitative Results

Tooling: `frontend/scripts/optimize_hero_assets.py` (Python 3.13 + Pillow 13.0, OpenCV 4.13, NumPy 2.4, SciPy 1.18). All 10 original master assets were kept **100% unmodified**. Optimized web variants live under `frontend/public/assets/hero/optimized/`.

### Dishes (8 RGBA WebP, normalized center & `904px` visible diameter on `1024×1024` + `512×512` fast-paint pairs)

| Dish ID | Master Size | Master Dims | Master BBox | Speckles Removed | Opt `1024` Size | Opt `512` Size | Alpha |
|---|---:|---|---|---:|---:|---:|---|
| `dish-biryani` | 2,923,820 B | `1254×1254` | `(13,15)-(1202,1225)` | 0 | 303,648 B | 89,404 B | RGBA |
| `dish-tandoori` | 2,934,323 B | `1254×1254` | `(18,23)-(1203,1228)` | 1 | 300,294 B | 90,616 B | RGBA |
| `dish-butterchicken` | 2,657,649 B | `1254×1254` | `(26,38)-(1194,1227)` | 1 | 277,792 B | 83,718 B | RGBA |
| `dish-paneer` | 2,839,075 B | `1254×1254` | `(20,33)-(1196,1232)` | 2 | 309,818 B | 88,708 B | RGBA |
| `dish-mutton` | 2,698,202 B | `1254×1254` | `(15,30)-(1191,1230)` | 0 | 288,658 B | 84,506 B | RGBA |
| `dish-chicken65` | 2,798,862 B | `1254×1254` | `(15,22)-(1204,1234)` | 0 | 278,166 B | 83,392 B | RGBA |
| `dish-dal` | 2,820,939 B | `1254×1254` | `(10,22)-(1200,1231)` | 0 | 274,320 B | 82,706 B | RGBA |
| `dish-gulabjamun` | 2,647,027 B | `1254×1254` | `(4,15)-(1206,1232)` | 0 | 244,876 B | 75,228 B | RGBA |
| **Total (8 Dishes)** | **22,319,897 B** | — | — | **4** | **2,277,572 B (−89.8%)** | **678,278 B (−97.0%)** | — |

### Linen Texture (`linen.webp`)
- Master: `3,267,619 B` (`1254×1254` RGB)
- Optimized `1024×1024` seamless WebP: **`286,056 B` (−91.2%)**; `512×512`: `61,328 B`
- Edge seam difference: L–R `10.52 → 10.54`, T–B `11.97 → 7.33` (texture weave preserved cleanly)

### Ingredient Sprite Extraction (14 Indian Spices & Garnishes from `props-grid.webp`)
- Master sheet: `1,708,437 B` (`1254×1254` RGBA)
- Combined 14 extracted sprites: **`272,368 B` (−84.1%)**
- Because row 0 dried red chilli stems overlapped horizontally with green chilli tips (`x ≈ 320–330`), connected-component extraction with hue-aware classification separated all 14 sprites with zero clipped stems:
  `dried-red-chilli`, `green-chilli`, `garlic`, `ginger`, `star-anise`, `cinnamon`, `cardamom`, `coriander`, `mint`, `curry-leaves`, `lemon`, `red-onion` *(transparent ring interiors preserved)*, `saffron` *(individual strands intact)*, `pistachios`.
- Visually inspected on crimson, cream linen, black, and white contact sheets — zero halo artifacts or clipping.

---

## 3. Files Created & Modified

- **Config & Brand:** `frontend/index.html`, `frontend/src/shared/brandConfig.js`, `frontend/src/landing/data/heroDishes.js` *(provisional prices/descriptions marked explicitly)*
- **Styles:** `frontend/src/landing/styles/{tokens.css, splash.css, nav.css, hero.css}`
- **Components & Motion:** `frontend/src/landing/components/{splashLoader.js, navigation.js, heroSection.js}`, `frontend/src/landing/animations/heroEntrance.js`, `frontend/src/landing/index.js`, `frontend/src/main.js`
- **Tooling:** `frontend/scripts/optimize_hero_assets.py`
- **Optimized Assets:** `frontend/public/assets/hero/optimized/` (`linen.webp`, `linen-sm.webp`, 16 dish WebPs, 14 prop WebPs)
- **Backend / Database / Later Phases:** **Untouched.**

---

## 4. Visual, Functional & Performance QA (Headless Edge CDP)

- **Browser:** Microsoft Edge headless (`msedge.exe`) via CDP against live Vite (`localhost:5173`) + FastAPI (`127.0.0.1:8000`)
- **Console errors:** `0`
- **JS exceptions:** `0`
- **Network failures / 404s:** `0` *(added inline SVG favicon to eliminate `/favicon.ico` 404)*
- **Viewports checked (`1920×1080`, `1440×900`, `1366×768`, `768×1024`, `390×844`):**
  - `overflowX`: `false` on all 5
  - `brokenImages`: `[]` on all 5
  - `dishCount`: `8` on all 5
  - `splashHidden`: `true` on all 5
- **Performance (local Vite dev server, post-cache warm run):** `DOMContentLoaded: 334 ms`, `loadEventEnd: 411 ms`, `33` resources loaded.
- **Production build:** `npm --prefix frontend run build` succeeded in `498 ms` (`dist/index.html 1.40 kB`, `index.css 18.03 kB / gzip 4.55 kB`, `index.js 95.70 kB / gzip 36.10 kB`).
- **Backend health check:** `GET /api/health` and Vite proxy `GET http://localhost:5173/api/health` both `ok`; `pytest -v` → `1 passed in 1.07s` (existing Starlette `httpx2` deprecation warning unchanged).

---

## 5. Local QA Artifact Locations (Gitignored)

- Contact sheets: `tmp_frames/hero_qa/{dishes_4bg_contact_sheet.png, props_4bg_contact_sheet.png, dishes_before_after.png, linen_seam_before_after.png, asset_metrics.json}`
- Screenshots: `tmp_frames/phase1a_qa/{hero_1920x1080.png, hero_1440x900.png, hero_1366x768.png, hero_768x1024.png, hero_390x844.png, side_by_side_comparison.png}`
- Opening animation sequence: `tmp_frames/phase1a_qa/opening_sequence.gif` *(assembled from captured real browser PNG frames because `ffmpeg` is not installed locally)*

---

## 6. Remaining Visual Differences (Honest Audit)

1. **Brand Mark:** Clean geometric SVG flame monogram + `DINE VERSE` wordmark used temporarily until Phase 7 final branding approval (vs reference custom `THE WOK` flame wordmark).
2. **Active Dish Halo:** Rendered as layered organic SVG brush strokes + radial glow rather than a painted raster brushstroke texture.
3. **Table Linen Tone:** Approved `linen.webp` master is slightly brighter than the reference's darker warm lighting pass; softened via radial CSS shading without modifying the master texture.
4. **Screen Recording Format:** Captured as animated GIF (`opening_sequence.gif`) rather than `.mp4` because `ffmpeg` is unavailable locally.
5. **Interactive Scope:** Drag-to-rotate, dish switching, dish-focus zoom, and flying ingredient burst animations are deferred to **Phase 1B** per strict phase boundaries.

---

*Stopping after Phase 1A. Ready for your review and explicit approval before starting Phase 1B.*
