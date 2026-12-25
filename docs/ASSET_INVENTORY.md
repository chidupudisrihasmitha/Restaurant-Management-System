# Asset Inventory

Every asset category required to faithfully recreate the landing page and 3D booking experience.  
**Rule:** Do not substitute realistic 3D models with primitive geometry without explicit user approval.

## Classification Legend
- **Available locally** — File exists in this workspace ready for use.
- **Available from a verified external source** — License and URL verified in `references/3d-table-booking-main/3d-table-booking-main/docs/CREDITS.md`.
- **Requires image generation** — Bespoke consistent flat-lay/editorial images needed.
- **Requires video generation** — Short looping clips needed.
- **Requires 3D modelling** — Custom procedural/Blender geometry required.
- **Missing or unavailable** — Referenced but not present locally.

---

## 1. Reference & Comparison Media

| Asset | Classification | Source / Notes |
|---|---|---|
| `references/landing_page.mp4` | Available locally | Reference video only (watermarked; do not ship to frontend) |
| `references/table_booking.mp4` | Available locally | Reference video only (watermarked; do not ship to frontend) |
| Reference screenshots (20 PNGs) | Available locally | Reference only inside `references/` |
| `current_implementation.mp4` | **Missing or unavailable** | Not present in workspace |

---

## 2. Landing Page Assets (`frontend/src/landing/`)

| Asset Group | Specific Items | Classification | Notes |
|---|---|---|---|
| **Food Flat-Lays (10)** | Seamless linen texture + 8 circular top-down dish PNGs (transparent alpha) + 1 loose ingredients sprite grid (`4×4`) | Requires image generation | Prompt specification documented in `references/restaurant-premium-main/restaurant-premium-main/PROMPTS.md` |
| **Venue & Dining Photos** | 9 dining strip images, combo card photos (4), cocktail photos (8), bar night card photos (6+), menu chapter photos | Requires image generation | Or licensed restaurant photography converted to WebP |
| **Kitchen Videos (3)** | Wok fire clip, dim sum steam clip, line cooks clip (+ poster frames + 540p mobile versions) | Requires video generation | Or licensed Pexels/stock footage converted to WebM/MP4 |
| **Brand Logo & Icons** | Vector logo mark, veg/non-veg marks, decorative stamps | Requires image generation | Or custom SVG authoring |

---

## 3. 3D Models (Verified in `references/3d-table-booking-main/3d-table-booking-main/docs/CREDITS.md`)

All Sketchfab models are **CC BY 4.0** (attribution required); all Poly Haven assets are **CC0**.

| Model | Source / License | Classification | Verified URL |
|---|---|---|---|
| Modern Upholstered Dining Chair | Sketchfab (SaretiX) · CC BY 4.0 | Available from a verified external source | https://sketchfab.com/3d-models/16974357da424390b48d9ad2eff6e07f |
| Rattan Dining Chair | Sketchfab (Taufiq K) · CC BY 4.0 | Available from a verified external source | https://sketchfab.com/3d-models/1f028b3d5f8b497d8c7e20149e6ef209 |
| Modern Wooden Outdoor Sofa Set | Sketchfab (Ulug'bek) · CC BY 4.0 | Available from a verified external source | https://sketchfab.com/3d-models/7d45d6cb47ec4d17b5ce5da6a0093e74 |
| Floating Parasol Sunshade Patio Umbrella | Sketchfab (k3v1nc0) · CC BY 4.0 | Available from a verified external source | https://sketchfab.com/3d-models/280a65bca20b425e96617b0dd78cce21 |
| Monstera Deliciosa Potted Plant | Sketchfab (Giora) · CC BY 4.0 | Available from a verified external source | https://sketchfab.com/3d-models/1ab9bf841df04c07b1819be596327629 |
| Coconut Palm | Sketchfab (evolveduk) · CC BY 4.0 | Available from a verified external source | https://sketchfab.com/3d-models/26e787f2ff2e4c0fb004c3b0210805a3 |
| Tropical Plants Pack M02P | Sketchfab (MozzarellaARC) · CC BY 4.0 | Available from a verified external source | https://sketchfab.com/3d-models/2f093afb792742438f0f7ba7eaab90f0 |
| Old Olive Tree | Sketchfab (massive-graphisme) · CC BY 4.0 | Available from a verified external source | https://sketchfab.com/3d-models/6328df8a0f214143a880a72b86db2ab4 |
| Rock Wall Scan (Waterfall) | Sketchfab (Nicholas Spidel) · CC BY 4.0 | Available from a verified external source | https://sketchfab.com/3d-models/71193dab6ad0486d8fdc6fdeced6c568 |
| Wine Glass | Sketchfab (Gamedirection) · CC BY 4.0 | Available from a verified external source | https://sketchfab.com/3d-models/480cfc5b09ce4a1bb6b262e3686077c7 |
| Plate | Sketchfab (plaggy) · CC BY 4.0 | Available from a verified external source | https://sketchfab.com/3d-models/7965e92e55174bfbb3ad92eed25d863b |
| Tea Light with Stand | Sketchfab (Jampre) · CC BY 4.0 | Available from a verified external source | https://sketchfab.com/3d-models/35ac3340f1e04a4c9a99b2a422ff0a91 |
| Woven Bamboo Sphere Pendant Light | Sketchfab (Alive Lighting) · CC BY 4.0 | Available from a verified external source | https://sketchfab.com/3d-models/fbe65646f78d449ca5d30314b396f535 |
| `fancy_picture_frame_01`, `rock_moss_set_01/02`, `fern_02`, `calathea_orbifolia_01` | Poly Haven · CC0 | Available from a verified external source | https://polyhaven.com/a/fancy_picture_frame_01 |
| Restaurant building shell, ribbed bar, arched niches, carved jali screens, banquettes, custom fluted pedestal tables, waterfall ribbons | Custom architecture | Requires 3D modelling | Procedural Three.js / Blender authoring |

---

## 4. PBR Textures, HDRIs & Media (Verified in `CREDITS.md`)

| Category | Assets | Classification | Verified Source |
|---|---|---|---|
| **PBR Textures (CC0)** | `marble_01`, `white_plaster_02`, `oak_veneer_01`, `wood_floor_deck`, `coast_sand_01`, `rough_linen`, `dry_river_pebbles`, `sandstone_blocks_08`, `plaster_grey_04`, `long_white_tiles`, `granite_tile`, `flamed_black_veneer`, `fabric_leather_02`, `clean_asphalt`, `herringbone_pavement` | Available from a verified external source | https://polyhaven.com (CC0) |
| **HDRIs & Sky Domes (CC0)** | `qwantani_noon_puresky`, `qwantani_sunset_puresky`, `qwantani_dusk_2_puresky`, `qwantani_night_puresky`, `kloofendal_48d_partly_cloudy_puresky`, `kloppenheim_06_puresky` | Available from a verified external source | https://polyhaven.com (CC0) |
| **Water Normals (MIT)** | `waternormals.jpg` | Available from a verified external source | https://github.com/mrdoob/three.js |
| **Entrance Gallery Photos** | 6 Wikimedia Commons coastal photos (WebP) | Available from a verified external source | Listed in `CREDITS.md` (CC BY-SA / CC0) |
| **TV Video Clips** | `cricket.mp4`, `music.mp4` | Available from a verified external source | Pexels License (URLs in `CREDITS.md`) |
