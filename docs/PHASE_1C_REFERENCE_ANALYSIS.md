# Phase 1C — Set Your Own Table: Reference Analysis & Asset Planning

**Project:** `DineVerse` — Immersive 3D Dining and Smart Restaurant Management System *(temporary configurable identity)*  
**Branch:** `develop`  
**Protected Baseline Commit:** `60c54c8` *(local checkpoint tag `pre-phase-1c-checkpoint` + bundle backup)*  
**Scope:** Analysis and asset planning **only** — no code implemented, no assets generated, backend untouched.

---

## 1. Reference Inspection Findings

Directly inspected sources:
- `references/landing_page.mp4` (`00:09.500–00:19.000` at 2 FPS, side-by-side Desktop + Mobile recording)
- `references/restaurant-premium-main/restaurant-premium-main/screenshots/02-set-your-own-table.png` (`1895×872`, high-res)
- `references/restaurant-premium-main/restaurant-premium-main/{README.md, HOW-WE-MADE.md, PROMPTS.md, PSEUDOCODE.md}`
- Local comparison snapshot saved (gitignored): `tmp_frames/phase1c_ref/02-set-your-own-table-ref.png`

### Key Structural Observations
- **Hero → Set Your Own Table transition (`00:10.000–00:11.000`):** The hero section ends above a bold full-width crimson-red scrolling marquee ticker (`height ~38px`), followed immediately by a crisp `#FFFFFF` full-bleed `Set Your Own Table` canvas.
- **No empty plates, bowls, or cutlery:** The circular table starts with clean cream woven linen enclosed in a thick dark-walnut wooden circular rim (`#5B331B`–`#492C19`). Dishes drop in dynamically as the guest selects `+`.
- **Two-zone + sticky receipt composition:**
  1. Left column: large circular walnut-rimmed linen table (`0.398 W`, `0.865 H`).
  2. Center column: stacked crimson **`Anton`** headline (`SET YOUR OWN / TABLE`), 5 rounded category tabs wrapping into 2 rows, and 4 visible dish rows (scrollable/swappable per tab) with circular thumbnails, tiny crimson count badges, dietary dots, descriptions, prices, and circular outlined `+` buttons.
  3. Right column: slightly tilted, notched, perforated paper receipt ticket (`YOUR TABLE`) with diagonal-striped crimson header (`#A91C3F` → `#6D0C1F`), `CLEAR TABLE`, itemized line list with `−` buttons, warm cream lower stub (`#F7E7DB`), bold crimson `TOTAL`, yellow pill CTA (`ORDER WITH MY BOOKING →`, `#F9C21F`), and serrated/scalloped receipt bottom edge.
- **Observed tail band before Kitchen (`00:17.000–00:18.500`):** Directly beneath `Set Your Own Table` (and above the dark `The Kitchen` video banner) sits a horizontal scrolling mini category strip displaying small transparent dish cutouts and category labels. *(Flagged below in Section 12 to confirm whether to build it at the end of Phase 1C or start of Phase 1D.)*

---

## 2. Sequential Animation Breakdown (`landing_page.mp4`, `00:09.500–00:18.500`)

| Timestamp | Observed Behaviour | Verified vs Proposed |
|---|---|---|
| `00:09.5–00:10.5` | User scrolls down past the hero; the crimson marquee ticker glides across separating dark espresso hero from crisp `#FFFFFF` canvas. | **Verified** |
| `00:11.0–00:12.0` | Set Your Own Table sits cleanly in frame (2 initial signature dishes visible on table at `00:11.0` — note: **proposed** starting state can be empty invite prompt OR pre-seeded with 2 hero dishes for immediate visual impact; see Section 12). | **Observed (2 dishes on open)** |
| `00:12.0–00:13.0` | Switching tabs (`TO START` → `FROM THE WOK` / `FROM THE ROAST` → `NOODLES & RICE` → `SOMETHING SWEET`) updates the 4 visible dish rows cleanly without shifting the table or ticket. | **Verified** |
| `00:13.0–00:14.0` | Clicking `+` drops a new dish directly onto the next slot on the circular table (`2 → 3 → 4 → 5` dishes rearrange cleanly: side-by-side → triangle → 2×2 → pentagon). `PSEUDOCODE.md` specifies *"small fall + bounce"*. | **Verified** |
| `00:14.0–00:16.5` | Adding a duplicate dish increments the count badge (`× 2`, `× 3` dark pill at the bottom edge of the plate; tiny crimson circular count badge at top-right of the list thumbnail) and updates the ticket line subtotal & grand `TOTAL` live. | **Verified** |
| `00:17.0–00:18.5` | Scrolling past the section reveals the horizontal category icon strip leading seamlessly into the full-width dark `The Kitchen` video banner. | **Verified** |

