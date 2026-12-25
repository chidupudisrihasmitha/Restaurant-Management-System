# Phase 1E — Scroll-Driven 3D Menu Book & Inline Booking Card: Reference Analysis & Asset Planning

**Project:** `DineVerse` — Immersive 3D Dining and Smart Restaurant Management System *(temporary configurable identity)*  
**Branch:** `develop`  
**Verified Baseline Commit:** `e1e28be` *(Phase 1D.1 `a720361` + Global Menu Pricing Revision `e1e28be`)*  
**Local Checkpoint:** `pre-phase-1e-checkpoint` → `e1e28be` *(recoverable, `main` untouched at `d529e8d`)*  
**Scope:** Detailed reference analysis and asset planning **only** — no Phase 1E code implemented, no assets generated, backend untouched.

---

## 1. Current Project Baseline & Checkpoint

- **Phase 1D.1 Runtime Video Git Fix:** **Complete** (`a720361`) — `!frontend/public/assets/kitchen/optimized/kitchen-fire-loop.mp4` (`2.72 MB` H.264) is tracked in Git while all reference videos and raw masters remain ignored.
- **Global Menu Pricing Revision:** **Complete** (`e1e28be`) — single authoritative [menuPrices.js](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/landing/data/menuPrices.js) consumed by Hero (`heroDishes.js`), Set Your Own Table & Receipt (`tableMenu.js`), and Signature Combos (`kitchenData.js`). Verified `vite build` PASS, live receipt math PASS (`₹470` for Biryani + Chicken 65), `120.0 FPS` scroll, `97.1 FPS` accordion, `0` errors across all 8 viewports.
- **Live Dev Servers (running persistently):** `http://localhost:5173/` and `http://127.0.0.1:8000/api/health`.

---

## 2. Reference Video Timeline (`landing_page.mp4`, `00:23.00–00:39.00`)

Extracted **65 frames at `4 FPS`** via OpenCV into Gitignored `tmp_frames/phase1e_ref/` (`sheet_1.png`–`sheet_4.png`), alongside `references/restaurant-premium-main/restaurant-premium-main/screenshots/07-menu-book.png` (`1917×802`).

| Timestamp | Observed Event | Verified vs Proposed |
|---|---|---|
| `00:23.00–00:24.75` | Phase 1D 9 expanding dining strips sit above the crimson marquee divider ribbon. | Verified |
| `00:25.00–00:25.50` | **Closed Hardcover Menu Book** enters centered on crisp light canvas (`#FFFFFF`) with oversized faint blush decorative typography behind it. Right-side cream paper stack edge visible. | Verified |
| `00:25.50–00:25.75` | Front cover pivots left around the spine (`rotateY(-180°)`), smoothly shifting the book horizontally from closed-center to open-spread-center. | Verified |
| `00:26.00–00:26.50` | **Spread 1** (`Welcome` + Chapter I `Dim Sum`): photo + chapter index (`03`, `05`, `07`, `09`, `11`) left, dish rows right. | Verified |
| `00:27.00–00:28.00` | **Spread 2** (Chapter II `From the Wok`): dramatic full-page fire photo left, dish rows right. | Verified |
| `00:28.25–00:29.25` | **Spread 3** (Chapter III `Roast`): editorial kitchen photo left, dish rows right. | Verified |
| `00:29.50–00:30.50` | **Spread 4** (Chapter IV `Noodles & Rice`): editorial dish photo left, dish rows right. | Verified |
| `00:30.75–00:31.75` | **Spread 5** (Chapter V `Bar & Tea`): moody bar photo left, beverage rows right. | Verified |
| `00:32.00–00:33.00` | **Spread 6** (Final Tasting & Closing): tasting combo box left, centered emblem & closing mark right. | Verified |
| `00:33.25–00:38.00` | **Inline Booking Card (`BOOK A TABLE.`)** scrolls in: dark burgundy/espresso rounded container with left rotating photo panel, date/time chips, zone photo chips, guest stepper, inputs, yellow & outlined CTAs. Mobile puts photo across the top as a compact cover. | Verified |
| `00:38.25–00:38.75` | Transition into Phase 1F: crimson wavy **jelly ribbon** + **`DANGEROUSLY DELICIOUS.`** cocktail reel. | Verified |

---

## 3. Extracted Reference Frames (Local, Gitignored)

