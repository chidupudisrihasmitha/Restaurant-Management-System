# Reference Audit

**Project:** Restaurant Management System  
**Directory Audited:** `references/` (renamed from `refernces/` in Phase 0A; contents preserved unchanged)  
**Audit Date:** 2026-12-25

---

## 1. Complete Inventory of Supplied Materials

### 1.1 Videos
| File | Size (bytes) | Duration | Status | Analysis Method |
|---|---:|---:|---|---|
| `references/landing_page.mp4` | 12,690,545 | ~64.0 s (`64033 ms`) | Present | Direct video frame inspection (`0.5 FPS` across full duration, side-by-side Desktop + Mobile recording) |
| `references/table_booking.mp4` | 12,993,276 | ~66.0 s (`66033 ms`) | Present | Direct video frame inspection (`0.5 FPS` across full duration, laptop screen recording) |
| `current_implementation.mp4` | — | — | **NOT PRESENT** | Missing from `references/` and workspace; no claims made |

> **FFmpeg Note:** `ffmpeg` is not installed in the system `PATH`. Direct frame-sampled video reading was used successfully instead.

### 1.2 Extracted Reference Repository: `references/restaurant-premium-main/restaurant-premium-main/`
- **Documentation:** `README.md`, `HOW-WE-MADE.md`, `PROMPTS.md`, `PSEUDOCODE.md`
- **Screenshots (9 PNGs):**
  - `01-hero-rotating-table.png`
  - `02-set-your-own-table.png`
  - `03-kitchen.png`
  - `04-dining-strips.png`
  - `05-cocktail-reel.png`
  - `06-offers.png`
  - `07-menu-book.png`
  - `08-fire-and-steam.png`
  - `09-every-night-has-a-mood.png`
- **Extra archive present:** `references/restaurant-premium-main/3d-table-booking-main.zip` (24,018,450 bytes) — preserved unchanged.

### 1.3 Extracted Reference Repository: `references/3d-table-booking-main/3d-table-booking-main/`
- **Documentation:** `README.md`, `docs/how-we-made-it.md`, `docs/recreation-prompts.md`, `docs/CREDITS.md`, `.gitignore`
- **Screenshots (11 PNGs, all at Sunset mood):**
  - `sunset-01.png` — Dining room wide view facing bar
  - `sunset-02.png` — Dining room looking out to sea through jali screens
  - `sunset-03.png` — Bar counter with arched back-lit niches and brass stools
  - `sunset-04.png` — Banquette lounge wall with paintings and ceiling beams
  - `sunset-05.png` — Dining Room `Table 11 · Seat 2` selected with bottom seat bar
  - `sunset-06.png` — Ocean Terrace `Table 26 · Seat 2` selected beside pool
  - `sunset-07.png` — Sunset Deck `Table 37 · Seat 1` selected (Unavailable state)
  - `sunset-08.png` — Reservation sheet ("Confirm your table" two-column ticket)
  - `sunset-09.png` — Ocean Terrace hover tooltip (`Table 24 · Booked`)
  - `sunset-10.png` — Top-down Floor Plan overlay with 7 zones and availability
  - `sunset-11.png` — Banquette Lounge `Table 1 · Sofa seat 1` selected

---

## 2. Key Architectural Findings Across Both References

1. **No source code included:** Both reference repositories are *making-of* documentation packs (screenshots, prompts, pseudocode, credits). All implementation in this project must be built fresh.
2. **Landing Page Philosophy (`restaurant-premium-main`):**
   - Single data-driven content file feeding hero table, build-your-own table, menu book, cocktails, offers, and bar nights.
   - Editorial high-contrast palette (deep crimson, sun yellow, warm cream, white), wide/condensed display typography (`Archivo Expanded` + `Anton` noted in `PROMPTS.md`).
   - Scroll-driven interactions without a 3D engine (CSS 3D `rotateY` menu book, pinned horizontal cocktail reel, SVG jelly ribbon, drag-wipe split video).
   - Separate mobile layout ergonomics (not mere scaling).
3. **3D Booking Philosophy (`3d-table-booking-main`):**
   - Walkable beach restaurant built in Three.js + Vite with post-processing (bloom, screen-space sun shafts, 17×17×17 colour grade LUT, film tone/grain, sharpen).
   - Real licensed assets (Sketchfab CC BY 4.0 + Poly Haven CC0) simplified and compressed via `@gltf-transform/cli` (`meshopt` + `WebP`).
   - Guest-first control: no forced tours or booking pop-ups on arrival; click any seat/chair to inspect and book.
   - Poster-first loading targeting `< 4 s` first frame at 50 Mbps.

---

## 3. Blockers & Missing Reference Inputs

- **`current_implementation.mp4` is missing** from `references/`. Please supply it if a visual diff against the previous implementation recording is required.
- **No actual source assets (GLBs, HDRIs, dish PNGs, kitchen MP4s)** are included in the reference repos—only documentation, credits/URLs, and screenshots. See `docs/ASSET_INVENTORY.md`.
- **Note on video watermark:** Both `landing_page.mp4` and `table_booking.mp4` are social-media recordings containing creator overlays (`@genz.webdeveloper`) and framing text; UI structure should be modeled cleanly without copying any watermark overlays.

---

## 4. DineVerse Scope & Direct Indian Cuisine Direction (Phase 0B Update)

- **Project Identity:** `DineVerse — Immersive 3D Dining and Smart Restaurant Management System` (temporary, configurable until Phase 7 branding approval).
- **Content Strategy:** Generate Indian food assets, Indian spice/ingredient sprites, and Indian cooking videos directly from Phase 1A onward while keeping UI composition, section order, palette, typography, animations, and 3D architectural layout strictly faithful to the audited references.
