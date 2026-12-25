# Phase 1B — Cinematic Interactive Rotating Dining Table Report

**Project:** `DineVerse` — Immersive 3D Dining and Smart Restaurant Management System *(temporary configurable identity)*  
**Branch:** `develop`  
**Pre-Phase-1B Local Checkpoint:** `20c06f0` *(local tag `pre-phase-1b-checkpoint` + bundle backup, not pushed)*  
**Status:** Complete — Awaiting Explicit Visual Approval Before Phase 1C *(no final Phase 1B completion tag created)*

---

## 1. Reference Choreography Extracted (`landing_page.mp4` `00:04.000–00:09.667` at 3 FPS)

- **Dish-to-Dish Rotation:** Smooth `~0.56–0.92 s` shortest-path / directional rotation (`power3.inOut`) with upright counter-rotation keeping every dish level (`0°` world angle), cross-fading per-dish warm background tones, and masked clip/translate text reveals.
- **In-Place Dish Focus:** Non-modal spotlight enlargement directly over the table — surrounding 7 dishes pull back and fade, warm linen vignette scrim fades up, dish enlarges smoothly with its painted acrylic brushstroke halo, tasting notes + `← BACK TO TABLE` pill appear, and mapped spice sprites burst outward from beneath the plate with thin ink leader lines and horizontal uppercase callout labels.
- **Mobile Focus Adaptation:** Focused plate anchors centered in lower half while mapped spices fan cleanly in an arched row above the plate with wrapped micro-labels and zero edge clipping.

---

## 2. Implemented Features & Visual Refinements

- **Authoritative Interactive Controller (`frontend/src/landing/animations/heroController.js`):**
  - Single state (`activeIndex`, continuous `tableAngle`, `isFocused`, `isDragging`).
  - Shortest-path angular wraparound (`8 ↔ 1` = exact `±45°`), explicit directional `←` / `→` arrows, all 8 interactive pagination tabs, clicking visible inactive dishes, `ArrowLeft` / `ArrowRight` / `Enter` / `Escape` keyboard support.
  - Angular pointer & touch drag calculated around the real cached table center (`Math.atan2`) with velocity inertia, nearest-`45°` snap, and `7 px` click-vs-drag threshold so drag release never triggers accidental dish focus.
  - Zero animation queues: rapid clicks cleanly kill/retarget active tweens.
  - Synchronized masked text reveals (`index`, `category`, 2-line title, description, price, FSSAI dietary square, pagination dot, per-dish background hue, and dish-tinted painted brush halo).
  - Non-modal FLIP dish-focus zoom + smooth exact-state reverse restoration (`Escape`, `← BACK TO TABLE`, clicking scrim, or clicking focused plate).
- **14 Extracted Indian Spice Sprites Mapped Across All 8 Dishes (`frontend/src/landing/data/heroDishes.js`):**
  1. `Hyderabadi Chicken Dum Biryani` → `saffron`, `mint`, `cardamom`, `cinnamon`, `star-anise`
  2. `Tandoori Chicken` → `dried-red-chilli`, `lemon`, `red-onion`, `mint`, `coriander`
  3. `Butter Chicken` → `dried-red-chilli`, `garlic`, `ginger`, `cinnamon`, `coriander`
  4. `Paneer Tikka` → `lemon`, `red-onion`, `green-chilli`, `mint`, `coriander`
  5. `Mutton Curry` → `dried-red-chilli`, `cardamom`, `cinnamon`, `garlic`, `coriander`
  6. `Chicken 65` → `curry-leaves`, `green-chilli`, `red-onion`, `lemon`, `garlic`
  7. `Dal Makhani` → `ginger`, `garlic`, `cardamom`, `cinnamon`, `coriander`
  8. `Gulab Jamun` → `saffron`, `pistachios`, `cardamom`
  - All 14 sprites are background-preloaded after hero entrance starts so first focus click is instant with zero decode stutter.
  - Sprites rotate independently from their horizontal pill labels for crisp editorial legibility.