- **Timing & Easing (reference does not publish exact millisecond numbers):**
  - **Proposed** dish drop-in: `scale: 0.72 → 1`, `y: -28 → 0`, `opacity: 0 → 1`, `0.48 s`, `back.out(1.4)` (matching *"small fall + bounce"*).
  - **Proposed** plate slot reflow (when adding/removing dishes): GPU `x`/`y` slide over `0.42 s`, `power3.out`.
  - **Proposed** dish removal: `scale → 0.72`, `opacity → 0`, `0.24 s`, `power2.in`, then remaining plates reflow smoothly.
  - **Proposed** tab switch: `0.18 s` outgoing fade/slide + `0.28 s` staggered incoming rows (`power3.out`).
  - **Proposed** scroll entrance: subtle ScrollTrigger reveal (`y: 24 → 0`, `opacity: 0 → 1`, once, no heavy pinning).

---

## 3. Visual Geometry & Layout Specifications (`02-set-your-own-table.png`, `1895×872`)

### Exact Measured Coordinates (Outer Rim Least-Squares Circle Fit, `mean_err = 0.22 px`)
| Element | Measured Pixel Value (`1895×872`) | Normalized Proportion |
|---|---|---|
| Section background | `#FFFFFF` (`rgb(255,255,255)`) | Full-bleed white |
| Table outer rim center `(cx, cy)` | `(420.0, 430.6)` | **`(0.222 W, 0.494 H)`** |
| Table outer diameter `D` | `753.9 px` | **`0.865 H` / `0.398 W`** |
| Table left / right / top bounds | `x: 43..797`, `top: 54` | `left: 0.023 W`, `right: 0.421 W`, `top: 0.062 H` |
| Dark walnut rim thickness | `~27 px` (horizontal midline scan) | **`~0.036 × D`** |
| Walnut rim sampled tones | `#5B331B` (top highlight) → `#492C19` (side shade) | CSS concentric gradient (no image rim needed!) |
| Linen interior tone | `#E8D2BD` / `#D5AF9D` warm-tinted weave | Reuses `linen.webp` + soft radial shadow |
| Center menu column | `x ≈ 835..1375` *(visual inspection)* | `~0.44 W .. 0.725 W` |
| Ticket card region | `x: 1364..1860`, `y: 186..781` | `~0.72 W .. 0.98 W`, `y: 0.21 H .. 0.90 H` |
| Ticket crimson header gradient | `#A91C3F` → `#6D0C1F` | Subtle `45°` diagonal stripe sheen |
| Ticket lower cream stub | `#F7E7DB` (items bg `#FDF6ED`) | Subtle `-1.2°` tilt, side semicircular notches, serrated bottom |
| Ticket CTA yellow pill | `#F9C21F` with circular crimson `→` badge | Full width inside stub |

### Deterministic Dish Slot Layouts on Table (Relative to Inner Linen Circle Radius `R_in`)
- **0 items:** Clean warm linen center with subtle centered dashed circle & short invite label (`Tap + to place a dish`).
- **1 item:** `(0, 0)` centered, plate size `0.42 × D_in`.
- **2 items:** `(-0.42 R_in, 0)`, `(+0.42 R_in, 0)`, plate size `0.37 × D_in`.
- **3 items:** `(0, -0.40 R_in)`, `(-0.40 R_in, +0.30 R_in)`, `(+0.40 R_in, +0.30 R_in)`, plate size `0.34 × D_in`.
- **4 items:** Balanced `2×2` diamond/grid around center, plate size `0.32 × D_in`.
- **5 items *(verified in `02-set-your-own-table.png`)*:** Pentagon ring (`top`, `upper-right`, `lower-right`, `lower-left`, `upper-left`), plate size `0.30 × D_in`.
- **6+ items:** Circular ring (`angle = -90° + i * 360° / n`) scaled gently down (`clamp(0.20, 0.28, ...)`) so plates **never** overlap or clip the walnut rim.

