# Technical Architecture — DineVerse

**Project:** `DineVerse` — Immersive 3D Dining and Smart Restaurant Management System *(temporary configurable identity)*  
**Course:** Advanced Data Structures (ADS)

> **Branding & Fidelity Contract:** Keep restaurant brand name, logo paths, opening hours, and dish/menu content data-driven and replaceable (temporary name: `DineVerse`, finalized in Phase 7). Direct Indian cuisine content replaces source dish/video media only — frontend layout, colour palette, typography, motion choreography, and 3D venue architecture strictly match the reference specifications.

## 1. System Topology

```text
Browser (http://localhost:5173)
   │
   ├── frontend/ (Vanilla JS + Vite 6.4.6)
   │      ├── src/landing/   (GSAP + ScrollTrigger + Lenis + CSS 3D — Phases 1A–1H)
   │      ├── src/auth/      (Login & registration UX — Phase 2)
   │      ├── src/booking3d/ (Three.js restaurant & seat booking — Phases 3–4)
   │      └── src/shared/    (config.js, apiClient.js)
   │             │
   │             │  HTTP / JSON  (Vite dev proxy: /api -> http://localhost:8000)
   ▼             ▼
backend/ (Python 3.13.7 + FastAPI + Uvicorn on 127.0.0.1:8000)
   ├── app/core/            (Settings; future SQLite DB & security — Phase 5)
   ├── app/api/             (Versioned REST routers under /api/* — Phase 5)
   ├── app/schemas/         (Pydantic v2 DTOs — Phase 5)
   ├── app/models/          (SQLite relational models — Phase 5)
   ├── app/services/        (Domain orchestration — Phase 5)
   ├── app/data_structures/ (ADS: Hash index, Interval tree, Min-heap, Spatial graph — Phase 5)
   ├── app/algorithms/      (ADS: Conflict detection, Best-fit allocation, Pathfinding, Sort/Search — Phase 5)
   └── data/restaurant.db   (SQLite database file — gitignored, planned Phase 5)
```

---

## 2. Independent Runtime & Dependency Boundaries

| Layer | Runtime | Manifest | Local Env Dir (Gitignored) | Default Port |
|---|---|---|---|---|
| **Frontend** | Node.js `v20.20.2` / npm `11.13.0` | `frontend/package.json` + `package-lock.json` | `frontend/node_modules/` | `5173` (`strictPort`) |
| **Backend** | Python `3.13.7` | `backend/requirements.txt` | `backend/.venv/` | `8000` |
| **Database** | SQLite | Python stdlib `sqlite3` / planned ORM | `backend/data/*.db` | Embedded file |

---

## 3. Verified Dependency Versions

### Frontend (`frontend/package.json`)
- `three`: `^0.174.0`
- `gsap`: `^3.12.7`
- `lenis`: `^1.1.20`
- `vite`: `^6.2.0` (resolved `6.4.6`)

### Backend (`backend/.venv`, Python `3.13.7`)
- `fastapi`: `0.168.4`
- `uvicorn[standard]`: `0.58.0`
- `pydantic`: `2.14.4` (`pydantic-core 2.50.5`)
- `pydantic-settings`: `2.16.4`
- `python-dotenv`: `1.2.4`
- `httpx`: `0.29.0`
- `pytest`: `8.4.2`
- `starlette`: `1.11.2`

*(Note: `pytest` emits a `StarletteDeprecationWarning` noting `starlette.testclient` prefers `httpx2` over `httpx` in Starlette `1.11.2`; all tests pass.)*

---

## 4. API Surface

### Currently Implemented (Foundation)
- `GET /api/health` — Returns `{ "status": "ok", "service": "Restaurant Management System API", "phase": "0" }`.

### Planned (Phase 5 & Phase 6)
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` — Authentication endpoints integrated with `frontend/src/auth/`.
- `GET /api/menu`, `GET /api/menu/{dish_id}` — Menu categories, dishes, combos, cocktails, and offers.
- `GET /api/zones`, `GET /api/tables?date=&time=&guests=` — Zone metadata and live availability checks via ADS interval structure.
- `POST /api/reservations`, `GET /api/reservations/{ref_code}`, `DELETE /api/reservations/{ref_code}` — Reservation lifecycle with conflict prevention and optional pre-order payload.
- `POST /api/waitlist` — Priority-queue waitlist entry.

---

## 5. Git Branching & Public Repo Strategy

- Single root `.git` repository (no nested repos inside `frontend/` or `backend/`).
- `main` — Tagged milestone checkpoints (e.g., `phase-0-foundation-complete`).
- `develop` — Active branch for all phase implementation; merged into `main` only after explicit approval.
- `/references/` and `/refernces/` are excluded via `.gitignore` and kept strictly local.
- See [IMPLEMENTATION_ROADMAP.md](IMPLEMENTATION_ROADMAP.md) for the authoritative phase sequence.
