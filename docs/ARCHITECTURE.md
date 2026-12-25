# Architecture Overview — DineVerse

**Project:** `DineVerse` — Immersive 3D Dining and Smart Restaurant Management System *(temporary configurable identity)*  
**Course:** Advanced Data Structures (ADS)

## 1. High-Level Design

`DineVerse` is structured as a decoupled full-stack application inside a single root Git repository:

- **Configurable Branding**: Restaurant-specific branding (name, logo, tagline, palette accents) must live in centralized configuration/data files so the temporary `DineVerse` identity can be swapped cleanly in Phase 7 without refactoring layouts.
- **Direct Indian Cuisine Content / Strict Reference Fidelity**: Indian dishes, spices, and cooking videos are authored directly from Phase 1A onward while strictly preserving the reference UI composition, palette, typography, motion choreography, and 3D restaurant architecture (no redesign into traditional Indian architecture).

- **`frontend/`**: Independent vanilla JavaScript + Vite client (default port `5173`).
- **`backend/`**: Independent Python FastAPI REST API (default port `8000`) with dedicated `data_structures/` and `algorithms/` packages for ADS academic requirements and SQLite configured as the initial database (schema planned for Phase 5).
- **`docs/`**: Architecture notes, phase roadmap, audit reports, and reference analysis summaries.
- **Local-only `references/`**: Excluded from Git tracking and never pushed to the public GitHub repository.

No nested Git repositories exist inside `frontend/` or `backend/`.

## 2. Frontend Architecture (`frontend/`)

- **Build Tool**: Vite (`^6.2.0`, resolved `6.4.6`), default dev server port `5173` (`strictPort: true`) with `/api` proxy to `http://localhost:8000`.
- **Installed Libraries**: `three` (`^0.174.0`), `gsap` (`^3.12.7`, including ScrollTrigger), `lenis` (`^1.1.20`).
- **Module Boundaries**:
  - `src/landing/` — Editorial landing page, splash loader, hero rotating table, set-your-own-table, kitchen & combos, dining strips, menu book, inline booking card, cocktail reel, offers slider, night mood marquee, Fire & Steam wipe, footer *(Phases 1A–1H)*.
  - `src/auth/` — Premium login and registration experience *(Phase 2)*.
  - `src/booking3d/` — Realistic 3D restaurant reconstruction and interactive table booking *(Phases 3–4)*.
  - `src/shared/` — Shared configuration (`config.js`) and HTTP client (`apiClient.js`).
- **Assets**: `public/assets/` for original or properly licensed static models, textures, images, and media.

## 3. Backend Architecture (`backend/`)

- **Framework**: FastAPI (`0.168.4`) with Uvicorn (`0.58.0`) on `127.0.0.1:8000`.
- **Environment**: Isolated Python `3.13.7` virtual environment at `backend/.venv/` (gitignored); dependencies pinned in `backend/requirements.txt`.
- **Database**: SQLite (local `.db` files gitignored; schema & persistence implemented in Phase 5).
- **Layering**:
  - `app/core/` — Settings and future DB/security configuration.
  - `app/api/` — HTTP route modules *(Phase 5+)*.
  - `app/schemas/` — Pydantic request/response schemas *(Phase 5+)*.
  - `app/models/` — Domain and SQLite models *(Phase 5+)*.
  - `app/services/` — Business logic orchestrating models, data structures, and algorithms *(Phase 5+)*.
  - `app/data_structures/` — Dedicated ADS custom data structures *(Phase 5)*.
  - `app/algorithms/` — Dedicated ADS custom algorithms *(Phase 5)*.
  - `tests/` — Automated pytest suite (`test_health.py` passing).

## 4. Development Roadmap

The approved phase sequence is maintained solely in [IMPLEMENTATION_ROADMAP.md](IMPLEMENTATION_ROADMAP.md) (Phase 0 → 0A → 0B → 1A–1H → 2 → 3 → 4 → 5 → 6 → 7 → 8).