---

## 4. Interaction Behaviour

- **`+` button (or clicking dish row):** Increments `order[dishId]`. First add drops the dish onto the table; repeat adds pulse the dish gently and update the dark `× n` pill badge at bottom center of the plate. Updates tiny crimson circular badge on the menu thumbnail and adds/updates the ticket line item.
- **`−` button in ticket:** Decrements `order[dishId]`. If count hits `0`, animates the plate off the table and smoothly reflows remaining plates.
- **`CLEAR TABLE`:** Clears all items with staggered exit animation back to empty state (resetting `TOTAL` to `₹0` and hiding rows gracefully).
- **`ORDER WITH MY BOOKING →`:** Saves the pre-order summary (`items`, `total`, `currency`) into shared frontend state (`sessionStorage` + exported store) so Phase 1E's Inline Booking Card and Phase 4's 3D Reservation Sheet automatically inherit the pre-order. *(In Phase 1C, before Phase 1E exists, clicking displays a clean confirmation toast confirming the saved pre-order summary.)*
- **Clicking a placed plate on the table:** Highlights the corresponding row in the menu list (or removes 1 unit on subtle badge click — confirm preference in Section 12).
- **Category tabs (DineVerse Indian Menu):** 5 tabs echoing exact reference rhythm:
  1. `TO START`
  2. `FROM THE TANDOOR`
  3. `CURRIES & GRAVIES`
  4. `BIRYANI & RICE`
  5. `SOMETHING SWEET`

---

## 5. Existing Asset Reusability Table

All existing assets reside in `frontend/public/assets/hero/optimized/` and share identical `90°` overhead perspective, top-left warm daylight, speckled off-white stoneware with dark-brown rim, and clean alpha transparency:

| Existing Asset | Size (`512` / `1024`) | Reusable in Phase 1C? | Usage |
|---|---:|---|---|
| `dish-biryani` | `89 KB` / `304 KB` | **Yes — 100%** | `BIRYANI & RICE` tab, table slot & thumbnail |
| `dish-tandoori` | `91 KB` / `300 KB` | **Yes — 100%** | `FROM THE TANDOOR` tab, table slot & thumbnail |
| `dish-butterchicken` | `84 KB` / `278 KB` | **Yes — 100%** | `CURRIES & GRAVIES` tab, table slot & thumbnail |
| `dish-paneer` | `89 KB` / `310 KB` | **Yes — 100%** | `TO START` / `FROM THE TANDOOR` tab |
| `dish-mutton` | `85 KB` / `289 KB` | **Yes — 100%** | `CURRIES & GRAVIES` tab |
| `dish-chicken65` | `83 KB` / `278 KB` | **Yes — 100%** | `TO START` tab |
| `dish-dal` | `83 KB` / `274 KB` | **Yes — 100%** | `CURRIES & GRAVIES` tab |
| `dish-gulabjamun` | `75 KB` / `245 KB` | **Yes — 100%** | `SOMETHING SWEET` tab |
| `linen.webp` | `286 KB` (`1024px`) | **Yes — 100%** | Circular table interior surface (tinting via CSS) |
| `14` ingredient sprites | `272 KB` total | Optional | Not shown in reference `Set Your Own Table`; keep reserved for hero & future accents |

---

## 6. Missing Asset Inventory