Stored in `tmp_frames/phase1e_ref/`:
- `frame_23.00s.png` – `frame_39.00s.png` (`65` frames at `0.25 s` intervals).
- `sheet_1.png` (`23.00s–26.75s`), `sheet_2.png` (`27.00s–30.75s`), `sheet_3.png` (`31.00s–34.75s`), `sheet_4.png` (`35.00s–38.75s`).

---

## 4. Menu Book Layout Analysis (`07-menu-book.png`, `1917×802`)

- **Background:** Crisp `#FFFFFF` canvas with oversized ultra-faint rose/blush decorative watermark glyphs (`opacity ~0.06–0.08`) behind the book.
- **Header:** Centered eyebrow `— THE MENU —` (`#A91C3F`) + massive condensed `Anton` headline **`OPEN THE BOOK`** (`#A91C3F` + `#F9C21F`).
- **Pinned Scroll Section:** Per `PSEUDOCODE.md`, `section height = viewport × (1 + pages × 0.8)` (`~6 × 0.8 = 4.8` viewports of scroll travel for 6 page turns — **verified smooth, reversible, zero scroll-trap**).
- **Bottom Jump Navigation Bar:** Two circular crimson arrow buttons (`←`, `→`) flanking a white rounded pill bar holding **7 chapter jump chips** (`COVER` + 5 chapters + `TASTING`), active chip solid sun yellow (`#F9C21F`).
- **Tiny Silk Bookmark Ribbon:** Subtle crimson ribbon tail peeking slightly below the bottom right page.

---

## 5. Book Geometry Analysis (`07-menu-book.png`, Measured vs Estimated)

| Property | Measured / Reference Value | Normalized | Status |
|---|---|---|---|
| Open double-page spread | `836 × 583 px` (`x: 535..1371`, `y: 150..733`) | **`0.436 W × 0.727 H`** | **Measured** |
| Single page width × height | `418 × 583 px` | Aspect **`0.72`** (`~5:7` portrait) | **Measured** |
| Closed cover width × height | `~418 × 583 px` | Centered horizontally before opening | **Estimated** |
| Cover leather thickness / overhang | `~8–10 px` slight border lip | Subtle CSS rim & stacked cream edge | **Proposed** |
| Page stack edge | Thin warm cream stepped shadow lines | CSS repeating linear gradient | **Proposed** |
| CSS `perspective` | `1800px–2200px` | Natural book realism without harsh distortion | **Proposed** |
| Transform origin | `left center` (front cover & right-pile leaves) | Pivots cleanly along book spine | **Verified (`PSEUDOCODE.md`)** |
| Flat-page crispness rule | **Exact `translateZ(0)` when `t === 0` or `t === 1`** | Prevents blurry 3D-rasterized text! | **Verified (`HOW-WE-MADE.md`)** |

---

## 6. Page-Turning Animation Storyboard

Using `p = lerp(p, target, 0.09)` driven by ScrollTrigger progress `0..6`:
- **Stop 0 (`p = 0.0`):** Closed embossed burgundy hardcover centered horizontally.
- **Turn 1 (`0.0 → 1.0`):** Cover pivots `-180°` around spine; book shifts smoothly `+0.5 pageWidth` right so open spread centers. Reveals Spread 1 (`Welcome` + `Starters`).
- **Turn 2 (`1.0 → 2.0`):** Leaf 2 lifts (`sin(π·t)` vertical rise + subtle shadow darkening mid-turn), settles flat at `translateZ(0)`. Reveals Spread 2 (`From the Tandoor`).
- **Turn 3 (`2.0 → 3.0`):** Reveals Spread 3 (`Curries & Gravies`).
- **Turn 4 (`3.0 → 4.0`):** Reveals Spread 4 (`Biryani & Rice`).
- **Turn 5 (`4.0 → 5.0`):** Reveals Spread 5 (`Desserts & Refreshments`).
- **Turn 6 (`5.0 → 6.0`):** Reveals Spread 6 (`Signature Feasts & Closing`).
- **Reverse scrolling:** Smoothly reverses every leaf in exact inverse order back to the closed cover!
- **Chapter chip / Arrow clicks:** Smooth-scrolls the single `Lenis` instance directly to that spread's exact progress coordinate.

---

## 7. Technical Architecture Comparison

