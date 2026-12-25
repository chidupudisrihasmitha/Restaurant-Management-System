# Phase 1G — Fire & Steam Split-Video Experience & Premium Footer: Reference Analysis & Asset Planning

**Project:** `DineVerse` — Immersive 3D Dining and Smart Restaurant Management System *(temporary configurable identity)*  
**Branch:** `develop`  
**Verified Baseline Commit:** `061fe81` *(Phase 1F Complete)*  
**Local Checkpoint:** `pre-phase-1g-checkpoint` → `061fe81` *(`main` untouched at `d529e8d`)*  
**Scope:** Reference analysis & asset planning **only** — no Phase 1G code implemented, no new assets generated, backend untouched.

---

## 1. Verified Reference Observations

Directly inspected sources:
- `references/landing_page.mp4` (`00:51.00–01:03.90`, **52 sequential frames** extracted at `4 FPS` into Gitignored `tmp_frames/phase1g_ref/` + `sheet_1.png`–`sheet_4.png`).
- `references/restaurant-premium-main/restaurant-premium-main/screenshots/08-fire-and-steam.png`.
- `docs/PHASE_1F_REPORT.md` & `docs/IMPLEMENTATION_ROADMAP.md`.

### Fire & Steam Split-Video (`00:54.00–00:57.50`, `08-fire-and-steam.png`)
- **Outlined giant background marquee strips** peek above & below the rounded dark frame (`FIRE & STEAM · ...` above; `MADE TO ORDER · ...` below).
- **Centered rounded dark video comparison frame** (`~88–90% W`, `border-radius: ~24px`, `aspect ~16:8–16:9` desktop, tall vertical on mobile).
- **Split wipe mechanism:** Crisp vertical divider line with centered circular white drag handle (`← →`). Automatically sweeps gently back & forth until the user drags/touches/focuses it; manual control immediately takes priority.
- **Overlays:**
  - Top-center: **`TWO STATIONS.`** (white) / **`ONE KITCHEN.`** (sun yellow) + subtitle + **`BOOK A RESERVATION →`** yellow pill CTA.
  - Top-right dark card: `TONIGHT · FROM 6 PM` / **`Pick your seat in 3D`** / white **`EXPLORE THE VENUE →`** pill (preview link only in Phase 1G).
  - Bottom-left: **`02`** *(yellow)* + **`FIRE`** *(amber-gold)* + short caption.
  - Bottom-right: **`03`** *(yellow)* + **`STEAM`** *(crisp white glow)* + short caption.

### Footer (`00:57.50–01:03.90`)
- Full-bleed deep crimson footer directly beneath the bottom outlined marquee strip:
  - Headline: *"Let's Raise a Glass Together."* (adapted to DineVerse) + brand emblem on right.
  - Multi-column link layout: Explore, Experiences, Location / Hours *(placeholder-free preview labels — no invented addresses, phone numbers, emails, or real hours!)*, copyright bar.
  - Ends above the persistent slim crimson ticker.

---

## 2. Proposed Enhanced DineVerse Experience (Beyond Reference)

### A. Fire & Steam — Authentic Indian Split-Video
- **FIRE (Left Layer):** Live clay **tandoor cooking** — charred crimson tandoori chicken skewers glowing above bright golden embers & licking flames in dramatic amber-crimson light.
- **STEAM (Right Layer):** Traditional **copper/brass handi** of **Hyderabadi dum biryani** — lid slowly lifting as fragrant translucent steam curls smoothly upward in warm atmospheric kitchen lighting.
- **Enhancements:**
  - Smooth GPU `clip-path: inset(0 calc(100% - var(--split)) 0 0)` wiping (zero layout reflow!).
  - Floating **3D tactile drag handle** with subtle hover elevation, ring glow, keyboard `ArrowLeft`/`ArrowRight` + `Home`/`End` (`role="slider"`), touch drag without locking vertical page scroll.
  - Gentle introductory auto-sweep when scrolled into view (`0.38 ↔ 0.62`), permanently yielding on first manual pointer/touch/keyboard interaction.
  - Restrained CSS perspective depth + subtle opposing marquee scroll speeds above & below.
  - **Reduced-motion:** Static `50/50` split poster comparison with fully interactive keyboard/drag handle (zero auto-sweep, zero video playback).

### B. Premium DineVerse Footer
- Deep crimson-to-espresso atmospheric gradient (`#7A0E27 → #3E0614 → #180308`) with antique-gold hairline separators (`rgba(249,194,31,0.28)`).
- Oversized scroll-revealed **`DINEVERSE`** editorial wordmark at the bottom with subtle depth parallax.
- Clean columns: **Explore** (Hero, Set Your Table, Kitchen, Menu Book, Beverages, Offers), **Experiences** (Main Dining, The Bar, Open Terrace, Private Lounge — jumping to `#book-preview`), **Venue & Hours** *(marked clearly as "To be announced / Demo placeholder" — zero invented address, phone, or hours!)*, smooth **Back to Top ↑** button.
- **Zero new footer photos needed** — pure CSS lighting, hairline borders, and existing SVG flame emblem!

---

## 3. Complete Asset Inventory (Phase 1G)

Total new assets required: **4 files** (`2` poster source images + `2` seamless looping H.264 videos). **Zero footer assets needed.**

