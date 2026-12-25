# Phase 1F — Beverage Reel, Jelly Ribbon, Offers Slider & Night Mood Marquee: Reference Analysis & Asset Planning

**Project:** `DineVerse` — Immersive 3D Dining and Smart Restaurant Management System *(temporary configurable identity)*  
**Branch:** `develop`  
**Verified Baseline Commit:** `cb1ccea` *(Phase 1E Complete)*  
**Local Checkpoint:** `pre-phase-1f-checkpoint` → `cb1ccea` *(`main` untouched at `d529e8d`)*  
**Scope:** Detailed reference analysis & asset planning **only** — no Phase 1F code implemented, no new assets generated, backend untouched.

---

## 1. Project Baseline & Checkpoint

- **Phase 1E Baseline (`cb1ccea`):** Enhanced CSS 3D Scroll-Driven Menu Book (`120.0 FPS` flip scrub, `avg 8.33 ms`, `p95 8.5 ms`) + 4-zone Inline Booking Preview Card synced live to `dineverse_preorder_v1`, `0` console/network errors, `0` overflow across all 8 viewports.
- **Kitchen Runtime Video (`a720361`):** Remains tracked via `.gitignore` exception `!frontend/public/assets/kitchen/optimized/kitchen-fire-loop.mp4`.
- **Live Dev Servers:** `http://localhost:5173/` and `http://127.0.0.1:8000/api/health` running persistently.

---

## 2. Verified Reference Video Timeline (`landing_page.mp4`, `00:35.00–00:56.00`)

Extracted **43 sequential frames** (`2 FPS`) into Gitignored `tmp_frames/phase1f_ref/` (`sheet_1.png`–`sheet_3.png`), paired with high-res screenshots `05-cocktail-reel.png`, `06-offers.png`, and `09-every-night-has-a-mood.png`.

| Timestamp | Observed Section & Choreography | Status |
|---|---|---|
| `00:35.00–00:38.00` | Phase 1E Inline Booking Card scrolls up; top edge of **SVG Wavy Jelly Ribbon** and typing headline (`SERIOUSLY` → `DANGEROUSLY`) peek below. | Verified |
| `00:38.50–00:45.00` | **Cocktail Reel (Pinned Horizontal Scroll):** **8 tilted vertical drink cards (`01`–`08`)** scrub horizontally as user scrolls vertically. Headline cycles **`SERIOUSLY / DANGEROUSLY / MUCH TOO / WILDLY DELICIOUS.`**; bottom-right pill tracks **`SCROLL → ──── 01/08 .. 08/08`**. | Verified |
| `00:45.50–00:47.50` | **Offers Slider:** Centered rounded **sunburst crimson banner card** (`4` pagination dots at bottom, `3` slides visibly demonstrated: *Special Food Menu*, *Dim Sum Brunch Feast*, *Roast Duck Night*). Left editorial headline + yellow `ORDER NOW` pill; right overhead dish cutout inside dashed orbit circle + floating spices + dashed circular `% OFF` badge. | Verified |
| `00:48.00–00:53.00` | **Every Night Has a Mood:** Full-width rounded crimson band (`border-radius ~32px`) with **`AT THE BAR THIS WEEK`** + **`EVERY NIGHT HAS A MOOD.`**. Single infinite horizontal marquee row of **tilted white-framed photo cards**; active/hovered card straightens, lifts, fills circular `↗` arrow solid crimson, and opens a details drawer underneath while pausing the marquee. | Verified |
| `00:53.50–00:56.00` | Outlined marquee text (`FIRE & STEAM · ...`) + split-video wipe (**Phase 1G**). | Verified |

---

## 3. Section A — Horizontal Beverage Reel & Proposed DineVerse Lineup

- **Reference Structure (`05-cocktail-reel.png`):** Pinned white canvas, top dark-burgundy jelly ribbon (`#580E1E`), massive typing headline behind cards, **8 tilted vertical cards** (`~3:4` aspect, radius `~20px`, alternating `±2.5°` tilt, oversized vibrant red-orange index numbers `01`–`08` overlapping top-right corner, bold condensed white title near bottom).
- **Recommended DineVerse Count:** **8 Signature Refreshments / Mocktails** (exact 1:1 match to reference card count!), pulling prices from centralized `menuPrices.js` (`BEVERAGE_PRICES`, affordable Hyderabad range `₹70–₹140`, aligned seamlessly with Phase 1E Menu Book!):

