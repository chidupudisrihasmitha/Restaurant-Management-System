# Phase 1D — The Kitchen, Signature Combos & Expanding Dining Strips: Reference Analysis & Asset Planning

**Project:** `DineVerse` — Immersive 3D Dining and Smart Restaurant Management System *(temporary configurable identity)*  
**Branch:** `develop`  
**Protected Baseline Commit:** `7191aa7` *(local checkpoint tag `pre-phase-1d-checkpoint`)*  
**Scope:** Reference analysis and asset planning **only** — no frontend code modified, no assets generated, backend untouched.

---

## 1. Reference Inspection Findings

Directly inspected sources:
- `references/landing_page.mp4` (`478×850`, `29.97 fps`, `64.03 s` — **18 sequential frames** extracted at `2 FPS` from `00:16.50` to `00:25.00` into Gitignored `tmp_frames/phase1d_ref/` + 2 contact sheets).
- `references/restaurant-premium-main/restaurant-premium-main/screenshots/03-kitchen.png` (`1916×847`).
- `references/restaurant-premium-main/restaurant-premium-main/screenshots/04-dining-strips.png` (`1916×867`).
- `references/restaurant-premium-main/restaurant-premium-main/{README.md, HOW-WE-MADE.md, PROMPTS.md, PSEUDOCODE.md}`.
- `docs/LANDING_PAGE_BREAKDOWN.md`, `docs/ASSET_INVENTORY.md`, `docs/PHASE_1C_REFERENCE_ANALYSIS.md`.

### Observed vs Proposed Boundary
All pixel coordinates, section order, visual elements, interactions, and timing cues are documented directly from the reference screenshots, video frames, and pseudocode (**Verified**). Indian culinary substitutions, provisional combo prices, and CSS/GSAP easing durations not printed in the reference docs are clearly labeled **Proposed**.

---

## 2. Sequential Animation Breakdown (`landing_page.mp4`, `00:16.50–00:25.00`)

| Timestamp | Desktop & Mobile Behaviour Observed | Status |
|---|---|---|
| `00:16.50–00:17.00` | `Set Your Own Table` fills the viewport as user finishes interacting with menu tabs. | Verified |
| `00:17.50` | **Mini Category Icon Strip** scrolls into view beneath `Set Your Own Table`, followed immediately by the dark rounded top edge of **The Kitchen** banner. Mobile shows `CHOOSE BY craving` with 3 miniature category cards visible horizontally. | Verified |
| `00:18.00–00:19.50` | **The Kitchen** hero video scrolls fully into view: chef cooking over tall golden-amber flame against dark teal-slate kitchen tiles. Left overlay headline (`CLEAN FLAVOURS, FIERCE FIRE, HONEST INGREDIENTS`), `SEE THE MENU →` pill, and `01 FULL FLAME · LIVE FROM THE LINE` stay crisp over dark left vignette. Mini category strip advances horizontally (`Dim Sum → From the Wok → Roast → Rice → Cocktails → Gimlets → Mocktails → Tea`). | Verified |
| `00:20.00–00:21.50` | User scrolls past the flame video revealing the **4 overlapping Signature Combo Cards** straddling the rounded bottom edge of the dark banner (`~40%` on video, `~60%` on `#FFFFFF` canvas). On mobile, cards stack horizontally in a swipeable carousel with a compact `Add to my booking` pill. | Verified |
| `00:21.50–00:22.00` | **`DINING AT THE WOK`** (`DINING AT DINEVERSE`) section enters cleanly on crisp `#FFFFFF` canvas with centered crimson eyebrow (`— FOOD & DRINKS —`), huge crimson `Anton` headline, subtitle, and **9 tall rounded vertical photo strips**. | Verified |
| `00:22.50–00:24.50` | **Desktop:** Strips expand smoothly on hover/click (`Strip 8 The Bar` → `Strip 3 Wok Station` → `Strip 7 Dumpling Bar` → `Strip 9 Long Tables`). **Mobile:** Strips stack vertically; scroll-driven opening highlights the strip near `55%` viewport height (tapping overrides scroll-opening until the user scrolls `~1/3` screen further). | Verified |
| `00:25.00` | Crimson marquee divider leads into **Phase 1E: The Menu Book** (closed dark leather cover on light canvas with oversized faint background characters). | Verified |

