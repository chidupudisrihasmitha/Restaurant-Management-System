# Phase 1C Report — Set Your Own Table

**Project:** `DineVerse` — Immersive 3D Dining and Smart Restaurant Management System *(temporary configurable identity)*  
**Branch:** `develop`  
**Pre-Phase 1C Checkpoint:** `pre-phase-1c-impl-checkpoint` (`60c54c8`)  
**Status:** Complete — Awaiting Manual Visual Approval before starting **Phase 1D**

---

## 1. Summary of Scope Delivered

Phase 1C implements the interactive **Set Your Own Table** experience directly below the hero crimson marquee divider ribbon, matching the reference three-column composition (`02-set-your-own-table.png`, `1895×872`) and sequence (`landing_page.mp4`, `00:09.5–00:19.0`) with DineVerse's Indian cuisine inventory.

**Preserved untouched:**
- Splash loader, floating pill navigation, hero rotating dining table, dish-focus spotlight, and 14-sprite spice constellation (`Phase 1A–1B.1`).
- Python FastAPI backend, SQLite plan, API contract, and `main` branch (`d529e8d`).
- All master image assets (`frontend/public/assets/hero/` and `frontend/public/assets/tables/dishes/`).
- Deferred to **Phase 1D**: mini category icon strip (`00:17–00:18.5`) and The Kitchen video banner.

---

## 2. Asset Verification & Optimization

The 12 newly supplied master assets live inside `frontend/public/assets/tables/dishes/` (plural `tables/`). Using `frontend/scripts/optimize_table_assets.py` (reusing the non-destructive helpers from `optimize_hero_assets.py`), all 12 masters were inspected, cleaned, centered, normalized to a `904px` plate diameter on a `1024×1024` RGBA canvas, and exported to `1024px` and `512px` WebP derivatives. Originals remain untouched.

| Metric | Value |
|---|---|
| New master assets verified | **12** (`1254×1254` RGBA PNG/WebP) |
| Combined master size | **34.00 MB** |
| Combined `1024px` optimized WebP | **3.28 MB** (−90.3%) |
| Combined `512px` optimized WebP | **0.99 MB** (−97.1%) |
| Stray artifact cleanup | 3 disconnected speckles removed from `dish-shahi-tukda` |
| Reused hero assets | 8 dishes + `linen.webp` (unmodified) |
| Visual 4-background QA contact sheet | Clean on crimson, linen, black, and white — zero halos |

---

## 3. Menu Inventory (20 Real Dishes Across 5 Categories)

All hero prices are preserved verbatim. Prices assigned to the 12 newly added dishes are **provisional demonstration prices** for Phase 1C UI verification:

| Category | Count | Dishes |
|---|---|---|
| **TO START** | 4 | Chicken 65 (`₹475`), Paneer Tikka (`₹495`), Crispy Vegetable Samosa (`₹295`*), Garlic Chilli Gobi (`₹365`*) |
| **FROM THE TANDOOR** | 5 | Tandoori Chicken (`₹595`), Mutton Seekh Kebab (`₹625`*), Malai Chicken Tikka (`₹545`*), Garlic Butter Naan (`₹125`*), Tandoori Roti (`₹65`*) |
| **CURRIES & GRAVIES** | 3 | Butter Chicken (`₹545`), Mutton Curry (`₹695`), Dal Makhani (`₹445`) |
| **BIRYANI & RICE** | 3 | Hyderabadi Chicken Dum Biryani (`₹645`), Vegetable Pulao (`₹385`*), Jeera Rice (`₹265`*) |
| **SOMETHING SWEET** | 5 | Gulab Jamun (`₹245`), Rasmalai (`₹265`*), Shahi Tukda (`₹285`*), Gajar Ka Halwa (`₹255`*), Mango Kulfi (`₹225`*) |

*\*Provisional demonstration pricing.*

---

## 4. Files Created & Modified

**Added:**
- [tableMenu.js](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/landing/data/tableMenu.js) — Authoritative 20-dish catalog, 5 categories, and sessionStorage key.
- [buildTable.css](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/landing/styles/buildTable.css) — Three-column layout, CSS walnut rim, reused linen surface, pre-composited contact shadows, notched/perforated/serrated tilted paper receipt, tablet/mobile layouts + sticky bottom summary bar.
- [buildTableSection.js](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/landing/components/buildTableSection.js) — Single reactive `orderMap`, `sessionStorage['dineverse_preorder_v1']` persistence, deterministic slot layouts (0–8 visible + overflow pill), non-destructive plate click highlighting, honest booking-unavailable toast.
- [buildTableMotion.js](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/landing/animations/buildTableMotion.js) — ScrollTrigger entrance, staggered tab row reveal, curved split-X/Y flying plate arrival, smooth plate reflow, exit animation, subtle pulse highlight.
- [optimize_table_assets.py](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/scripts/optimize_table_assets.py) — Non-destructive optimization pipeline for the 12 new dishes.
- `frontend/public/assets/tables/dishes/` — 12 masters + 24 optimized WebP derivatives (`1024px` + `512px`).
- [PHASE_1C_REFERENCE_ANALYSIS.md](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/docs/PHASE_1C_REFERENCE_ANALYSIS.md) — Pre-implementation reference analysis.

**Modified:**
- [tokens.css](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/landing/styles/tokens.css) — Enabled vertical document scrolling (`overflow-x: clip; overflow-y: auto;`).
- [hero.css](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/landing/styles/hero.css) — Positioned crimson marquee ticker as in-flow divider ribbon between Hero and Set Your Own Table; adjusted hero height and open-now pill offset.
- [index.js](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/landing/index.js) — Single `Lenis` instance synced with `GSAP ScrollTrigger`, mounted `buildTable.section`, exposed `window.__DINEVERSE_TABLE__`.
- [IMPLEMENTATION_ROADMAP.md](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/docs/IMPLEMENTATION_ROADMAP.md) & [README.md](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/README.md) — Updated status to Phase 1C complete.