| # | Drink Name | Provisional Price | Accent Mood |
|---:|---|---:|---|
| `01` | **ROYAL SAFFRON COOLER** | `₹140` | Warm Saffron Gold |
| `02` | **MANGO PASSION** | `₹130` | Golden Mango Amber |
| `03` | **JAMUN FIZZ** | `₹120` | Deep Jamun Purple |
| `04` | **MINT MOJITO** | `₹110` | Crisp Emerald Mint |
| `05` | **ROSE & LYCHEE COOLER** | `₹130` | Velvet Rose Pink |
| `06` | **BLUE LAGOON** | `₹120` | Cool Electric Teal |
| `07` | **KOKUM SPRITZ** | `₹110` | Ruby Kokum Crimson |
| `08` | **MASALA LEMONADE** | `₹90` | Bright Citrus Yellow |

*(Existing Menu Book core entries `Masala Chai ₹40`, `Fresh Lime Soda ₹70`, `Sweet Lassi ₹90`, `Mango Lassi ₹110`, and `Signature Mocktail ₹140` remain consistent inside `menuPrices.js`.)*

### Enhanced Cinematic Reel Improvements (Beyond Reference)
- **Dynamic Color Environment Aura:** Subtle radial ambient glow behind the active card shifts gently toward that drink's accent tint without breaking the crisp white canvas.
- **Velocity-Linked Card Tilt & Depth:** Cards sway subtly (`±4°` proportional to horizontal scroll speed) using GPU `transform` only — no layout thrashing.
- **Pointer-Responsive Desktop Lift:** Hovering a resting card gently straightens it (`rotate(0)`), elevates it slightly, and reveals a clean 1-line tasting note + price pill.
- **Mobile (`< 780px`):** Switches to native horizontal **snap-scroll** cards with zero excessive vertical pin lock!

---

## 4. Section B — SVG Jelly Ribbon Architecture Comparison

| Approach | Fluidity | Performance | Complexity | Verdict |
|---|---|---|---|---|
| **A. Dynamic SVG Path (`<textPath>`) + GSAP** | High — smooth sine sway + scroll-velocity/pointer pull deformation | **Excellent (`100–120 FPS`)** — single lightweight SVG element, zero filters | Low — pure vanilla JS + `requestAnimationFrame` only when visible | **RECOMMENDED** |
| **B. CSS Layered Ribbon** | Rigid (cannot bend smoothly around text) | High | Low | Cannot match wavy jelly feel |
| **C. Canvas / WebGL** | Very high | Overkill (extra GPU surface) | High | Unnecessary for a single ribbon |

**Recommended Ribbon Content (DineVerse):**  
`ROYAL SAFFRON ◆ MANGO PASSION ◆ JAMUN FIZZ ◆ MINT MOJITO ◆ ROSE & LYCHEE ◆ KOKUM SPRITZ ◆ MASALA LEMONADE`

---

## 5. Section C — Offers Slider Analysis & Affordable Campaigns

- **Reference Structure (`06-offers.png`):** **4 slides** (`4` pagination dots), centered rounded **sunburst crimson wood-grain card** (`max-width: ~1220px`, radius `~26px`), left/right circular white arrow buttons, **left editorial copy** + skewed tag + yellow preview CTA (`EXPLORE MENU`), **right overhead transparent dish cutout + dashed orbit circle + floating spice sprites + dashed circular `% OFF` badge**.
- **Zero New Food Cutout Assets Required!** We reuse our **already-approved transparent hero dish cutouts + 14 extracted spice sprites** directly!
- **4 Affordable Demonstration Campaigns (Real Savings Math From `menuPrices.js`):**

| Slide | Campaign Title | Included Items | Normal Subtotal | Offer Price* | Real Savings | Reused Cutout |
|---:|---|---|---:|---:|---:|---|
| 1 | **WEEKDAY BIRYANI SPECIAL** | Hyderabadi Biryani (`₹250`) + Chicken 65 (`₹220`) | `₹470` | **`₹399`** | `Save ₹71 (15%)` | `dish-biryani` |
| 2 | **TANDOOR SHARING BOX** | Royal Tandoor Box (Provisional combo) | `₹899` | **`₹699`** | `Save ₹200 (22%)` | `dish-tandoori` |
| 3 | **DINNER FOR TWO** | Butter Chicken (`₹280`) + 2 Garlic Naan (`₹110`) + Jeera Rice (`₹130`) | `₹520` | **`₹449`** | `Save ₹71 (14%)` | `dish-butterchicken` |
| 4 | **SWEET ENDING PAIRING** | Gulab Jamun (`₹70`) + Rasmalai (`₹90`) + 2 Masala Chai (`₹80`) | `₹240` | **`₹199`** | `Save ₹41 (17%)` | `dish-gulabjamun` |