---

## 3. Exact Visual Geometry (Measured from Reference Screenshots)

Both sections share the **exact same centered horizontal container** (`x = 93..1803`, width **`1710 px` = `0.892 W`** at `1916 px` viewport width, side margins `~5.4%` each side).

### A. The Kitchen & Combo Cards (`03-kitchen.png`, `1916×847`)
| Element | Measured Value | Normalized |
|---|---|---|
| Outer container width | `1710 px` (`x = 93..1803`) | `0.892 W` (`max-width: 1710px`, centered) |
| Banner bottom edge | `y = 466 px` | `0.550 H` (note: top of banner is scrolled slightly off-screen in `03-kitchen.png`; **proposed** total banner height `clamp(500px, 66vh, 660px)`) |
| Banner bottom corner radius | `~26 px` | Rounded bottom (`border-radius: 26px`) |
| Card overlap onto video | `y ≈ 371 px` top vs `466 px` video bottom | **`~95 px` upward overlap** (`-96px` negative margin) |
| Card photo height | `~299 px` (`y ≈ 371..670`) | `~4:3` / `1.3:1` aspect ratio per 4-column card |
| Card body height | `~162 px` (`y ≈ 670..832`) | Off-white `#FAF8F6` / `#FFFFFF` with subtle `1px` warm border |
| Desktop grid | `4 equal columns`, `gap ≈ 18–20 px` | `repeat(4, minmax(0, 1fr))` |

### B. Expanding Dining Strips (`04-dining-strips.png`, `1916×867`)
| Element | Measured Value | Normalized |
|---|---|---|
| Outer strip row span | `x = 93..1804` (`1711 px`) | `0.893 W` |
| Strip height | `569 px` (`y = 267..836`) | **`0.656 H`** (`clamp(460px, 64vh, 580px)`) |
| Gap between strips | `7 px` | `gap: 7px` |
| Corner radius | `~20 px` | `border-radius: 20px` |
| Total strips | **9 strips** | Exact match |
| Collapsed strip width (×8) | `114 px` each | **`0.059 W`** |
| Expanded strip width (×1) | `743 px` | **`0.388 W`** (exact **`6.52 : 1`** expansion ratio vs collapsed!) |

---

## 4. Mini Category Icon Strip Specifications

- **Placement:** Directly beneath `Set Your Own Table` and directly above `The Kitchen` video banner on crisp `#FFFFFF` background.
- **Structure (verified from `00:17.50–00:20.00`):**
  - Left fixed eyebrow block: small crimson marker/accent + `"CHOOSE BY"` / bold **`craving`**.
  - Horizontal strip of **8 miniature rounded food/drink cutouts** with crisp 1-line labels below each (`~86–104 px` tall cutouts on desktop, compact on mobile).
  - **Mobile:** 3 items visible at once with clean horizontal swipe/scroll.
- **Reusability (ZERO new images required):**
  - Reuse our **already-approved transparent Indian dish cutouts** (`512px` WebP derivatives in `frontend/public/assets/hero/optimized/` and `frontend/public/assets/tables/optimized/dishes/`):
    1. `Starters` → `dish-chicken65-sm.webp`
    2. `Tandoor` → `dish-tandoori-sm.webp`
    3. `Curries` → `dish-butterchicken-sm.webp`
    4. `Biryani` → `dish-biryani-sm.webp`
    5. `Breads` → `dish-garlicnaan-sm.webp`
    6. `Vegetarian` → `dish-paneer-sm.webp`
    7. `Rice` → `dish-jeerarice-sm.webp`
    8. `Desserts` → `dish-gulabjamun-sm.webp`
- **Interaction (**Proposed**):** Clicking any category chip smoothly scrolls up to `#set-your-table` and activates the matching tab! Subtle horizontal marquee/hover lift with `prefers-reduced-motion` safety.
- **Section Height:** `~155–185 px` desktop, `~140–160 px` mobile.

---

## 5. The Kitchen — Cinematic Video Banner Specifications

