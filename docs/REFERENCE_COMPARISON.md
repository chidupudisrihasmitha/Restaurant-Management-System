# Reference Comparison

**Status:** Partially blocked — missing `current_implementation.mp4`.

---

## 1. Missing Input Disclosure

The Phase 0A specification requested comparing `current_implementation.mp4` against `landing_page.mp4` and `table_booking.mp4`.

Upon verifying the workspace (`d:\II YEAR\TERM II\ADS\Project\Restaurant-Management-System\references\`):
- `landing_page.mp4` — **Present** (12,690,545 bytes)
- `table_booking.mp4` — **Present** (12,993,276 bytes)
- `current_implementation.mp4` — **NOT PRESENT**

Per project rules:
- The previous project stored on another drive was **NOT accessed**.
- No comparison claims, timestamps, or visual defects are fabricated.

---

## 2. How This Fresh Project Will Maintain Parity With the References

Once `current_implementation.mp4` is supplied (if desired), a concrete side-by-side defect table will be added here. In the meantime, **DineVerse** enforces these non-negotiable quality and fidelity guardrails derived directly from `references/`:

| Area | Reference Requirement | Guardrail for DineVerse |
|---|---|---|
| **Landing Page Fidelity** | Top-down rotating table, drop-in pre-order, CSS 3D menu book, pinned cocktail reel with jelly ribbon, Fire & Steam drag wipe, bar nights marquee | Exact section order, composition, palette & interactions preserved; Indian food/video content authored directly without redesigning UI |
| **Prohibited Substitutions** | Cinematic bespoke sections and authentic motion choreography | No generic redesigns, no ordinary card-based replacements, no unnecessary glassmorphism, no extra decorative containers, no simplified animations |
| **Typography & Motion** | `Archivo Expanded` + `Anton`, zero-depth crisp flat menu pages, pre-cached scroll positions, smooth Lenis + GSAP ScrollTrigger sync | Avoid frame-by-frame layout thrashing and ensure crisp text at all scroll states |
| **3D Realism & Architecture** | Licensed GLB models (Sketchfab/Poly Haven), warm walnut/lime-plaster/flagstone palette, velvet without roughness map, Day/Sunset/Night moods, LUT + bloom + sun shafts | Preserve reference architectural environment (no Indian architectural redesign); no primitive stand-ins without approval |
| **Branding** | Configurable identity | Use `DineVerse` as temporary identity only; keep branding configurable until Phase 7 approval |
| **Performance** | `< 4 s` poster-first load at 50 Mbps, `meshopt` + `WebP` compression, instanced repeated objects, lazy HDRIs | Measure asset sizes and console errors at every phase |
| **Guest Control** | Free-walk exploration with zero forced tours or arrival pop-ups | Seat picking & reservation ticket open only on user click |