*\*Demonstration preview offers only — zero fake countdowns, redemption, or payment claims.*

---

## 6. Section D — Every Night Has a Mood Marquee

- **Reference Structure (`09-every-night-has-a-mood.png`):** Full-width rounded crimson band (`border-radius: 32px`), **`AT THE BAR THIS WEEK`** (yellow) + **`EVERY NIGHT HAS A MOOD.`** (massive white), **single infinite horizontal marquee** (`translateX(-50%)` seamless CSS loop with duplicated track), tilted white-framed cards (`photo` + yellow day/mood pill | white title bar + circular `↗` arrow | hidden details drawer expanding on hover/tap while pausing marquee).
- **Proposed 8 Architectural Mood Cards (4 Reused + 4 New Consistent Photos):**
  - **Reused (4):** `Main Dining` (`strip-09-long-tables`), `The Bar` (`strip-08-the-bar`), `Open Terrace` (`zone-terrace`), `Private Lounge` (`zone-lounge`).
  - **New (4):** `Golden Hour`, `Candlelight Evenings`, `Acoustic Nights`, `Monsoon Evenings` — all matching our established **emerald green velvet, dark walnut, antique brass, sandstone arches, and carved Indian jali** palette to harmonize with the future Phase 3 3D venue!

---

## 7. Complete Asset Inventory (Reuse vs New)

- **Reused Existing Assets (`26+` files, 0 regeneration):**
  - Offers Slider dishes: `dish-biryani`, `dish-tandoori`, `dish-butterchicken`, `dish-gulabjamun` + `14` extracted spice sprites!
  - Night Mood Cards: `strip-08-the-bar`, `strip-09-long-tables`, `zone-terrace`, `zone-lounge`.
- **New Required Assets (`12` static editorial photographs total — `0` videos needed!):**
  - **8 Beverage Portrait Photos** (`frontend/public/assets/beverages/drink-01`–`drink-08.webp`, **`900×1200`, `3:4` portrait**, ChatGPT Image Gen)
  - **4 Night Mood Photos** (`frontend/public/assets/moods/mood-01`–`mood-04.webp`, **`1200×900`, `4:3`**, ChatGPT Image Gen)

### Recommended Generation Order
1. **Batch 1 — 8 Beverage Portraits** in **one single ChatGPT chat** (locks identical glassware photography lighting, dark dramatic studio contrast, condensation & bokeh!).
2. **Batch 2 — 4 Night Mood Photos** in **one single ChatGPT chat** (locks identical emerald velvet, walnut, sandstone arch & brass lantern aesthetic!).

---

## 8. Individual ChatGPT Image Generation Prompts

### Batch 1 — 8 Signature Beverages (`900×1200`, `3:4` Portrait, Zero Text/Logos)
> **Shared Rules:** Editorial luxury bar photography, `3:4` vertical portrait, rich moody dark restaurant background with warm golden bokeh, crisp crystal glassware with natural condensation & sparkling ice, realistic refraction, dramatic side-rim lighting, leave clean calm dark space near the bottom for white HTML typography, zero text, zero watermarks.