- **Recommended Indian Cooking Subject (closest visual match to reference):**
  - In `03-kitchen.png`, the visual magic comes from **dramatic tall golden-amber cooking fire erupting against a dark cool teal-slate commercial kitchen wall**, with a chef in a dark coat seen from the side/three-quarter back on the right third of the frame.
  - **Best Indian Equivalent:** **High-flame Indian iron kadhai / wok-style tawa flare cooking (Chicken 65 / chilli garlic spice tempering)** with dramatic rising golden flames on the center-left and a chef in a dark matte coat on the right third tossing fresh spices/curry leaves over blazing fire against dark teal-slate kitchen tiles. *(Alternatively, an open tandoor flare works too, though a high-flame kadhai/wok flare matches the exact reference silhouette, horizontal flame placement, and bright-gold-vs-cool-teal color grading most faithfully!)*
- **Overlay Typography (left-aligned inside dark gradient vignette):**
  - Eyebrow: `— THE KITCHEN` (`#F9C21F` line + muted white condensed uppercase)
  - Headline (`Anton`, uppercase, massive):
    - Line 1 (white): `CLEAN FLAVOURS, FIERCE FIRE,`
    - Line 2 (`#F9C21F` + white): `HONEST` `INGREDIENTS`
  - Description (2 short lines, muted cream `~82%` opacity): *"No clutter, no shortcuts. A seasoned iron kadhai, blazing flame, and whole Indian spices that speak for themselves — filmed live on our line."*
  - Button: Dark translucent pill with thin gold border (`SEE THE MENU →`), scrolls smoothly to Phase 1E Menu Book (or `#set-your-table` until Phase 1E lands).
  - Caption: `01` *(yellow)* `FULL FLAME · LIVE FROM THE LINE`
- **Playback Behaviour (per `HOW-WE-MADE.md` & `PSEUDOCODE.md`):**
  - `muted`, `playsinline`, `loop`, `preload="none"` initially.
  - Lazy-load `src` when within `600 px` of viewport via `IntersectionObserver`.
  - Play only when `≥ 15%` visible; pause automatically off-screen.
  - Load `540p` mobile clip on small screens / `saveData`, full `1080p` WebM/MP4 on desktop.
  - Show high-resolution **poster frame** immediately so the banner is never blank.

---

## 6. Four Signature Combo Cards Specifications

**Decision on Reusability vs New Photos:**  
Our existing isolated hero dishes are **90° straight-down transparent studio cutouts**. In `03-kitchen.png`, the 4 combo cards use **moody editorial 3/4-angle restaurant table photography** with dramatic warm lighting, dark shadows, and rich backgrounds. **Generating 4 dedicated editorial combo photos (`4:3`)** is strongly recommended for true reference fidelity.

| # | Original Ref Combo | DineVerse Indian Combo | Badge (Yellow) | Tag (Dark) | Provisional Price* | Old Price* | Save* | Rating* |
|---:|---|---|---|---|---:|---:|---:|---|
| 1 | Dim Sum Party Box (`STEAMER`) | **ROYAL TANDOOR BOX** (`Tandoori chicken · seekh kebab · mint dip`) | `CHEF'S PICK` | `TANDOOR` | `₹1,690` | `₹2,180` | `₹490` | `4.9 ★ \| 3.8K` |
| 2 | Roast Duck Feast (`ROAST`) | **HYDERABADI DUM FEAST** (`Chicken dum biryani · salan · raita · gulab jamun`) | `SIGNATURE` | `BIRYANI` | `₹1,850` | `₹2,390` | `₹540` | `4.9 ★ \| 2.1K` |
| 3 | Wok & Spritz for Two (`WOK`) | **KADHAI & NAAN FOR TWO** (`Butter chicken · garlic naan · 2 spiced spritz`) | `DATE NIGHT` | `CURRY` | `₹2,190` | `₹2,690` | `₹500` | `4.8 ★ \| 1.6K` |
| 4 | Sunset Table for Six (`SHARING`) | **GRAND INDIAN FEAST** (`Family biryani · 4 curries · breads · 6 desserts`) | `GROUP` | `SHARING` | `₹6,990` | `₹8,900` | `₹1,910` | `5.0 ★ \| 940` |

*\*All combo prices and ratings are **provisional demonstration values** until finalized in Phase 7.*

