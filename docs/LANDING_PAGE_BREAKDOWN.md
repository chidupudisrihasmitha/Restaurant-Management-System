# Landing Page Breakdown

> **DineVerse Content Adaptation & Strict Fidelity Contract (Phase 0B Update):**  
> This document preserves the factual breakdown of the original reference landing page below. In **DineVerse** (`Advanced Data Structures` project, temporary configurable branding), **Indian dishes, Indian spice/ingredient sprites, and Indian cooking videos** are used directly from Phase 1A onward — strictly as a **content swap, never a UI redesign**.  
> All reference composition, section order, palette, typography, spacing, splash loader, navigation, rotating table mechanics, menu book, beverage reel + SVG jelly ribbon, offers slider, mood marquee, Fire & Steam split-video interaction, footer, responsive behaviour, and easing/timing are preserved verbatim.  
> **Hero 8-dish Indian lineup:** `dish-biryani` (Hyderabadi Dum Biryani), `dish-tandoori` (Tandoori Chicken), `dish-butterchicken` (Butter Chicken), `dish-paneer` (Paneer Tikka), `dish-mutton` (Mutton Rogan Josh), `dish-chicken65` (Chicken 65), `dish-dal` (Dal Makhani), `dish-gulabjamun` (Gulab Jamun).

**Sources Verified:**
- `references/landing_page.mp4` (`00:00` – `01:04`, side-by-side Desktop + Mobile recording)
- `references/restaurant-premium-main/restaurant-premium-main/` (`README.md`, `HOW-WE-MADE.md`, `PROMPTS.md`, `PSEUDOCODE.md`, `screenshots/01`–`09`)

---

## 1. Chronological Video Sequence & Section Breakdown

