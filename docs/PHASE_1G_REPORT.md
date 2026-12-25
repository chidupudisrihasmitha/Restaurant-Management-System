# Phase 1G Report — Cinematic Fire & Steam Theatre & Premium Animated Footer

**Project:** `DineVerse` — Immersive 3D Dining and Smart Restaurant Management System *(temporary configurable identity)*  
**Branch:** `develop`  
**Verified Baseline Commit:** `061fe81` *(Phase 1F Complete)*  
**Pre-Phase 1G Checkpoint:** `pre-phase-1g-checkpoint` (`061fe81`)  
**Status:** Complete — **Full Landing Page Complete (Phases 1A–1G)!** Awaiting Manual Visual Approval before starting **Phase 1H**

---

## 1. Summary of Scope Delivered

Phase 1G delivers the grand finale of the DineVerse landing page immediately after **Every Night Has a Mood**:
1. **Upper & Lower Outlined Typography Marquees:** Opposing oversized outlined CSS marquees (`THE ART OF COOKING` above, `FIRE ◆ STEAM ◆ FLAVOUR ◆ SOUL` below) that pause automatically offscreen and honor `prefers-reduced-motion`.
2. **Fire & Steam Interactive Split-Video Theatre (`#fire-steam`):** Rounded dark frame (`~89% W`, `28px` radius) pairing **live clay tandoor chicken flames (`FIRE`)** against **copper Hyderabadi dum biryani handi steam (`STEAM`)** using pure GPU `clip-path` wiping (`0..100%` single authoritative state), a **3D antique-brass tactile drag handle** (`role="slider"`, pointer capture, click-to-jump, keyboard arrows/`Home`/`End`), gentle introductory auto-sweep yielding permanently to manual input, lazy dual H.264 video loading (`preload="none"`, `IntersectionObserver` play/pause, hidden-tab pause, accessible Pause/Play toggle), top-center **`BOOK A TABLE →`** CTA, and top-right **`Pick your seat in 3D`** preview card.
3. **Premium Animated DineVerse Footer (`#site-footer`):** Full-bleed burgundy-to-espresso gradient, antique-gold hairlines, **`INDIAN SOUL. UNFORGETTABLE EXPERIENCES.`**, real working internal section links (`Explore` & `Experiences`), honest placeholder-only `Visit Us` copy (zero invented addresses/phones/hours or dead social buttons), oversized scroll-revealed metallic gold **`DINEVERSE`** wordmark, and smooth **`BACK TO TOP ↑`** button powered by the single existing `Lenis` instance.

---

## 2. Asset Verification & Non-Destructive Optimization

Approved masters located inside `frontend/public/assets/fire stream/` (preserved untouched) were processed by `frontend/scripts/optimize_phase1g_assets.py` into `frontend/public/assets/fire-steam/optimized/`:

| Asset | Master Specs | Runtime Output | Savings |
|---|---|---|---|
| `fire-poster.png` | `1672×941` RGB PNG (`2,325.4 KB`) | `1600×900` WebP (`185.6 KB`) + `960×540` (`79.9 KB`) | **`−92.0%`** |
| `steam-poster.png` | `1672×941` RGB PNG (`2,229.8 KB`) | `1600×900` WebP (`156.5 KB`) + `960×540` (`67.8 KB`) | **`−93.0%`** |
| `fire-loop.mp4` | `1280×720`, `24fps`, `8s`, H.264 (`2,700.0 KB`) | Tracked via narrow `.gitignore` exception | Retained crisp |
| `steam-loop.mp4` | `1280×720`, `24fps`, `8s`, H.264 (`2,137.2 KB`) | Tracked via narrow `.gitignore` exception | Retained crisp |

---

## 3. Files Created & Modified

**Added:**
- [fireSteamSection.js](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/landing/components/fireSteamSection.js) — Outlined marquees + split-video theatre + dual lazy video lifecycle.
- [footerSection.js](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/landing/components/footerSection.js) — Semantic footer, metallic `DINEVERSE` wordmark reveal, and `Back to Top`.
- [phase1g.css](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/landing/styles/phase1g.css) — Scoped styles for marquees, theatre, 3D brass handle, and footer.
- [optimize_phase1g_assets.py](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/scripts/optimize_phase1g_assets.py) — Non-destructive optimization pipeline.
- `frontend/public/assets/fire-steam/optimized/` — 4 responsive WebP posters + 2 tracked runtime H.264 MP4s.
- [PHASE_1G_REFERENCE_ANALYSIS.md](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/docs/PHASE_1G_REFERENCE_ANALYSIS.md).

**Modified:**
- [.gitignore](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/.gitignore) — Added narrowly scoped exceptions ONLY for `!frontend/public/assets/fire-steam/optimized/fire-loop.mp4` and `!frontend/public/assets/fire-steam/optimized/steam-loop.mp4` (raw masters and reference videos remain ignored).
- [index.js](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/landing/index.js) — Mounted Fire & Steam + Footer into the single `Lenis` + `GSAP ScrollTrigger` pipeline; exposed `window.__DINEVERSE_1G__`.
- [IMPLEMENTATION_ROADMAP.md](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/docs/IMPLEMENTATION_ROADMAP.md) & [README.md](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/README.md).

---

## 4. QA, Performance & Regression Results

| Check | Result |
|---|---|
| Frontend production build (`vite build`) | **PASS** (`2.16s`, `96.24 kB` CSS / `18.53 kB` gzip, `287.63 kB` JS / `95.41 kB` gzip) |
| Backend pytest (`backend/tests/test_health.py`) | **PASS** (`1 passed in 1.20s`) |
| Dual video lifecycle (lazy at hero → both playing in view → toggle pause) | **PASS** |
| Divider wipe FPS (`55` samples across continuous scrub) | **60.0 FPS** (`avg 16.66 ms`, `p95 16.9 ms`, `max 17.0 ms`) |
| Back to Top from bottom (`scrollY` through all pinned sections) | **PASS** (`scrollY = 0`) |
| Hero & Phase 1C regressions (`next()`, `Biryani + Chicken 65 = ₹470`) | **PASS** |
| All 8 viewports (`1920×1080` down to `360×800`) | **PASS** (`overflowX: false`, `brokenImages: []`) |
| Console errors / JS exceptions / HTTP ≥ 400 | **0 / 0 / 0** |

---

## 5. Local Visual Evidence (Gitignored)

Saved in `tmp_frames/phase1g_qa/`:
- `compare_fire_steam.png` — Side-by-side reference vs DineVerse Fire & Steam.
- `fs_split_000.png`, `fs_split_025.png`, `fs_split_050.png`, `fs_split_075.png`, `fs_split_100.png`.
- `footer_desktop_1600x900.png`, `vp_firesteam_390x844.png`, `vp_footer_390x844.png`.

---

## 6. Known Limitations & Phase 1H Carry-Over

- `ffmpeg` unavailable locally; retained the already-compact H.264 `1280×720` runtime clips (`2.64 MB` & `2.09 MB`).
- Occasional Phase 1F beverage reel frame-time spike (`58.3 ms`) remains queued for **Phase 1H** cross-section performance profiling.
- Footer `Visit Us` retains honest placeholder text until Phase 7 final branding.