- **Card Micro-Interactions (**Proposed**):** Subtle `translateY(-6px)` hover lift, gentle `scale(1.04)` photo zoom inside `overflow: hidden` frame, smooth ScrollTrigger staggered entrance (`y: 36 → 0, opacity: 0 → 1`).

---

## 7. Expanding Dining Strips Specifications (9 Strips)

Default active (expanded) strip on initial load: **Strip 2 (`TANDOOR`)** — matching `04-dining-strips.png` where Strip 2 (`Dim Sum`) opens wide on load!

| # | Original Ref Strip | DineVerse Indian Strip | Default State | Visual Mood |
|---:|---|---|---|---|
| 1 | `ROAST DUCK` | **`BIRYANI`** | Collapsed | Saffron Hyderabadi dum biryani in brass handi, steam rising |
| 2 | `DIM SUM` | **`TANDOOR`** *(Active Default)* | **Expanded (`743 px`)** | Warm glowing clay tandoor service with blistered skewers & naan, soft rising steam |
| 3 | `WOK STATION` | **`LIVE FIRE`** | Collapsed | Dramatic vertical golden cooking flame flaring up in dark kitchen |
| 4 | `HAND PULLED` | **`BREAD BAR`** | Collapsed | Fresh blistered garlic naan brushed with ghee & herbs |
| 5 | `OOLONG SERVICE` | **`MASALA CHAI`** | Collapsed | Steaming spiced kulhad masala chai pouring in moody warm light |
| 6 | `SICHUAN PANTRY` | **`SPICE PANTRY`** | Collapsed | Whole Kashmiri chillies, star anise, saffron, cardamom in dark brass bowls |
| 7 | `DUMPLING BAR` | **`CHAAT BAR`** | Collapsed | Chef plating crisp gourmet Indian starters in clean dark-lit pass |
| 8 | `THE BAR` | **`THE BAR`** | Collapsed | Amber craft cocktail in coupe glass with citrus twist on dark stone *(aligns with future 3D bar!)* |
| 9 | `LONG TABLES` | **`LONG TABLES`** | Collapsed | Warm candlelit communal fine-dining table with guests *(aligns with future 3D dining room!)* |

- **Desktop Interaction:** Hover or click expands any strip (`flex-grow` animated smoothly `~0.6s`, `cubic-bezier(0.22, 1, 0.36, 1)`); collapsed labels rotate `-90°` at bottom over dark gradient vignette; expanded strip reveals small eyebrow (`DINEVERSE`) and bold italic white title.
- **Mobile Interaction (`< 780px`):** Vertical stack of rounded horizontal bars. Scroll listener opens whichever strip crosses `55%` viewport height; manual tap opens that strip immediately and pauses scroll-opening until the user scrolls `~1/3` viewport height further (per `PSEUDOCODE.md`).

---

## 8. Existing Asset Reusability Summary

- **Reused directly (0 new assets needed):**
  - All 8 `512px` cutouts for the **Mini Category Icon Strip** (`hero/optimized/` + `tables/optimized/dishes/`).
  - Existing crimson marquee ribbon CSS component separating Dining Strips from Phase 1E Menu Book.
  - Existing fonts (`Anton`, `Archivo` / `Inter`), `GSAP`, `ScrollTrigger`, and single `Lenis` instance.
- **New assets required:** **14 total** (`1` looping video + `1` video poster + `4` combo photos + `9` dining strip photos — or `15` counting poster separately; see Table 9).

---

## 9. Complete Missing Asset Inventory (Phase 1D)

All static images should be placed in `frontend/public/assets/kitchen/` (masters + WebP optimized derivatives generated later via a Python script mirroring `optimize_table_assets.py`).

