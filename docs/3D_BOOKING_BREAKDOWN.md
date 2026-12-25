# 3D Table Booking Breakdown

> **DineVerse Strict Architectural Fidelity Contract (Phase 0B Update):**  
> Preserve the reference 3D architecture, seating zones, furniture arrangement, materials, lighting, walkable camera controls, Day/Sunset/Night modes, seat selection, and reservation flow verbatim. Do **not** redesign the 3D restaurant into a traditional Indian architectural environment due to the Indian cuisine content direction.

**Sources Verified:**
- `references/table_booking.mp4` (`00:00` – `01:06`, laptop walkthrough recording)
- `references/3d-table-booking-main/3d-table-booking-main/` (`README.md`, `docs/how-we-made-it.md`, `docs/recreation-prompts.md`, `docs/CREDITS.md`, `screenshots/sunset-01.png`–`sunset-11.png`)

---

## 1. Chronological Video Sequence (`table_booking.mp4`)

| Video Timestamp | Scene / Interaction Observed |
|---|---|
| `00:00–00:02` | Loading screen with dark backdrop, brand mark, progress line; poster-first entrance facade view (`00:02`) showing stone facade, carved wood signage panel, canopy, sliding glass doors, warm interior glow, flanking palm/tropical plants, and scroll-to-enter cue. |
| `00:02–00:06` | Camera moves through entrance into the double-height dining hall looking toward the sea through carved jali screens and full-height glass. Top bar displays mood switcher (`Day / Sunset / Night`), booking pill (`Date · Time · Guests`), `Floor plan`, `Photo views`, camera/snapshot icon, and audio toggle. |
| `00:06–00:12` | Free walking around dining room; selecting `Table 11` / nearby dining table displays bottom floating seat bar (zone, table/seat label, pills, minimum spend in `₹`, `Stand up`, `Reserve this seat →`, `<` / `>` arrows). |
| `00:12–00:18` | View out toward ocean terrace, then turning back toward the bar counter with arched back-lit bottle niches and hanging brass glass racks. |
| `00:18–00:26` | Clicking a Dining Room table (`00:22`), opening the two-column reservation ticket sheet (`00:24`, `"Confirm your table"`, Table `12 · Seat 02 · 04`, `₹3,900`), closing back to scene. |
| `00:26–00:38` | Walking across the hall to the Banquette Lounge wall (curved walnut slatted paneling, rust velvet banquette, framed art with gallery lights), clicking a lounge table (`00:36`), opening reservation sheet (`00:38`, `Banquette Lounge`, Table `01 · Seat 02 · 04`, `₹3,250`). |
| `00:40–00:50` | Walking past the window tables out onto the **Ocean Terrace** beside the illuminated turquoise plunge pool (`00:42–00:44`), then to **Sunset Deck** (`00:46–00:50`, string lights, umbrellas, beach loungers, ocean sunset, hotel towers along strip). |
| `00:52–00:56` | Walking to **Beach Cabana** (`00:52`), opening reservation sheet (`00:54`, Table `39 · Seat 01 · 05`, `₹19,500`). |
| `00:56–01:02` | Turning back toward the restaurant exterior from the beach and returning inside near window tables (`00:58–01:00`), ending on dark brand outro (`01:02–01:04`). |

---

## 2. Architectural Layout & 7 Seating Zones (from `sunset-10.png`)

Moving from street entrance toward the sea:

