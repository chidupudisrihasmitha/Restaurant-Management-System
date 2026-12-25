# Implementation Roadmap

**Current Position:** Phase 0B (GitHub Integration) — awaiting explicit approval before starting **Phase 1A**.

This is the single authoritative roadmap for the project. All earlier backend-first plans are retired.

---

## Approved Phase Sequence

| Phase | Scope | Status |
|---|---|---|
| **Phase 0** | Project foundation (single root Git repo, independent `frontend/` and `backend/`, stub modules, baseline docs) | Complete |
| **Phase 0A** | Deep reference audit and foundation verification (`references/` normalization, dependency installs, health/build checks, breakdown docs) | Complete |
| **Phase 0B** | GitHub integration (public-repo history cleanup, `.gitignore` hardening, roadmap alignment, clean push of `main`, `develop`, and `phase-0-foundation-complete`) | Current |
| **Phase 1A** | Landing page visual foundation, asset planning, splash loader, navigation, and hero composition | Planned (Next) |
| **Phase 1B** | Interactive rotating dining table hero (rotation, focus, drag, ingredient burst) | Planned |
| **Phase 1C** | Set Your Own Table experience (interactive dish placement, quantity badges, sticky ticket) | Planned |
| **Phase 1D** | Kitchen video, combo cards, and expanding dining strips | Planned |
| **Phase 1E** | Scroll-driven 3D menu book and inline booking card | Planned |
| **Phase 1F** | Cocktail reel, jelly ribbon, offers slider, and night mood marquee | Planned |
| **Phase 1G** | Fire & Steam split-video experience and footer | Planned |
| **Phase 1H** | Landing page comparison, responsiveness, and performance verification | Planned |
| **Phase 2** | Premium login and registration experience (`frontend/src/auth/` + auth UX) | Planned |
| **Phase 3** | Realistic 3D restaurant reconstruction (`frontend/src/booking3d/` with Three.js & licensed GLB/HDRI assets) | Planned |
| **Phase 4** | Interactive 3D table booking (seat picking, floor plan overlay, reservation sheet, confirmation ticket) | Planned |
| **Phase 5** | Python backend, SQLite persistence, and ADS algorithms (`data_structures/`, `algorithms/`, full REST API & tests) | Planned |
| **Phase 6** | Complete application integration (end-to-end landing pre-order, auth, 3D booking, and FastAPI/SQLite API) | Planned |
| **Phase 7** | Indian restaurant transformation (branding, menu, visual identity, and localized assets) | Planned |
| **Phase 8** | Additional restaurant management features | Planned |

---

## Delivery Workflow Rules

- Implement each phase on the `develop` branch.
- Verify functionality, builds, tests, and visual quality before creating milestone tags.
- Merge into `main` only after explicit user approval.
- Keep `references/` excluded from all public repository commits and documentation redistributions.