| ID | Name | Exact Filename | Destination (`frontend/public/assets/fire-steam/`) | Specs | Tool |
|---|---|---|---|---|---|
| `1G-I01` | **Fire Poster (Flow Start Ref)** | `fire-poster.png` | `fire-poster.png` | `16:9`, `1920×1080` | ChatGPT Image Gen |
| `1G-I02` | **Steam Poster (Flow Start Ref)** | `steam-poster.png` | `steam-poster.png` | `16:9`, `1920×1080` | ChatGPT Image Gen |
| `1G-V01` | **Fire Seamless Loop** | `fire-loop.mp4` | `optimized/fire-loop.mp4` | `16:9`, `1280×720`, `24fps`, `6–8s`, H.264 | **Google Flow** |
| `1G-V02` | **Steam Seamless Loop** | `steam-loop.mp4` | `optimized/steam-loop.mp4` | `16:9`, `1280×720`, `24fps`, `6–8s`, H.264 | **Google Flow** |

*(Remember: add explicit `.gitignore` exceptions ONLY for the two approved runtime videos `optimized/fire-loop.mp4` and `optimized/steam-loop.mp4`, matching our Phase 1D.1 workflow!)*

---

## 4. Individual ChatGPT Image Generation Prompts (Matching Horizon & Framing!)

> **Shared Framing Rule:** Generate both in **one single ChatGPT chat** so camera height, lens perspective (`35mm`, slight `15°` downward angle), dark moody kitchen background, and center focal position align seamlessly across the split divider! Zero text, zero logos, zero watermarks.

1. **`fire-poster.png` (`1920×1080`, `16:9`):**  
   *"Wide cinematic editorial photograph inside a moody luxury Indian restaurant kitchen. Center frame shows the glowing mouth of a traditional clay tandoor oven packed with blazing golden-orange embers. Two steel skewers loaded with glistening crimson-spiced tandoori chicken pieces rest over the roaring heat as bright amber flames and tiny sparks rise upward. Dark obsidian and smoky charcoal background with warm crimson edge lighting. Keep calm darker space near top center and bottom corners for typography. Shot on 35mm cinema lens, ultra realistic, no text, no logos."*
2. **`steam-poster.png` (`1920×1080`, `16:9`):**  
   *"Wide cinematic editorial photograph inside the exact same moody luxury Indian restaurant kitchen, matching camera height and 35mm slight downward angle. Center frame shows a traditional hammered copper-and-brass Hyderabadi dum biryani handi resting on dark stone as a chef's hands lift the brass lid slightly, revealing fragrant saffron-gold and white long-grain basmati rice with lush soft translucent aromatic steam rising gently upward. Warm soft golden side-lighting against deep dark charcoal shadows. Keep calm darker space near top center and bottom corners for typography. Ultra realistic, no text, no logos."*

---

## 5. Individual Google Flow Image-to-Video Prompts

1. **`fire-loop.mp4` (starting frame: `fire-poster.png`, `6–8s`, `16:9`, locked tripod):**  
   > *"Locked-off 35mm cinema shot. Using the provided reference frame, glowing orange-gold flames lick gently upward around the skewered crimson tandoori chicken above the blazing clay tandoor embers. Fine glowing sparks drift slowly upward into dark smoky kitchen air. Static camera, natural warm flickering firelight, calm gentle flame rhythm returning toward opening height for a seamless loop. Photorealistic, 24fps, muted audio, no text, no zoom, no pan."*  
   > **Negative:** *"camera movement, pan, zoom, fast cuts, text, watermark, cartoon, distorted skewers, explosion."*

2. **`steam-loop.mp4` (starting frame: `steam-poster.png`, `6–8s`, `16:9`, locked tripod):**  
   > *"Locked-off 35mm cinema shot. Using the provided reference frame, the chef slowly lifts the brass lid of the copper Hyderabadi biryani handi slightly higher as soft translucent white steam curls gracefully upward through warm golden backlight, revealing glistening saffron basmati rice below. Static camera, serene atmospheric slow motion, gentle fading steam loop. Photorealistic, 24fps, muted audio, no text, no zoom, no pan."*  
   > **Negative:** *"camera movement, pan, zoom, fast cuts, text, watermark, heavy white smoke wall obscuring entire frame, distorted hands, cartoon."*

---

## 6. Performance, Accessibility & Phase 1H Carry-Over Notes

- **Single `Lenis` + `GSAP ScrollTrigger`:** Reuse existing pipeline — zero duplicate loops.
- **Lazy Dual-Video Loading:** `preload="none"`, `IntersectionObserver` attaches `src` within `600px`, plays only when `≥ 15%` visible, pauses automatically offscreen and on hidden tabs, shows crisp WebP posters immediately.
- **Efficient Split Clipping:** Pure GPU `clip-path` + `translate3d` handle (zero width reflow!).
- **Accessibility:** Keyboard-operable slider (`role="slider"`, `aria-valuemin="0"`, `aria-valuemax="100"`, `aria-valuenow`), semantic footer nav, reduced-motion static posters.
- **Phase 1H Carry-Over Item Logged:** Investigate the occasional `58.3 ms` max frame-time spike observed during rapid scroll in the Phase 1F beverage reel (alongside full landing-page performance tuning & final polish).

---

## 7. Decisions Requiring Approval Before Implementation

1. Approve the **2 poster images + 2 seamless looping videos** (`fire-poster.png`, `steam-poster.png`, `fire-loop.mp4`, `steam-loop.mp4`) and their ChatGPT / Flow prompts.
2. Confirm placeholder-only **Venue & Hours** copy in the footer until Phase 7 final branding.
3. Once all 4 assets are supplied inside `frontend/public/assets/fire-steam/`, we will optimize them, update `.gitignore` exceptions, and implement **Phase 1G** to complete the entire landing page!