| Asset ID | Name | Section | Type | Exact Filename | Folder (`frontend/public/assets/kitchen/`) | Size & Aspect | Format | Transparency | Tool | Priority |
|---|---|---|---|---|---|---|---|---|---|---|
| `1D-V01` | Kitchen Fire Loop | Kitchen | **Video** | `kitchen-fire-loop.mp4` (+ `-mobile.mp4` 540p) | `video/` | `1920×1080` (`16:9`) | MP4 / WebM | No | **Google Flow** | **Mandatory** |
| `1D-I00` | Kitchen Video Poster (also Flow ref frame!) | Kitchen | Image | `kitchen-fire-poster.webp` | `video/` | `1920×1080` (`16:9`) | WebP / PNG | No | ChatGPT Image Gen | **Mandatory** |
| `1D-C01` | Royal Tandoor Box | Combos | Image | `combo-tandoor.webp` | `combos/` | `1200×900` (`4:3`) | WebP / PNG | No | ChatGPT Image Gen | **Mandatory** |
| `1D-C02` | Hyderabadi Dum Feast | Combos | Image | `combo-biryani.webp` | `combos/` | `1200×900` (`4:3`) | WebP / PNG | No | ChatGPT Image Gen | **Mandatory** |
| `1D-C03` | Kadhai & Naan for Two | Combos | Image | `combo-kadhai.webp` | `combos/` | `1200×900` (`4:3`) | WebP / PNG | No | ChatGPT Image Gen | **Mandatory** |
| `1D-C04` | Grand Indian Feast | Combos | Image | `combo-feast.webp` | `combos/` | `1200×900` (`4:3`) | WebP / PNG | No | ChatGPT Image Gen | **Mandatory** |
| `1D-S01` | Biryani Strip | Strips | Image | `strip-01-biryani.webp` | `strips/` | `1200×900` (`4:3`) | WebP / PNG | No | ChatGPT Image Gen | **Mandatory** |
| `1D-S02` | Tandoor Strip (Default Active) | Strips | Image | `strip-02-tandoor.webp` | `strips/` | `1200×900` (`4:3`) | WebP / PNG | No | ChatGPT Image Gen | **Mandatory** |
| `1D-S03` | Live Fire Strip | Strips | Image | `strip-03-fire.webp` | `strips/` | `1200×900` (`4:3`) | WebP / PNG | No | ChatGPT Image Gen | **Mandatory** |
| `1D-S04` | Bread Bar Strip | Strips | Image | `strip-04-bread.webp` | `strips/` | `1200×900` (`4:3`) | WebP / PNG | No | ChatGPT Image Gen | **Mandatory** |
| `1D-S05` | Masala Chai Strip | Strips | Image | `strip-05-chai.webp` | `strips/` | `1200×900` (`4:3`) | WebP / PNG | No | ChatGPT Image Gen | **Mandatory** |
| `1D-S06` | Spice Pantry Strip | Strips | Image | `strip-06-spices.webp` | `strips/` | `1200×900` (`4:3`) | WebP / PNG | No | ChatGPT Image Gen | **Mandatory** |
| `1D-S07` | Chaat Bar Strip | Strips | Image | `strip-07-chaat.webp` | `strips/` | `1200×900` (`4:3`) | WebP / PNG | No | ChatGPT Image Gen | **Mandatory** |
| `1D-S08` | The Bar Strip | Strips | Image | `strip-08-bar.webp` | `strips/` | `1200×900` (`4:3`) | WebP / PNG | No | ChatGPT Image Gen | **Mandatory** |
| `1D-S09` | Long Tables Strip | Strips | Image | `strip-09-tables.webp` | `strips/` | `1200×900` (`4:3`) | WebP / PNG | No | ChatGPT Image Gen | **Mandatory** |

*(Optional: none strictly required — all Mini Category Strip cutouts reuse approved assets.)*

---

## 10. Individual Image-Generation Prompts (ChatGPT Image Generation)

> **Shared Photographic Style:** High-end editorial fine-dining photography, moody warm amber highlights against deep espresso/teal shadows, crisp shallow depth of field, natural film grain, zero text, zero logos, zero watermarks, zero floating overlays.

### Kitchen Video Poster / Flow Starting Reference (`1D-I00`)
- **`kitchen-fire-poster.png` (`16:9`, `1920×1080`):** *"Wide cinematic editorial photograph inside a moody upscale modern Indian restaurant kitchen. On the right third, a chef in a matte black chef jacket stands in three-quarter back profile tossing a heavy seasoned iron kadhai over a blazing stove. Center-left, a tall dramatic golden-amber cooking flame erupts brightly upwards with tiny glowing sparks. Dark muted teal-slate tiled kitchen wall in the background with soft cinematic haze. Left third remains darker and calmer for overlaid typography. Shot on 35mm cinema lens, rich amber-gold vs deep teal color grading, ultra realistic, no text, no logos."*