1. **Entrance & Street Context:** Commercial beach strip with road, crossing, promenade, palms, street lamps, cafés with awnings, and 12–18 background hotel towers. Restaurant facade uses stone cladding, tall carved timber signage panel, slim canopy with strip light, and sliding glass doors.
2. **Banquette Lounge** (`from ₹3,250`, 4 tables shown in `sunset-10.png`): Curved fluted walnut wall, rust velvet banquette with cushions, cane-back olive velvet armchairs, framed gallery photos with brass picture lights.
3. **Bar Counter** (`from ₹1,950`, shown as *Fully booked* in `sunset-10.png`): Ribbed walnut counter, brass foot rail, brass bar stools with leather seats, 4 back-lit arched bottle niches, hanging brass wine-glass racks.
4. **Dining Room** (`from ₹3,900`, 9 tables shown): ~36 m wide × 4.2 m high interior, flagstone floor, lime-plaster walls, dark walnut ceiling beams with reed-slat infill, woven bamboo sphere pendant lights, olive trees in terracotta pots, mounted TV screens.
5. **Window Tables** (`from ₹5,850`, 8 tables shown): Along full-height walnut-framed sea-facing glazing separated by freestanding carved walnut jali (lattice) screens.
6. **Ocean Terrace** (`from ₹6,500`, 8 tables shown): Open-air stone terrace down the steps beside the plunge pool and small waterfall feature.
7. **Sunset Deck** (`from ₹9,750`, 8 tables shown): Beachfront dining tables under patio umbrellas and warm festoon string lights overlooking the sand and ocean horizon.
8. **Beach Cabana** (`from ₹19,500`, 2 cabanas shown): Private white-draped beachside cabanas with sofa lounge seating.

---

## 3. Navigation, Picking & Booking UI

- **Walking Camera:** First-person free walk (`WASD` / arrow keys, `Shift` to run, drag to look, click floor to walk) with wall & furniture collision. No forced tours or pop-ups on arrival.
- **Hover Tooltip (`sunset-09.png`):** Shows zone, table name, seat count, minimum spend, and live status (`Available` / `Booked` / `Too small`).
- **Selected Seat Bar (`sunset-05`, `06`, `07`, `11`):** Floating translucent bottom pill displaying zone, serif table/seat title, chips (seats, date, time, description), minimum spend, `Stand up`, `Reserve this seat →` (or disabled `Unavailable`), and `<` / `>` cycling buttons.
- **Floor Plan View (`sunset-10.png`):** Top-down angled architectural cutaway with floating zone pills, left sidebar listing all 7 zones with live free counts and pricing, color legend (Available gold, Booked coral, Too small grey, Active cyan/teal ring), and `← Back to walking`.
- **Reservation Sheet (`sunset-08.png`):** Two-column notched ticket card sized for `1600×900` with no scrolling. Left stub: logo, zone, table/seat/seats, minimum spend. Right form: Date, Time, Guests, Full name, Phone, Occasion chips (`None`, `Birthday`, `Anniversary`, `Date night`, `Business`, `Proposal`), Special requests, `Back`, `Confirm reservation`.
- **Confirmation:** Ticket with drawn check mark, reference code, and `.ics` calendar download.

---

## 4. Rendering, Materials, Lighting & Asset Pipeline

- **Three Moods (`Day` / `Sunset` / `Night`):** Each configures an HDR sky environment map (loaded lazily), sun/moon direction & intensity, fill light, shadow strength, sky-dome cloud photo, and colour grade.
- **Shadows:** Camera-following directional sun shadow map snapped to texels to prevent shimmering.
- **Key Materials:** Flagstone floor, lime plaster, carved/ribbed walnut, brass, cane/rattan, **velvet without roughness map** (explicit warning in `how-we-made-it.md`), glass/marble tabletops, animated sea + plunge pool water shaders with shore foam and dim indoor reflections.
- **Post-Processing:** Bloom (`threshold ~1.6`), screen-space sun shafts, `17×17×17` per-mood LUT colour grade, split-tone film curve/vignette/grain, sharpen pass (debug flags `?grade=0`, `?film=0`, `?sharp=0`).
- **Performance Targets (from reference docs):** ~5M triangles after simplification (down from ~9M), instanced repeated objects (chairs, glasses, bottles, leaves), `meshopt` + `WebP` compression via `@gltf-transform/cli`, off-main-thread `ImageBitmapLoader`, shader pre-compilation, poster-first load (`< 4 s` first frame at 50 Mbps).