- **Table wooden rim & ticket notches/serrated edge:** **Do NOT generate images** — build cleanly with **CSS** (`border-radius: 50%`, layered wood-grain conic/radial gradients, inset shadows; SVG/CSS `radial-gradient` masks for ticket notches and zigzag bottom edge).
- **Minimum assets required to start Phase 1C UI:** **Zero new images** if reusing the 8 approved dishes across tabs temporarily (with fewer dishes per tab).
- **Recommended Expansion Pack (12 new Indian dishes for full 4-dishes-per-tab richness, matching exact reference density of 20 items across 5 tabs):**

| Tab | Missing Dishes (New Assets Recommended) | Target Filename (`frontend/public/assets/table/dishes/`) | Tool |
|---|---|---|---|
| `TO START` | Crispy Vegetable Samosa (with mint chutney) | `dish-samosa.webp` | ChatGPT Image Gen |
| `TO START` | Garlic Chilli Gobi | `dish-gobi.webp` | ChatGPT Image Gen |
| `FROM THE TANDOOR` | Malai Chicken Tikka | `dish-malaitikka.webp` | ChatGPT Image Gen |
| `FROM THE TANDOOR` | Seekh Kebab (lamb skewers) | `dish-seekh.webp` | ChatGPT Image Gen |
| `FROM THE TANDOOR` | Garlic Butter Naan (charred folds) | `dish-naan.webp` | ChatGPT Image Gen |
| `CURRIES & GRAVIES` | Palak Paneer | `dish-palakpaneer.webp` | ChatGPT Image Gen |
| `BIRYANI & RICE` | Subz Dum Biryani (veg) | `dish-vegbiryani.webp` | ChatGPT Image Gen |
| `BIRYANI & RICE` | Jeera Basmati Rice | `dish-jeerarice.webp` | ChatGPT Image Gen |
| `BIRYANI & RICE` | Prawn Coastal Biryani | `dish-prawnbiryani.webp` | ChatGPT Image Gen |
| `SOMETHING SWEET` | Rasmalai (saffron milk & pistachios) | `dish-rasmalai.webp` | ChatGPT Image Gen |
| `SOMETHING SWEET` | Mango Kulfi Slices / Matka Kulfi | `dish-kulfi.webp` | ChatGPT Image Gen |
| `SOMETHING SWEET` | Gajar Ka Halwa | `dish-halwa.webp` | ChatGPT Image Gen |

*(Each should be generated as a `1024×1024` RGBA PNG master, then run through the existing non-destructive Python optimization pipeline to output normalized `1024px` + `512px` RGBA WebPs matching the exact `904/1024` diameter of the hero plates!)*

---

## 7. Individual Asset-Generation Prompts (ChatGPT Image Generation)

> **Shared Consistency Rules (include in the same ChatGPT chat alongside one of the approved hero dish images as style reference):**
> - Exact `90°` straight-down overhead flat-lay. Zero tilt, zero perspective.
> - Soft warm daylight from top-left, subtle soft shadow to bottom-right.
> - Photorealistic editorial Indian food photography, crisp focus, rich natural colors.
> - **Exact same tableware as existing hero plates:** round, handmade matte off-white speckled stoneware plate/bowl with a thin dark-brown rim, perfectly circular, centered, filling ~90% of a `1024×1024` square.
> - Transparent PNG alpha background (or flat pure black if transparency unavailable). No table, no linen, no hands, no text, no logos, no utensils crossing the rim.