### Four Signature Combo Cards (`4:3`, `1200×900`)
1. **`combo-tandoor.png`:** *"Editorial moody fine-dining photograph of a premium Indian Royal Tandoor platter on a dark rustic wooden board: charred crimson-glazed tandoori chicken drumsticks, smoky lamb seekh kebabs, fresh mint leaves, pickled red onions, and vibrant green chutney in a matte ceramic cup. Warm golden side lighting, dark restaurant background with soft glowing bokeh, 3/4 angle, rich textures, no text."*
2. **`combo-biryani.png`:** *"Editorial fine-dining photograph of authentic Hyderabadi Chicken Dum Biryani served in a handcrafted dark matte bowl with visible saffron-gold and white long-grain basmati rice, succulent spiced chicken, caramelized crispy onions, fresh mint sprig, alongside small brass cups of cooling raita and mirchi ka salan. Warm candlelight glow, dark moody linen table, crisp shallow depth of field, no text."*
3. **`combo-kadhai.png`:** *"Dramatic moody editorial food photograph inside a dark restaurant kitchen: a chef holding a sizzling dark iron kadhai over bright leaping golden-amber flames with smoky aromatic steam, rich red-orange butter chicken glaze glistening in firelight. Deep obsidian dark background, blazing high-contrast fire glow, 3/4 angle, razor sharp sparks, no text."*
4. **`combo-feast.png`:** *"Elevated 3/4 overhead editorial photograph of a lavish candlelit Indian sharing dinner table for six: ornate centerpiece bowl of saffron biryani surrounded by creamy butter chicken, dal makhani, blistered garlic naan baskets, and warm brass cups under moody dark restaurant lighting with subtle hands reaching warmly from the edge. Rich intimate fine-dining atmosphere, no text."*

### Nine Expanding Dining Strips (`4:3`, `1200×900` — compose central subject cleanly so it reads well in both narrow vertical strip AND wide expanded frame!)
1. **`strip-01-biryani.png`:** *"Close-up moody editorial shot of a traditional brass handi of steaming saffron Hyderabadi biryani, dramatic delicate steam rising upward in warm amber spotlight, crispy shallots and mint leaves on top, dark espresso background, centered composition, no text."*
2. **`strip-02-tandoor.png`:** *"Cinematic editorial photograph of an artisanal Indian tandoor feast table: freshly charred tandoori platter, blistered butter naan stacked in a lined basket, small bowls of mint chutney and spiced yogurt, warm curls of steam rising softly in warm side sunlight against a dark moody dining room background, subject placed cleanly on the right-center third leaving calm dark space bottom-left for text overlay, no text."*
3. **`strip-03-fire.png`:** *"Dramatic narrow vertical-friendly editorial photo of a pure tall blazing golden-orange flame erupting from a heavy iron stove burner inside a pitch-dark kitchen, crisp luminous fire core with fine glowing embers, deep black background, high contrast, no text."*
4. **`strip-04-bread.png`:** *"Macro moody editorial food photograph of freshly baked blistered garlic butter naan brushed with melted ghee, topped with toasted minced garlic, fresh green coriander, and subtle char spots, warm directional rim light, dark stone surface, centered composition, no text."*
5. **`strip-05-chai.png`:** *"Atmospheric moody editorial photograph of steaming spiced Indian masala chai being poured in a thin golden stream into an artisanal dark terracotta kulhad cup, aromatic steam catching warm side light, dark slate moody background with hints of whole cinnamon and cardamom, no text."*
6. **`strip-06-spices.png`:** *"Rich dark moody macro editorial photograph of authentic whole Indian spices arranged in hammered brass bowls: vibrant crimson Kashmiri red chillies, star anise, green cardamom pods, saffron strands, and cinnamon bark glistening in warm amber light, ultra sharp texture, no text."*
7. **`strip-07-chaat.png`:** *"Candid editorial photograph of a fine-dining Indian chef in a crisp white jacket carefully plating delicate spiced starters in a softly lit modern restaurant pass, shallow depth of field focusing on the chef's hands and intricate plates, muted cool-warm cinematic tones, no text."*
8. **`strip-08-bar.png`:** *"Luxury editorial cocktail photograph of a glowing amber spiced craft cocktail in a tall crystal coupe glass garnished with a curled orange peel twist on a dark veined marble bar counter, warm backlit glow against deep obsidian shadows, minimal moody fine-dining bar atmosphere, no text."*
9. **`strip-09-tables.png`:** *"Warm atmospheric editorial wide-angle photograph inside an upscale contemporary Indian fine-dining room at evening: candlelit communal dark wood long tables, warm brass pendant glow, guests dining softly out of focus in deep ambient shadow, intimate celebratory mood, no text."*

