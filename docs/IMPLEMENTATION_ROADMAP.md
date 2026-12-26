# Implementation Roadmap

**Project:** `DineVerse` — Immersive 3D Dining and Smart Restaurant Management System *(temporary configurable identity)*  
**Course:** Advanced Data Structures (ADS)  
**Current Position:** **Phases 2.2 & 2.3 Approved & Finalized on `develop` — Ready to Begin Phase 3 (3D Restaurant Reconstruction).**

This is the single authoritative roadmap for the project. All earlier backend-first plans are retired.

---

## Revised Strategy & Strict Reference Fidelity

- **Direct Indian Cuisine Content (No Duplicate Work):** Generate Indian food flat-lays, Indian spice/ingredient sprites, and Indian cooking videos directly from Phase 1A onward instead of creating Chinese assets and replacing them later.
- **Content Change Only — Not a UI Redesign:** Preserve exact reference composition, section order, palette, typography, spacing, animations, timing/easing, responsive behaviour, and interactive flows across both the landing page and the 3D booking experience.
- **3D Venue Preservation:** Keep the reference 3D architecture, seating zones, furniture arrangement, materials, lighting, walkable camera controls, Day/Sunset/Night modes, seat picking, and reservation flow unchanged. Do not redesign it into a traditional Indian architectural style.
- **Configurable Branding:** Use `DineVerse` strictly as the temporary project identity until final restaurant name and logo branding are approved in Phase 7.
- **Prohibited Changes:** No generic redesign, no ordinary card-based replacements for cinematic sections, no unnecessary glassmorphism, no extra decorative containers, no simplified animation substitutes, no removed reference interactions, no unauthorized palette changes, and no permanent branding before approval.

---

## Approved Phase Sequence

| Phase | Scope | Status |
|---|---|---|
| **Phase 0** | Project foundation (single root Git repo, independent `frontend/` and `backend/`, stub modules, baseline docs) | Complete |
| **Phase 0A** | Deep reference audit and foundation verification (`references/` normalization, dependency installs, health/build checks, breakdown docs) | Complete |
| **Phase 0B** | GitHub integration (public-repo history cleanup, `.gitignore` hardening, roadmap alignment, clean push of `main`, `develop`, and `phase-0-foundation-complete`) | Approved & Complete |
| **Phase 1A** | Landing page visual foundation, asset planning, splash loader, navigation, and hero composition *(Indian food content, strict reference UI — refined in Phase 1A.1)* | Approved |
| **Phase 1B** | Interactive rotating dining table hero (8 signature Indian dishes, rotation, focus, drag, Indian spice/ingredient burst — polished in Phase 1B.1) | Approved |
| **Phase 1C** | Set Your Own Table experience (20 real Indian dishes, interactive curved plate placement, quantity badges, notched paper receipt) | Approved |
| **Phase 1D** | Mini category icon strip, Kitchen video (Indian cooking), 4 combo cards, and 9 expanding dining strips | Approved |
| **Phase 1E** | Scroll-driven 3D menu book (embossed leather cover, 6 curved-lit leaves, 7 chips) and inline booking preview card | Approved |
| **Phase 1F** | Elastic jelly ribbon, 3D beverage theatre (8 mocktails), offers slider (4 verified bundles), and night mood marquee | Approved |
| **Phase 1G** | Fire & Steam split-video experience (Indian cooking) and animated DineVerse footer | Approved |
| **Phase 1H** | Landing page comparison, responsiveness, and performance optimization (`0` long frames app-wide, `98.2 FPS` reel) | Complete — Ready for Final Acceptance |
| **Phase 2** | Authentication module & SPA routing (`frontend/src/auth/`, validation, honest backend-pending contract) | Replaced visually in Phase 2.1 |
| **Phase 2.1** | Burgundy Noir diagonal authentication redesign | Refined in Phase 2.2 |
| **Phase 2.2** | Strict reference-fidelity `1.20×` diagonal CSS matrix geometry correction | Approved & Complete |
| **Phase 2.3** | Real FastAPI + SQLAlchemy + SQLite + Alembic + Argon2id + PyJWT + HttpOnly cookie auth integration *(SMTP reset email delivery pending future config)* | Approved & Complete |
| **Phase 3** | Realistic 3D restaurant reconstruction (`frontend/src/booking3d/` with Three.js & licensed GLB/HDRI assets — preserving reference architecture) | Planned (Next) |
| **Phase 4** | Interactive 3D table booking (seat picking, floor plan overlay, reservation sheet, confirmation ticket) | Planned |
| **Phase 5** | Python backend, SQLite persistence, and ADS algorithms (`data_structures/`, `algorithms/`, full REST API & tests) | Planned |
| **Phase 6** | Complete application integration (end-to-end landing pre-order, auth, 3D booking, and FastAPI/SQLite API) | Planned |
| **Phase 7** | Final restaurant branding and content refinement (approved name, logo, final copy, and content polish) | Planned |
| **Phase 8** | Additional restaurant management features | Planned |

---

## Delivery Workflow Rules

- Implement each phase on the `develop` branch.
- Verify functionality, builds, tests, and visual quality before creating milestone tags.
- Merge into `main` only after explicit user approval.
- Keep `references/` excluded from all public repository commits and documentation redistributions.