1. **`dish-samosa.webp`:** *"Three golden flaky triangular Punjabi samosas arranged neatly in a circle inside the round speckled stoneware plate with thin dark-brown rim, small dollop of vibrant green mint-coriander chutney and tamarind drizzle in a tiny white ceramic ramekin beside them, garnish of pomegranate seeds and fresh coriander leaf."*
2. **`dish-gobi.webp`:** *"Glossy Indo-Chinese crispy cauliflower florets (Gobi Manchurian / chilli gobi) coated in deep mahogany-red tangy glaze, tossed with toasted sesame, diced spring onion, and thin red chilli rings, served centered in the round speckled stoneware bowl with thin dark-brown rim."*
3. **`dish-malaitikka.webp`:** *"Char-blistered creamy white-gold chicken malai tikka pieces with subtle dark grill spots, garnished with slivered toasted almonds, fresh coriander leaves, a charred lemon wedge, and thin red onion rings, arranged cleanly inside the round speckled stoneware plate with thin dark-brown rim."*
4. **`dish-seekh.webp`:** *"Sliced smoky minced lamb seekh kebabs fanned neatly inside the round speckled stoneware plate with thin dark-brown rim, brushed with melted ghee, topped with fresh mint leaves, delicate red onion rings, a charred green chilli, and a lemon half."*
5. **`dish-naan.webp`:** *"Two freshly baked blistered garlic butter naan wedges folded cleanly inside the round speckled stoneware plate with thin dark-brown rim, brushed with glossy ghee, speckled with toasted minced garlic and chopped fresh coriander leaves."*
6. **`dish-palakpaneer.webp`:** *"Vibrant emerald-green creamy spinach gravy (Palak Paneer) with golden seared paneer cubes resting on top, finished with a delicate swirl of fresh white cream, golden fried garlic slivers, and one small whole dried red chilli in the center, served inside the round speckled stoneware bowl with thin dark-brown rim."*
7. **`dish-vegbiryani.webp`:** *"Fragrant Hyderabadi Subz Dum Biryani with long-grain white, saffron-gold, and toasted rice, diced roasted carrots, green peas, golden paneer cubes, crispy fried onions, fresh mint sprig, whole cardamom pods and star anise, served inside the round speckled stoneware bowl with thin dark-brown rim."*
8. **`dish-jeerarice.webp`:** *"Fluffy aromatic steamed basmati rice dotted evenly with roasted brown cumin seeds (jeera), a drizzle of golden ghee, and finely chopped fresh green coriander leaves, served centered inside the round speckled stoneware bowl with thin dark-brown rim."*
9. **`dish-prawnbiryani.webp`:** *"Coastal Indian prawn dum biryani with curled spiced pink tiger prawns nestled over saffron-streaked fluffy basmati rice, crispy fried shallots, curry leaves, fresh coriander, and a charred lemon slice, served inside the round speckled stoneware bowl with thin dark-brown rim."*
10. **`dish-rasmalai.webp`:** *"Three soft flattened white paneer discs soaked in rich pale saffron-yellow thickened cardamom milk (Rasmalai), garnished delicately with fine red saffron strands, slivered green pistachios, and tiny edible dried rose petals, served inside the round speckled stoneware bowl with thin dark-brown rim."*
11. **`dish-kulfi.webp`:** *"Creamy saffron-pistachio Indian kulfi medallions arranged neatly in a shallow puddle of pale cardamom cream, topped with crushed green pistachios, saffron strands, and tiny dried rose petals, served centered inside the round speckled stoneware plate with thin dark-brown rim."*
12. **`dish-halwa.webp`:** *"Warm rich terracotta-orange grated carrot halwa (Gajar Ka Halwa) glistening with ghee, dotted with roasted golden cashews, white khoya crumbles, slivered almonds, and green pistachio flakes, served centered inside the round speckled stoneware bowl with thin dark-brown rim."*

*(No videos needed for Phase 1C. Kitchen videos belong to Phase 1D.)*

---

## 8. Proposed Technical Architecture

Keep everything cleanly inside `frontend/src/landing/` with zero new dependencies:

```text
frontend/src/landing/
├── data/
│   └── tableMenu.js                # Authoritative 5-tab menu (reusing HERO_DISHES + expansion slots)
├── styles/
│   └── buildTable.css              # White canvas, CSS walnut rim, dish slots, rows, notched receipt ticket
├── components/
│   └── buildTableSection.js        # DOM builder, reusable plate slot pool, receipt renderer, order store
└── animations/
    └── buildTableMotion.js         # ScrollTrigger entrance, dish drop/reflow/remove, tab wipe choreography
```