---

## 11. Individual Video-Generation Prompt (Google Flow)

### `1D-V01` — `kitchen-fire-loop.mp4`
- **Reference Image First?** **YES** — generate `kitchen-fire-poster.png` (`1D-I00`) first and feed it as the **starting / style reference frame** in Google Flow!
- **Duration:** `6–8 seconds` (seamless loopable clip; target compressed desktop `1080p` ≤ `2.5–3.5 MB`, mobile `540p` ≤ `1.2–1.6 MB`).
- **Aspect Ratio:** `16:9` (`1920×1080`).
- **Opening Frame:** Exact match to `kitchen-fire-poster.png` — chef in matte black coat on right third over stove, calm dark teal-slate kitchen behind, bright golden flame starting to surge center-left.
- **Closing Frame:** Chef lowers iron kadhai back to resting heat as the flame settles gently toward opening height for seamless loop crossfade.
- **Camera Movement:** Locked-off cinema tripod shot (imperceptible micro handheld breath only; **no pans, no zooms** so left-side overlaid text stays rock-steady!).
- **Subject Movement:** Natural rhythmic wrist toss of the seasoned iron kadhai by the chef on the right; whole curry leaves/spices leap briefly inside the bright fire bloom.
- **Fire, Smoke & Steam:** Tall golden-amber flame surges up twice naturally in the center-left, releasing crisp delicate rising sparks and soft warm wispy smoke illuminated by the fire against dark cool-teal wall tiles.
- **Lighting:** High-contrast practical firelight illuminating the chef's sleeve and edge of face against dark cool teal-slate background.
- **Seamless Loop Requirement:** Keep background wall, camera position, and stove base static; gentle flame ebb at start and end so a clean `0.4s` loop crossfade (or Flow loop option) hides the seam completely.
- **Google Flow Prompt:**
  > *"Locked-off 35mm cinema shot inside a moody modern Indian restaurant kitchen. Using the provided reference frame, a chef in a matte black jacket on the right rhythmically tosses a heavy seasoned iron kadhai over a blazing stove as tall golden-amber flames surge up naturally on the center-left with glowing sparks and subtle aromatic smoke curling upwards. Dark cool teal-slate tiled wall behind, left third remains calm and dimly lit. Warm flickering firelight reflects subtly across the chef's jacket. Slow natural fire rhythm returning calmly toward the initial heat level for a seamless loop. Static camera, photorealistic, cinematic color grading, 24fps film motion."*
- **Negative Prompt:**
  > *"camera pan, zoom, shaky handheld, fast cuts, text, subtitles, logos, watermark, cartoon, distorted hands, extra limbs, bright daylight, washed-out whites, explosion debris, smoke obscuring entire frame."*

---

## 12. Responsive Design Strategy

- **Desktop (`1920×1080`, `1440×900`, `1366×768`, `1895×876`):**
  - Mini Category Strip: full row of 8 cutouts.
  - Kitchen Banner: rounded dark container (`~89% W`), video + left editorial overlay, 4 overlapping combo cards (`repeat(4, 1fr)`).
  - Expanding Dining Strips: 9 side-by-side rounded vertical strips (`~64vh`), hover/click expands (`6.52 : 1` ratio).
- **Tablet (`768×1024`):**
  - Combo cards shift to `2×2` grid overlapping banner cleanly.
  - Dining strips shift to compact horizontal scrollable or `5+4` interactive accordion without cramped vertical labels.