- **Phase 1B Visual Corrections Applied:**
  - Raised desktop table anchor (`92vh` standard / `95vh` ultrawide) so the sweeping arc and adjacent dishes remain balanced across desktop aspect ratios.
  - Regenerated more richly pigmented burnt-orange acrylic brushstroke halo (`frontend/public/assets/hero/optimized/brush-halo.webp`, `110,452 B`) with per-dish tinting filters.
  - Refined luminous `1px` golden nav pill border + soft inner hairline glow.
  - Reduced circular table lettering dominance (`fill opacity 0.25`, SVG `opacity 0.72`).
  - Added `:focus-visible`-only crisp yellow ring on dishes (no default black rectangle on click/script focus).
  - Updated Dish #5 label to **Mutton Curry** matching approved list.

---

## 3. Automated QA & Live Animation Performance (Headless Edge CDP)

- **Wraparound:** `8 → 1` (`next`): **PASS** (`Δ = -45°`); `1 → 8` (`prev`): **PASS** (`Δ = +45°`).
- **Keyboard:** `ArrowRight` → idx `1`, `ArrowLeft` → idx `0`, `Escape` closes focus: **PASS**.
- **Rapid 5× Next Clicks:** Landed cleanly at exact idx **`5`** (zero lost clicks / dead zones): **PASS**.
- **Angular Mouse Drag:** Table rotated (`-360° → -315°`, idx `0 → 7`), `isFocused: false` (click-vs-drag discrimination verified): **PASS**.
- **All 8 Dishes Focus Open/Close Cycle:** **`8/8 PASS`**, `brokenIngs: []`, resize during active focus (`1440×900 → 1366×768 → 1440×900`) clean.
- **All 6 Viewports (`1895×876`, `1920×1080`, `1440×900`, `1366×768`, `768×1024`, `390×844`):** `overflowX: false`, `brokenImages: []`, `highResCount: 8` (`1024px`).
- **Live Animation Frame Profiling (`requestAnimationFrame`):**
  - **During active table rotation (78 samples):** `avgFrameMs: 16.56 ms` (**`60.4 FPS`**), `p95: 33.3 ms`, `max: 41.3 ms`.
  - **During active dish-focus & flying spice burst (131 samples):** `avgFrameMs: 8.78 ms` (**`114.0 FPS`**), `p95: 9.1 ms`, `max: 24.6 ms`.
- **Console / Network:** `0` console errors, `0` JS exceptions, `0` failed requests / 404s.
- **Production Build:** `npm --prefix frontend run build` passed in `528 ms` (`CSS 24.35 kB / gzip 5.89 kB`, `JS 112.14 kB / gzip 40.97 kB`).
- **Backend Verification:** `GET http://127.0.0.1:8000/api/health` and Vite proxy `GET http://localhost:5173/api/health` both returned `{"status":"ok",...}`; `pytest -v` passed (`1 passed in 1.23s`).

---

## 4. Local QA Evidence (Gitignored)

- `tmp_frames/phase1b_qa/ref_vs_1b_exact_1895x876.png` *(exact 1:1 reference comparison)*
- `tmp_frames/phase1b_qa/all_8_dishes_grid.png` *(all 8 active dish states)*
- `tmp_frames/phase1b_qa/dish_01_biryani.png` through `dish_08_gulabjamun.png`
- `tmp_frames/phase1b_qa/rot_mid_01_to_02.png` *(intermediate rotation frame)*
- `tmp_frames/phase1b_qa/focus_{biryani,biryani_mid,tandoori,gulabjamun,mobile_390x844}.png`
- `tmp_frames/phase1b_qa/open_{01_splash,02_iris_center,03_zoom,04_settled}.png`
- `tmp_frames/phase1b_qa/hero_{1895x876,1920x1080,1440x900,1366x768,768x1024,390x844}.png`
- `tmp_frames/phase1b_qa/qa_1b_report.json`

---

## 5. Remaining Differences & Limitations

1. **Brand Mark:** Temporary geometric SVG flame monogram + `DINE VERSE` wordmark pending Phase 7 final branding.
2. **Painted Halo:** Procedural acrylic WebP texture closely captures organic bristles & splatter; slightly cleaner than a physical painted scan.
3. **Touch Device Check:** Touch drag uses unified Pointer Events (`touch-action: none`) and was verified in headless Chromium emulation; physical mobile testing is recommended during manual review.
4. **Live Video Recording Limitation:** `ffmpeg` is not installed locally, so a live `.mp4` screen recording could not be encoded; real sequential browser PNG frames are saved directly instead.

---

*Stopping after Phase 1B. Both development servers remain running for manual inspection. Awaiting your explicit approval before starting Phase 1C or tagging Phase 1B.*
