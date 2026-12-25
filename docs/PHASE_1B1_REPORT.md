# Phase 1B.1 — Cinematic Motion Polish Report

**Project:** `DineVerse` — Immersive 3D Dining and Smart Restaurant Management System *(temporary configurable identity)*  
**Branch:** `develop`  
**Pre-Phase-1B.1 Local Checkpoint:** `c02b270` *(local tag `pre-phase-1b1-checkpoint` + bundle backup, not pushed)*  
**Status:** Complete — Awaiting Manual Visual Approval Before Phase 1C *(no additional assets generated; backend untouched)*

---

## 1. Reference Re-Inspection Findings (`landing_page.mp4` `00:05.200–00:06.800` at 3 FPS, high res)

- **Verified Reference Behaviour:**
  - Desktop ingredients fan tightly around the right `180°` hemisphere (`~11:30` → `~5:30`) at varied radial distances and scales, with NO connecting spider-web lines — each sprite pairs with a small dark horizontal pill label beside it.
  - Focused cream linen remains bright, warm, and golden (only outer corners deepen into warm cinnamon-espresso; no grey muddy overlay).
  - Mobile focus places ingredients cleanly on the warm cream linen **below** the focused plate in a compact balanced 2-row constellation (`00:06.333`).
- **Proposed Refinements Applied (beyond reference docs):**
  - Dual-layer simultaneous cross-mask text swap (`dv-mask-ghost` exiting as live incoming line enters) to eliminate any blank title/description frame during rotation.
  - Pre-composited radial contact shadows (`::before`) and 2-layer GPU opacity background crossfades to cut rotation `p95` frame time by **3.3×**.

---

## 2. Targeted Refinements Implemented

1. **Performance Root-Cause Fix (Rotation `p95` `33.3 ms → 10.1 ms`):**
   - Removed per-frame `filter: drop-shadow(...)` blur shaders from all 8 rotating plates — replaced with lightweight pre-composited radial contact shadows (`::before`).
   - Hidden inactive brushstroke halos via `display: none` instead of leaving 7 invisible `800×800` `mix-blend-mode: multiply` layers compositing during rotation.
   - Replaced root CSS-variable gradient animation (`gsap.to(..., { '--dv-cur-*' })`) with two pre-painted GPU opacity crossfade background layers (`data-bg-a`, `data-bg-b`).
   - Added `contain: layout style` on `.dv-hero`, `.dv-table-stage`, and `.dv-table`.
2. **Dish-Focus Choreography & Warm Golden Lighting:**
   - Enlarged spotlight dish prominence (`min(50vh, 31.5vw, 456px)` on desktop, crisp tight grounded shadow).
   - Replaced muddy grey scrim with warm golden-amber linen spotlight (`rgba(255,228,180,0.20)` center → warm espresso edges `rgba(44,16,6,0.56)`).
   - Surrounding inactive plates pull away cleanly (`scale: 0.80`, `opacity: 0`) leaving clean warm cream linen.
3. **Organic Curved Flying Ingredient Constellations:**
   - Removed vertical column layout and spider-web leader lines.
   - Split X/Y easing (`power3.out` / `back.out(1.08)` vs `back.out(1.24)`) creates natural swept curved trajectories from beneath the plate.
   - Varied per-slot distance, scale (`0.92–1.14×`), and sprite rotation with crisp horizontal pill labels (`112×112` desktop sprites).
   - Dedicated presets for Desktop (`1440`/`1895`/`1920`/`1366`), Tablet (`768×1024`), and Mobile (`390×844` — 2 clean rows on the warm linen beneath the plate).
4. **Zero-Blank Masked Text Continuity:**
   - Clones outgoing headline/copy inside `.dv-mask` as `.dv-mask-ghost` while updating live text and sliding both synchronously upward/downward based on rotation direction — zero blank frames and clean interruption on rapid clicks.

---

## 3. Measured Interaction Performance & Verification

### Frame Timing Comparison (`requestAnimationFrame`, headless Edge CDP)

| Metric | Phase 1B (Before) | Phase 1B.1 (After) | Improvement |
|---|---:|---:|---:|
| Rotation `avgFrameMs` | `16.56 ms` (`60.4 FPS`) | **`8.79 ms` (`113.7 FPS`)** | **−46.9%** |
| Rotation `p95FrameMs` | `33.3 ms` | **`10.1 ms`** | **−69.7%** |
| Rotation `maxFrameMs` | `41.3 ms` | **`24.9 ms`** | **−39.7%** |
| Focus `avgFrameMs` | `8.78 ms` (`114.0 FPS`) | **`8.68 ms` (`115.3 FPS`)** | Slightly faster |
| Focus `p95FrameMs` | `9.1 ms` | **`8.9 ms`** | **Sub-9 ms** |

### Functional, Responsive & Build Checks
- **Wraparound:** `8 → 1` (`-45°`) **PASS** · `1 → 8` (`+45°`) **PASS**
- **Rapid `5×` clicks:** Landed at exact `idx: 5` (**PASS**)
- **Angular drag (click-vs-drag):** Rotated without opening focus (**PASS**)
- **All 8 dishes focus open/close cycle:** **`8/8 PASS`**
- **All 6 viewports (`1895×876`, `1920×1080`, `1440×900`, `1366×768`, `768×1024`, `390×844`):** `overflowX: false`, `brokenImages: []`, `highResCount: 8`
- **Console / Exceptions / Network failures:** `0 / 0 / 0`
- **Build:** `npm --prefix frontend run build` succeeded in `841 ms` (`CSS 24.89 kB / gzip 5.85 kB`, `JS 112.87 kB / gzip 41.26 kB`)
- **Backend:** `pytest -v` passed (`1 passed in 0.92s`); `/api/health` and Vite proxy `/api/health` both `ok`

---

## 4. Local Visual Evidence (Gitignored)

- `tmp_frames/phase1b1_qa/compare_focus_{biryani,gulabjamun,mobile}.png` *(before 1B vs after 1B.1)*
- `tmp_frames/phase1b1_qa/focus_biryani_{seq1_launch,seq2_arc}.png` *(curved trajectory frames)*
- `tmp_frames/phase1b1_qa/rot_mid_text_continuity.png` *(mid-rotation dual-layer cross-mask frame)*
- `tmp_frames/phase1b1_qa/focus_{biryani,tandoori,gulabjamun,tablet_768x1024,mobile_390x844}.png`
- `tmp_frames/phase1b1_qa/hero_{1895x876,1920x1080,1440x900,1366x768,768x1024,390x844}.png`
- `tmp_frames/phase1b1_qa/qa_1b1_report.json`

---

*Stopping after Phase 1B.1. Both dev servers remain running for manual inspection. Awaiting explicit visual approval before Phase 1C.*