| Approach | Visual Realism | Performance | Text Crispness & Accessibility | Asset Weight | Verdict |
|---|---|---|---|---|---|
| **A. CSS 3D + GSAP ScrollTrigger** | High (layered spine crease, lift shadow, bookmark, leather grain, crisp ivory paper) | **Excellent (`60–120 FPS`)** — only top visible leaves drawn; `z=0` snap when flat | **100% live HTML/CSS text**, editable from `menuPrices.js`, screen-reader accessible | **Tiny (~0.5–1.5 MB)** | **RECOMMENDED** |
| **B. Three.js WebGL Book** | Very high (true vertex page curl) | Moderate–Heavy (extra WebGL context, shader memory, mobile battery) | Poor (canvas textures blur text & require duplicated hidden DOM for a11y) | High + bundle bloat | Overkill for editorial book |
| **C. Pre-rendered Video / Frame Sequence** | Photographic | Heavy decode & scrub stutter on mobile | Zero live text; hardcoded prices break `menuPrices.js` sync! | Huge (`10–30 MB+`) | Rejected |

**Recommendation:** **Approach A — CSS 3D (`perspective` + `preserve-3d` + `rotateY` + `z=0` snap) driven by the single existing `Lenis` + `GSAP ScrollTrigger` pipeline.** Zero Three.js needed on the landing page (reserve Three.js exclusively for Phase 3's 3D restaurant!).

---

## 8. DineVerse Menu Design Direction

- **Hardcover:** Deep burgundy/crimson fine-grain leather (`#5A1021 → #380813`) with subtle CSS linen-leather noise overlay, fine antique-gold double ornamental border (`#E2B44F`), centered **DineVerse** flame emblem + serif/display gold-foil title **`THE MENU`**, subtitle **`CONTEMPORARY INDIAN KITCHEN`**.
- **Paper Spreads:** Warm aged ivory (`#F5EEDF → #ECE0C9`) with delicate center spine crease shadow, dark espresso body text (`#2B1812`), crimson chapter titles (`#A91C3F`), thin hand-drawn crimson SVG wave divider, dotted price leaders, crisp veg/non-veg dots, and page numbers (`02`–`13`).
- **Watermark Backdrop:** Subtle ultra-faint decorative geometric/flourish motif behind the open book (zero Chinese characters!).

---

## 9. Proposed Page-by-Page Menu Content (6 Spreads / 7 Jump Chips, Synced to `menuPrices.js`)

All prices pulled **verbatim** from centralized [menuPrices.js](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/landing/data/menuPrices.js) (Hyderabad mid-range pricing, demonstration values):

| Spread (Pages) | Chip Label | Left Page | Right Page (Live Items & Prices) |
|---|---|---|---|
| **Cover** (`01`) | `COVER` | — | Burgundy embossed leather hardcover: **DineVerse · THE MENU** |
| **Spread 1** (`02–03`) | `STARTERS` | `strip-07-chaat-bar` photo + *Welcome to DineVerse* intro + Chapter Index (`03`, `05`, `07`, `09`, `11`) | **CH. I · TO START:** Crispy Vegetable Samosa (`₹60`), Garlic Chilli Gobi (`₹160`), Chicken 65 (`₹220`), Paneer Tikka (`₹210`) |
| **Spread 2** (`04–05`) | `TANDOOR` | `strip-02-tandoor` full photo + caption | **CH. II · FROM THE TANDOOR:** Tandoori Roti (`₹25`), Garlic Butter Naan (`₹55`), Malai Chicken Tikka (`₹260`), Lamb Seekh Kebab (`₹260`), Tandoori Chicken (`₹320`) |
| **Spread 3** (`06–07`) | `CURRIES` | `combo-kadhai` photo + caption | **CH. III · CURRIES & GRAVIES:** Dal Makhani (`₹220`), Butter Chicken (`₹280`), Mutton Curry (`₹320`) |
| **Spread 4** (`08–09`) | `BIRYANI` | `strip-01-biryani` photo + caption | **CH. IV · BIRYANI & RICE:** Jeera Basmati Rice (`₹130`), Subz Veg Pulao (`₹160`), Hyderabadi Chicken Dum Biryani (`₹250`) |
| **Spread 5** (`10–11`) | `SWEETS & DRINKS` | `strip-05-masala-chai` photo + caption | **CH. V · SWEETS & REFRESHMENTS:** Gulab Jamun (`₹70`), Pistachio Kulfi (`₹80`), Saffron Rasmalai (`₹90`), Shahi Tukda (`₹90`), Gajar Ka Halwa (`₹100`), Masala Chai (`₹45`), Mango Lassi (`₹110`), Mint Mojito (`₹120`) |
| **Spread 6** (`12–13`) | `FEASTS` | **SIGNATURE FEASTS:** Royal Tandoor Box (`₹699`), Hyderabadi Dum Feast (`₹799`), Kadhai & Naan for Two (`₹899`), Grand Indian Feast (`₹1,999`) | Centered **DineVerse** gold-crimson emblem, *Crafted Fresh Daily*, *"Thank you for dining with us."* |

*(Zero duplicate prices — every single dish matches Hero, Set Your Own Table, Receipt, and Combos!)*

---

## 10. Existing Asset Reuse Inventory

**ALL Menu Book photography reuses already-approved Phase 1D assets (0 duplicate photos needed!):**
- `strip-07-chaat-bar.webp` → Spread 1 Left (`Starters`)
- `strip-02-tandoor.webp` → Spread 2 Left (`Tandoor`)
- `combo-kadhai.webp` → Spread 3 Left (`Curries`)
- `strip-01-biryani.webp` → Spread 4 Left (`Biryani & Rice`)
- `strip-05-masala-chai.webp` → Spread 5 Left (`Sweets & Drinks`)
- `strip-08-the-bar.webp` → Inline Booking Card (`Bar Counter` zone chip + rotating panel)
- `strip-09-long-tables.webp` → Inline Booking Card (`Main Dining / Long Tables` zone chip + rotating panel)
- `strip-03-live-fire.webp`, `strip-04-bread-bar.webp` → Inline Booking Card rotating gallery accents!
- Existing fonts (`Anton`, `Inter` / `Archivo`), DineVerse SVG flame emblem, and `linen.webp` texture!

**Total reusable existing assets: `9+` verified high-res photos + SVG emblem + fonts.**

---

## 11. New Asset Requirements & Individual Prompts

Because CSS builds crisp book covers, leather noise, double gold borders, ivory paper grain, stacked page edges, shadows, and live HTML/CSS typography, **we need only `2` optional/recommended editorial photographs** for the **Inline Booking Card** zone chips so all 4 seating zones feel distinct (or `0` strictly mandatory if reusing `strip-08` & `strip-09` across slots temporarily!):

| # | Asset Name | Filename (`frontend/public/assets/booking/`) | Aspect & Size | Format | Tool | Purpose |
|---|---|---|---|---|---|---|
| `1E-01` | **Terrace / Courtyard Dining Zone** | `zone-terrace.webp` | `4:3`, `1200×900` | WebP | ChatGPT Image Gen | Booking Card `Terrace` zone chip & rotating photo panel |
| `1E-02` | **Private Lounge / Booth Zone** | `zone-lounge.webp` | `4:3`, `1200×900` | WebP | ChatGPT Image Gen | Booking Card `Lounge` zone chip & rotating photo panel |

*(Recommended generation order: `1E-01` then `1E-02` in one ChatGPT chat matching the emerald velvet, warm brass pendants, dark walnut wood, and Indian jali lighting of `strip-08-the-bar` and `strip-09-long-tables`!)*

### Individual Prompts (ChatGPT Image Generation)
1. **`zone-terrace.png` (`1200×900`, `4:3`):** *"Editorial luxury restaurant photograph of an intimate evening outdoor terrace dining deck of an upscale contemporary Indian restaurant: dark walnut dining tables with warm flickering brass table lamps, lush tropical greenery framing carved wooden jali screens, deep twilight sky in the distance, warm ambient amber lighting, zero text, zero logos, ultra realistic 35mm photography."*
2. **`zone-lounge.png` (`1200×900`, `4:3`):** *"Editorial luxury restaurant photograph of a cozy upscale contemporary Indian restaurant lounge booth at evening: curved emerald-green velvet banquette seating, polished dark walnut low table, warm antique brass pendant lamp glow, subtle carved jali wall shadow patterns, deep moody espresso shadows, zero text, zero logos, ultra realistic 35mm photography."*

*(No video assets are required for Phase 1E!)*

---

## 12. Inline Booking Card Analysis (`00:33.25–00:38.25`)

- **Container:** Centered rounded dark espresso-burgundy card (`#2B0B11 → #190609`, radius `~24px`, max-width `~1280px–1380px`, subtle deep shadow).
- **Desktop Split:** Left `~36%` rotating moody venue photo panel (crossfading across `strip-08-the-bar`, `strip-09-long-tables`, `zone-terrace`, `zone-lounge`); Right `~64%` clean interactive preview controls:
  - Headline: **`BOOK A TABLE.`** (bold white + yellow dot).
  - **Date chips row** (next 7 days preview, active chip sun yellow `#F9C21F`).
  - **Time chips row** (`18:00`, `19:00`, `20:00`, `21:00`, `22:00`).
  - **Zone selector chips (4 miniature photo thumbnails):** `Bar Counter`, `Long Tables`, `Terrace`, `Lounge`.
  - **Guests stepper (`− 2 +`)**, compact placeholder Name/Phone fields.
  - **Live preview summary line** inheriting real items/total from `sessionStorage['dineverse_preorder_v1']`!
  - **CTAs (preview-only!):** Yellow pill **`REQUEST MY TABLE`** + outlined pill **`BOOK IN 3D VIEW`** — clicking displays an honest toast explaining live reservation & 3D booking are planned in later phases (**never** fakes a confirmed booking!).
- **Mobile (`< 780px`):** Rotating photo becomes a crisp compact cover banner across the top with `BOOK A TABLE.` overlaid, inputs stacked comfortably below.

---

## 13. Scroll, Animation, Responsive, Performance & Accessibility Strategy

- **Single `Lenis` + `GSAP ScrollTrigger`:** Never introduce a second smooth-scroll engine. Pin the Menu Book cleanly with `end: '+=460%'` (desktop) and `ScrollTrigger.refresh()` after mount/resize.
- **Responsive Strategy:**
  - `1920×1080`, `1440×900`, `1366×768`: Full double-page CSS 3D book (`0.436 W × 0.727 H`, centered).
  - `1024×768`: Slightly compact double-page book (`84vw` width, tighter page padding).
  - `768×1024`, `390×844`, `360×800`: **Single-page readable book view** (matching `HOW-WE-MADE.md` — larger readable typography, zero tiny scaled desktop text, no empty gap beneath pinned container!) with smooth swipe/chip chapter navigation.
- **Performance Guardrails:** Only draw the top leaf on each pile when flat, snap flat leaves to `translateZ(0)`, skip rAF frames when `p` hasn't changed, lazy-load below-the-fold page photos, zero animated blur/shadow filters.
- **Accessibility:** Full semantic HTML menu (`<article>`, `<h3>`, `<ul>`), `aria-hidden="true"` on concealed backfaces so screen readers never read duplicate dishes, keyboard arrow + chapter-chip navigation, full `prefers-reduced-motion` static-spread fallback, zero scroll traps.

---

## 14. Risks, Decisions Needed & Proposed Implementation Sequence

### Decisions Requiring User Approval
1. Confirm **6 spreads / 7 jump chips** (`COVER` + `STARTERS` + `TANDOOR` + `CURRIES` + `BIRYANI` + `SWEETS & DRINKS` + `FEASTS`) as detailed in Section 9.
2. Confirm whether to generate the **`2` optional Booking Card zone photos** (`zone-terrace.png`, `zone-lounge.png`) or reuse existing Phase 1D photos across all 4 zone chips.
3. Confirm **Approach A (CSS 3D + GSAP ScrollTrigger)** for the Menu Book.

### Proposed Phase 1E Implementation Sequence (after approval)
1. `menuBookData.js` (reads directly from centralized `menuPrices.js` + `tableMenu.js`).
2. `menuBook.css` + `menuBookSection.js` + `menuBookMotion.js` (CSS 3D leather cover, 6 turning leaves, jump bar, mobile single-page view, reduced-motion fallback).
3. `bookingPreview.css` + `bookingPreviewSection.js` (dark inline preview card synced read-only to `dineverse_preorder_v1`, honest preview toast CTAs).
4. Mount into `index.js`, run comprehensive 8-viewport CDP QA + FPS profiling + Hero/1C/1D regression checks, capture side-by-side comparison vs `07-menu-book.png`, write `PHASE_1E_REPORT.md`, commit & push to `origin/develop`.