---

## 5. Key Implementation & Visual Polish Details

- **Starts Empty:** Fresh sessions start with an empty linen table and subtle dashed invitation ring (`Your Table / Tap + to place a dish`) that fades smoothly on the first add.
- **Deterministic Table Layouts:** `0` empty, `1` centered, `2` side-by-side, `3` triangle, `4` 2×2 grid, `5` pentagon ring, `6–8` balanced circular ring (`ringR: 0.56, plateSize: 0.228` for 8 plates), and `>8` capped at 8 visible plates with a crisp `+N MORE DISH ON RECEIPT` pill clear of all plate badges.
- **Curved Plate Flight:** Pressing `+` spawns a temporary flying dish clone that arcs along split horizontal/vertical eases from the menu thumbnail onto its target slot on the linen table while existing plates smoothly reflow.
- **Non-Destructive Plate Click:** Clicking a placed plate highlights its corresponding menu row and receipt line with a subtle pulse; it never accidentally removes the dish. Decrement happens via dedicated `−` buttons on the receipt, and `CLEAR TABLE` clears all items.
- **Notched Paper Receipt:** Tilted (`-1.3°`), diagonal-striped crimson header (`#A91C3F`→`#6D0C1F`), `#FDF6ED` itemized body, perforated divider with semicircular white notches, `#F7E7DB` total stub, serrated bottom mask, and `#F9C21F` `ORDER WITH MY BOOKING` CTA (displays an honest toast explaining booking submission is not yet integrated).
- **Polish Pass Refinements:** Added top clearance (`clamp(92px, 11vh, 116px)` desktop, `80px` mobile) below the fixed floating navbar; enlarged the walnut table to `clamp(340px, 40.5vw, 754px)` to match the reference `1895×872` proportion; tightened tab padding so 5 tabs wrap cleanly `3 + 2` on desktop; refined the 8-plate ring and overflow pill spacing so zero badges collide.

---

## 6. QA, Performance & Verification Results

All automated checks ran cleanly against live dev servers (`http://localhost:5173/` and `http://127.0.0.1:8000/api/health`):

| Check | Result |
|---|---|
| Frontend production build (`vite build`) | **PASS** (`39.11 kB` CSS / `8.40 kB` gzip, `201.34 kB` JS / `71.26 kB` gzip) |
| Backend pytest (`backend/tests/test_health.py`) | **PASS** (`1 passed in 4.43s`; existing Starlette `httpx` deprecation warning) |
| Live health endpoints (`:8000` & Vite proxy `:5173`) | **PASS** (`{"status":"ok","service":"Restaurant Management System API","phase":"0"}`) |
| Hero regression (`next()` + `openFocus()`) | **PASS** (`idx_after_next: 1`, `focus_ok: true`) |
| Menu categories & total items | **PASS** (`4 + 5 + 3 + 3 + 5 = 20`) |
| Receipt arithmetic (`8 items`) | **PASS** (`₹3,870`, exact match) |
| Crowded overflow (`9 unique dishes`) | **PASS** (`8 visible plates`, `"+1 more dish on receipt"`) |
| Plate click safety (no deletion) | **PASS** (`true`) |
| Session persistence across reload | **PASS** (`true`) |
| Decrement & Clear Table | **PASS** (`true` / `true`) |
| Uninterrupted Scroll FPS (`75` samples) | **70.3 FPS** (`avg 14.22 ms`, `p95 50.8 ms`, `max 167.3 ms`) |
| Uninterrupted Plate Flight + Reflow FPS (`104` samples) | **108.5 FPS** (`avg 9.21 ms`, `p95 16.4 ms`, `max 33.5 ms`) |
| All 6 viewports (`1895×876`, `1920×1080`, `1440×900`, `1366×768`, `768×1024`, `390×844`) | **PASS** (`overflowX: false`, `brokenImages: []` on every viewport) |
| Console errors / JS exceptions / HTTP ≥ 400 | **0 / 0 / 0** |

---

## 7. Local Visual Evidence (Gitignored)

Stored locally under `tmp_frames/phase1c_qa/` (excluded from Git):
- `ref_vs_1c_exact_1895x872.png` — Side-by-side original reference vs Phase 1C at exact `1895×872`.
- `table_00_empty.png`, `table_mid_flight.png`, `table_01_one.png` – `table_05_five.png`, `table_qty_badges.png`, `table_09_crowded.png`.
- `cat_01_to-start.png` – `cat_05_something-sweet.png`.
- `scroll_transition_mid.png` — Hero-to-table crimson marquee transition.
- `vp_1895x876.png`, `vp_1920x1080.png`, `vp_1440x900.png`, `vp_1366x768.png`, `vp_768x1024.png`, `vp_390x844.png`.
- `table_dishes_4bg_contact_sheet.png` — 4-background alpha transparency QA sheet.

---

## 8. Remaining Limitations

- **Video recording:** `ffmpeg` is not installed in this environment, so live motion was verified via sequential headless Edge CDP frames (`table_mid_flight.png`, `scroll_transition_mid.png`, etc.) and real `requestAnimationFrame` FPS telemetry rather than a captured `.mp4`.
- **Booking submission:** `ORDER WITH MY BOOKING` preserves the preorder in `sessionStorage['dineverse_preorder_v1']` and honestly notifies the user that reservation submission will be connected in later phases (Phase 4/5/6).
- **Mini category strip:** Deferred to **Phase 1D** as specified, where it transitions naturally into The Kitchen section.