1. **`drink-01-saffron.png`:** *"Tall ribbed crystal highball glass filled with glowing golden saffron-infused Indian cooler over crystal-clear ice cubes, delicate crimson saffron strands floating on top, curled orange zest twist, tiny crushed pistachio dust, warm amber backlight against deep espresso background."*
2. **`drink-02-mango.png`:** *"Sleek crystal coupe glass holding vibrant velvety Alphonso mango passion mocktail with tiny dark passionfruit seeds swirling inside, fresh mango slice perched on rim, bright golden backlight, crisp glistening droplets on glass, deep moody dark bar backdrop."*
3. **`drink-03-jamun.png`:** *"Chilled stemmed crystal glass filled with rich deep royal-purple sparkling Jamun (Indian black plum) fizz, effervescent bubbles rising over crushed ice, black salt rim dusting, fresh mint sprig and purple plum slice garnish, dramatic rim lighting against obsidian dark background."*
4. **`drink-04-mint.png`:** *"Tall sparkling crystal glass of crisp emerald-tinted Indian mint mojito bursting with muddled fresh mint leaves, translucent lime wheels, sparkling soda bubbles and crushed ice, cool crisp condensation droplets, moody dark marble bar surface with warm gold bokeh."*
5. **`drink-05-rose.png`:** *"Elegant crystal tulip glass filled with luminous blush-pink rose and lychee cooler over clear spherical ice, single fresh peeled lychee skewered on brass cocktail pick, delicate edible dried rose petals floating on surface, soft warm backlit glow against deep dark burgundy shadows."*
6. **`drink-06-bluelagoon.png`:** *"Dramatic tall crystal glass of vibrant luminous electric-teal blue lagoon citrus refresher with crisp layered gradients, sparkling bubbles, thin lemon wheel garnish, glistening ice cubes, cool jewel-toned light refracting onto a dark stone bar counter."*
7. **`drink-07-kokum.png`:** *"Chilled modern crystal rocks glass holding rich ruby-crimson Goan kokum spritz over a large clear ice block, dried dark kokum petal and toasted cumin rim detail, fresh coriander-lime twist, sparkling effervescence, dramatic warm amber rim lighting against dark moody restaurant background."*
8. **`drink-08-lemonade.png`:** *"Artisanal frosted highball glass of golden sparkling masala lemonade (shikanji) with clear ice cubes, thin charred lime wheels, subtle crushed black pepper and mint sprig, crisp golden sunlight catching sparkling bubbles on a dark walnut bar counter."*

### Batch 2 — 4 Night Mood Photographs (`1200×900`, `4:3`, Zero Text/Logos)
> **Shared Rules:** Same upscale contemporary Indian restaurant interior aesthetic as `zone-terrace` and `zone-lounge` (sandstone arches, carved Indian jali screens, emerald-green velvet seating, dark walnut wood, antique brass pendant lanterns). 35mm cinematic editorial photography, zero text, zero logos.

1. **`mood-01-golden-hour.png`:** *"Warm golden-hour evening photograph on our upscale contemporary Indian rooftop terrace: low amber sun filtering through sandstone arches and carved jali screens, emerald velvet banquettes, dark walnut tables glowing with warm brass lamps, relaxed stylish guests softly laughing over mocktails in the background, rich cinematic warmth."*
2. **`mood-02-candlelight.png`:** *"Intimate candlelit evening photograph inside our contemporary Indian fine dining room: dark walnut dining table softly lit by flickering brass tea-light lanterns, crisp ivory plates, sparkling glassware, carved jali shadows glowing across sandstone walls, romantic warm bokeh mood."*
3. **`mood-03-acoustic.png`:** *"Atmospheric evening photograph of a refined live acoustic music corner inside our contemporary Indian lounge: warm glowing antique brass pendant lights over dark walnut paneling and emerald velvet seating, acoustic guitarist silhouetted softly in amber spotlight beside guests enjoying drinks, intimate luxury vibe."*
4. **`mood-04-monsoon.png`:** *"Moody cozy evening photograph looking through carved sandstone arches from inside our warm emerald-velvet Indian lounge out toward gentle rain glistening across the terrace lights at twilight, steaming kulhad masala chai resting on a dark walnut table beside a glowing brass lantern."*

---

## 9. Scroll, Responsive, Performance & Accessibility Plan

- **Single `Lenis` + `GSAP ScrollTrigger`:** Wrapped cleanly inside `gsap.matchMedia()` so desktop pins horizontally (`end: '+=260%'`) and mobile (`< 780px`) switches cleanly to native horizontal **snap-scroll** with zero vertical pin trap!
- **Performance:** All 12 new images optimized via Python to crisp `WebP` derivatives (`~90%+` savings target); lazy-loaded below the fold; SVG jelly ribbon `requestAnimationFrame` pauses automatically via `IntersectionObserver` when off-screen; CSS marquee pauses on hover, focus, tap, and off-screen!
- **Accessibility:** Manual **Pause / Play** button on both the Offers auto-slider (if enabled) and the Night Mood marquee; full `prefers-reduced-motion` static alternatives; keyboard arrow support for drinks, offers, and mood cards; zero duplicate screen-reader tracks (mark cloned marquee items `aria-hidden="true"`).

---

## 10. Decisions Requiring Approval Before Phase 1F Implementation

1. Confirm the **8 signature non-alcoholic mocktails/refreshments** lineup (`₹90–₹140`, aligned with `menuPrices.js`).
2. Confirm the **4 affordable Offers Slider campaigns** using reused hero cutouts + spice sprites.
3. Confirm the **12 new static images** (`8` beverages + `4` night moods; **0 videos needed**).
4. Once approved and supplied, we will optimize all 12 masters non-destructively and implement Phase 1F!