- **Mobile (`390×844`):**
  - Mini Category Strip: 3 visible horizontally, swipeable.
  - Kitchen Banner: tall moody vertical crop with crisp stacked headline & CTA.
  - Combo cards: horizontal snap-scroll carousel (`1.3` cards visible for clear swipe affordance).
  - Dining Strips: stacked vertically into horizontal bars; scroll-driven opening at `55%` viewport height, with tap-override pausing scroll opening until user scrolls `~1/3` viewport further.

---

## 13. Technical Implementation Plan (No Framework Changes)

Using existing vanilla JS + Vite + GSAP + ScrollTrigger + single `Lenis` instance:
- `frontend/src/landing/data/kitchenData.js` — Centralized config for category strip links, kitchen video metadata, 4 combos, and 9 dining strips.
- `frontend/src/landing/components/categoryStripSection.js` — Lightweight reusable strip scrolling smoothly to `#set-your-table` tabs.
- `frontend/src/landing/components/kitchenSection.js` — Rounded lazy-loaded `<video>` banner + `IntersectionObserver` play/pause + 4 overlapping combo cards.
- `frontend/src/landing/components/diningStripsSection.js` — 9 expandable photo strips (desktop hover/click + mobile tap-overrides-scroll logic).
- `frontend/src/landing/styles/kitchen.css` — Scoped styles preserving zero glassmorphism, clean typography, and crisp contrast.
- `frontend/scripts/optimize_kitchen_assets.py` — Non-destructive Python pipeline optimizing masters → crisp WebP derivatives (mirroring Phase 1C).

---

## 14. Performance Requirements

- **Shared Smooth Scroll:** Keep the single `Lenis` instance in `index.js` — never create a second instance.
- **Lazy Video Loading:** `preload="none"`, attach `src` only within `600 px` of viewport, auto-pause off-screen, serve `540p` mobile clip on small screens / `saveData`.
- **Smooth Strip Transitions:** Animate `flex-grow` / `opacity` cleanly without re-measuring page layout every frame; guard hover/tap updates against rapid thrashing.
- **Images:** Lazy-load below-the-fold WebP images with explicit `aspect-ratio` dimensions to guarantee **zero CLS**.
- **Accessibility:** Full `prefers-reduced-motion` support (poster-only fallback for video, instant strip expansion, static category strip) + keyboard `Enter`/`Space` strip selection.

---

## 15. Recommended Asset-Generation Sequence

1. **Batch 1 — Video Anchor:** Generate `kitchen-fire-poster.png` (`1D-I00`) in ChatGPT Image Gen and approve framing/lighting first.
2. **Batch 2 — Kitchen Video:** Feed `kitchen-fire-poster.png` into **Google Flow** to generate `kitchen-fire-loop.mp4` (`6–8 s`, `16:9`). *(We can generate the `540p` mobile derivative and WebP poster during optimization once `ffmpeg` or local encoder is available, or directly from Flow.)*
3. **Batch 3 — 4 Combo Photos:** Generate `combo-tandoor.png`, `combo-biryani.png`, `combo-kadhai.png`, `combo-feast.png` in **one single ChatGPT chat** to guarantee matching warm lighting & dark editorial mood.
4. **Batch 4 — 9 Dining Strip Photos:** Generate `strip-01` through `strip-09` in one ChatGPT chat (starting with `strip-02-tandoor.png` as default active hero strip).

---

## 16. Remaining Uncertainties

1. **Final Brand Copy & Pricing:** Combo prices, discount savings, and ratings are provisional demonstration values until **Phase 7**.
2. **Video Encoding Tooling:** `ffmpeg` is not currently installed on this machine. When `kitchen-fire-loop.mp4` is supplied, we can either compress the `540p` mobile derivative via OpenCV/browser export or install `ffmpeg` before Phase 1D optimization.
3. **Combo `Add to my booking` CTA (Mobile):** Observed on mobile at `00:20.50–00:21.50`; confirm during implementation whether tapping a combo card should append its summary to `sessionStorage['dineverse_preorder_v1']` (with honest toast) or link gently to `#set-your-table`.
4. **3D Restaurant Alignment:** `strip-08-bar` and `strip-09-tables` intentionally maintain contemporary warm-wood/brass dark fine-dining styling so they harmonize seamlessly with the future **Phase 3 3D venue** without forcing premature architectural decisions.