- **State & Persistence:** Single reactive store (`orderMap: Map<dishId, qty>`) saving compact JSON summary to `sessionStorage['dineverse_preorder']` so Phase 1E / Phase 4 can consume it automatically.
- **Smooth Scroll Integration:** Initialize `Lenis` + `GSAP ScrollTrigger` cleanly in `landing/index.js` so vertical scrolling from Hero → Set Your Own Table → (future Kitchen) stays locked at 60 FPS with cached section measurements (per `HOW-WE-MADE.md`).
- **Pre-composited shadows:** Reuse our Phase 1B.1 radial contact shadow pattern (`::before`) instead of heavy `filter: drop-shadow` shaders during plate reflows!

---

## 9. Responsive Design Strategy

- **Desktop (`1366×768` – `1920×1080`):** 3-column composition matching `02-set-your-own-table.png` (Walnut Table `~38%`, Headline + Tabs + 4 Rows `~35%`, Slightly Tilted Notched Sticky Ticket `~24%`).
- **Tablet (`768×1024`):** Clean 2-row balanced layout — Table left + Receipt Ticket right on top row, full-width Tabs + 2-column Dish List below.
- **Mobile (`390×844`, matching `landing_page.mp4` phone pane!):**
  1. Compact centered walnut-rimmed circular table showing placed dishes.
  2. `SET YOUR OWN TABLE` heading + horizontal scrollable category tabs.
  3. Horizontal swipeable compact dish cards (image + name + price + `+`).
  4. Compact sticky bottom receipt summary bar (`TOTAL ₹...` + `ORDER WITH MY BOOKING →`) expandable into the full ticket drawer on tap!

---

## 10. Performance Requirements

- Target locked **`60+ FPS`** during tab switches, dish drop-in, and plate reflows (compositor `transform` & `opacity` only; zero `filter` animations).
- Zero layout shifts: reserve fixed square slots for thumbnails (`512px` `-sm.webp` used everywhere in list & table until large needed).
- Single-pass event delegation on tabs, menu rows, table, and ticket (`destroy()` cleanup guaranteed).
- Full `prefers-reduced-motion` support and keyboard-accessible tabs, `+` / `−`, `CLEAR TABLE`, and `ORDER WITH MY BOOKING`.

---

## 11. Implementation Sequence (Once Approved)

1. Process any newly approved Indian dish images through `optimize_hero_assets.py` (or start with the 8 approved dishes if preferred).
2. Wire `Lenis` + `ScrollTrigger` sync cleanly (verifying zero regression to Hero opening/rotation/focus!).
3. Add `tableMenu.js` centralized menu dataset (clearly flagging provisional prices/descriptions).
4. Build `buildTable.css` + `buildTableSection.js` (CSS walnut rim, linen reuse, notched serrated receipt ticket, responsive mobile bar).
5. Build `buildTableMotion.js` (ScrollTrigger entrance, drop/bounce, dynamic slot reflow, duplicate pulse, tab crossfade).
6. Run full headless Edge CDP QA across all 6 viewports (empty state, 1/2/3/5/6+ items, duplicate counts, removal, clear, tab switching, mobile bottom bar, scroll continuity from Hero) + confirm Hero `113+ FPS` remains unbroken.

---

## 12. Remaining Uncertainties & Decisions Needed Before Implementation

1. **Initial table state on arrival:** Start **empty** with a subtle linen invite, or **pre-seeded with 2 signature dishes** (as glimpsed at `00:11.0` in the video)?
2. **Additional Indian dish assets:** Should we start Phase 1C using **only our 8 existing approved dishes** (fastest, 0 new assets), or wait for you to generate the **12 recommended expansion dishes** above for full 4-per-tab richness?
3. **Mini category icon strip (`00:17.0–00:18.5`):** Confirm whether to build that scrolling category strip at the end of Phase 1C or with the Kitchen banner in Phase 1D.
4. **Clicking a placed plate on the table:** Should clicking it remove 1 quantity, highlight the matching menu row, or trigger nothing?
5. **Hero ticker transition:** Confirm keeping the persistent fixed crimson ticker transitioning seamlessly into a section divider ribbon between the Hero and `Set Your Own Table` (matching `00:10.5`).

---

*Stopping after Phase 1C Reference Analysis & Asset Planning. Zero frontend/backend code modified and zero new assets generated. Both development servers remain running.*