| Video Timestamp | Section | Key Visuals & Interaction Observed |
|---|---|---|
| `00:00–00:02` | **Splash / Brand Loader** | Dark warm espresso/crimson gradient backdrop with animated brand mark centered on both Desktop and Mobile. |
| `00:02–00:04` | **Hero: Rotating Dinner Table (Overview)** | Top-down cream linen circular table displaying 8 signature dishes in a ring on deep crimson background; floating pill navbar (`HOME`, `COCKTAILS`, `MENU`, `KITCHEN`, `BOOK IN 3D`, `BOOK A TABLE`) and bottom crimson scrolling ticker. |
| `00:04–00:10` | **Hero: Dish Focus & Rotation** | Table shifts/rotates to focus individual dishes (`RED OIL WONTONS`, `KUNG PAO PRAWNS`). Left column displays index (`03 / 08`), category, bold condensed title (white + sun yellow), description, price, `VIEW THE DISH` pill button, arrow controls + step progress dots, and `"OPEN NOW · UNTIL 23:30"` pill. Opening a dish (`00:06`) flies loose ingredient sprites around the plate. |
| `00:10–00:18` | **Set Your Own Table (Pre-Order)** | White background. Large circular linen-lined wooden-rim table on left; right column has heading `SET YOUR OWN TABLE`, category tabs (`TO START`, `FROM THE WOK`, `FROM THE ROAST`, `NOODLES & RICE`, `SOMETHING SWEET`), dish list with `+` buttons and quantity badges; sticky notched ticket `"YOUR TABLE"` shows live item list, total in `₹`, and `"ORDER WITH MY BOOKING"` button. Adding dishes drops them onto table slots with `×2` / `×3` badges. |
| `00:18–00:22` | **The Kitchen & Combo Cards** | Full-width looping wok-fire video banner with dark overlay, headline `"CLEAN FLAVOURS, FIERCE FIRE, HONEST INGREDIENTS"`, and `"SEE THE MENU"` button. Overlapping bottom row of 4 combo cards (`CHEF'S PICK`, `SIGNATURE`, `DATE NIGHT`, `GROUP`) with photo, rating pill, crossed-out original price, current price, and green `Save ₹...` badge. |
| `00:22–00:24` | **Dining at The Wok (Expanding Strips)** | White background, centered crimson headline `"DINING AT THE WOK"`. Horizontal row of tall rounded vertical photo strips (9 strips: `ROAST DUCK`, `DIM SUM`, `WOK STATION`, `HAND PULLED`, `OOLONG SERVICE`, `SICHUAN PANTRY`, `DUMPLING BAR`, `THE BAR`, `LONG TABLES`). One active strip expands wide showing subtitle & label; hover expands on desktop, tap/scroll expands on mobile vertical stack. |
| `00:24–00:34` | **The Menu Book ("Open the Book")** | Centered section on light background with subtle oversized background characters. Starts closed on a dark leather cover (`00:24`), opens smoothly on scroll through chapters (`Welcome / Dim Sum`, `From the Wok`, `Roast`, `Bar & Tea`, `The Fire Tasting`), ending on a back-page mark (`00:32`). Left page: full photo + chapter intro; right page: dish rows with veg/non-veg icons, dotted leaders, prices. Bottom pill bar has prev/next arrows and chapter jump chips (`COVER`, `DIM SUM`, `FROM THE WOK`, `ROAST`, `NOODLES & RICE`, `BAR & TEA`, `TASTING`). |
| `00:34–00:37` | **Inline Booking Card ("Book a Table.")** | *(Note: appears between Menu Book and Cocktail Reel in the video at `00:34–00:37`, even though not shown as a separate screenshot in `screenshots/01`–`09`.)* Dark rounded card with rotating photo panel, date/time chips, guest stepper, zone selector, and `"BOOK IN 3D VIEW"` button. |
| `00:37–00:46` | **Cocktail Reel (Pinned Horizontal Scroll)** | SVG wavy crimson `"jelly ribbon"` marquee along top (`NEGRONI · LYCHEE SPRITZ · CHAMPAGNE NIGHTS · SUNSET SESSIONS · NEON FRIDAYS`). Dynamic headline typing/changing prefix (`SERIOUSLY / DANGEROUSLY / MUCH TOO / WILDLY`) + `"DELICIOUS."`. Pinned vertical scroll translates 8 cocktail cards horizontally (`01 SICHUAN RITA` through `08 CHAMPAGNE RAIN`) with oversized red-orange numbers, slight tilt/wobble tied to scroll velocity, and bottom `SCROLL →` progress bar (`01 / 08`–`08 / 08`). |
| `00:46–00:48` | **Offers Slider** | Centered rounded crimson-striped promo card (`"Hand-folded DIM SUM BRUNCH FEAST · Saturday & Sunday"`, `"UP TO SAVE 30% OFF"` badge, dish cutout on right, `ORDER NOW` yellow pill, left/right arrows, pagination dots). |
| `00:48–00:54` | **Every Night Has a Mood** | Full-width rounded crimson band with header `"AT THE BAR THIS WEEK — EVERY NIGHT HAS A MOOD."`. Infinite auto-scrolling horizontal marquee of tilted white-framed photo cards with yellow day/category pills and circular arrow buttons; active/hovered card straightens, lifts, and reveals a details drawer (`When`, description). Pauses on hover/tap. |
| `00:54–00:58` | **Fire & Steam (Split Video Wipe)** | Full-width rounded dark frame splitting two videos (`02 FIRE — wok hei at 400°` vs `03 STEAM — bamboo, slow & soft`) with centered round drag handle (`← →`), outlined marquee text behind (`FIRE & STEAM · WOK HEI · DIM SUM`), `"BOOK A RESERVATION"` CTA, and top-right `"Pick your seat in 3D — EXPLORE THE VENUE"` glass card. |
| `00:58–01:04` | **Footer** | Full-bleed crimson footer with `"Let's Raise a Glass Together."`, navigation links, address/hours, contact info, brand emblem, and copyright bar above persistent ticker. |

---

## 2. Design System Summary

- **Primary Palette:** Deep crimson / burgundy, warm espresso-umber (hero gradient), sun yellow (`#F6C324`-family accent), cream linen, crisp white.
- **Typography (per `PROMPTS.md`):**
  - Heavy wide sans for headlines (`Archivo Expanded`)
  - Condensed poster sans for dish/cocktail titles and prices (`Anton`)
  - Clean sans body copy
- **Motion Stack (Planned for this fresh project):**
  - `GSAP` + `ScrollTrigger` for pinned cocktail reel, menu book page-turn progress, section reveals, and hero dish transitions
  - `Lenis` for smooth scrolling synchronized with ScrollTrigger
  - CSS 3D `rotateY` transforms (with `z=0` snapping when flat for crisp text, per `HOW-WE-MADE.md`) for the menu book
  - Pointer drag + snap rotation for the hero table and Fire & Steam split wipe
  - Pre-cached layout measurements (re-measured only on resize) to maintain smooth frame rates

---

## 3. Mobile Behaviour Observed (`landing_page.mp4`)

- Hero stacks title & controls above the rotating plate.
- Set Your Own Table puts the circular table on top, scrollable dish list and sticky bar below.
- Expanding Dining Strips stack vertically; tap overrides scroll-driven opening until user scrolls ~1/3 screen.
- Menu Book switches to a single-page width with larger readable text and removes blank height below the pinned container.
- Cocktail Reel keeps the jelly ribbon and shows one primary card at a time.
- Booking card uses the photo as a compact cover banner above inputs.
