# DineVerse — Immersive 3D Dining and Smart Restaurant Management System

**Temporary Project Identity:** `DineVerse` *(actual restaurant brand name and logo are not finalized; branding remains configurable and replaceable)*  
**Course:** Advanced Data Structures (ADS)

A full-stack Restaurant Management System combining an editorial landing page, user authentication, an interactive 3D table booking experience, and a Python FastAPI backend showcasing custom **Advanced Data Structures (ADS)** and algorithms.

> **Current Status:** **Landing Page (Phases 1A–1H) & Full-Stack Authentication (Phases 2–2.3) Complete on `develop`.**  
> All cinematic landing sections remain completely untouched alongside the code-split Burgundy Noir diagonal `/auth` UI connected to a real Python FastAPI + SQLAlchemy 2.x + SQLite (WAL) + Alembic + Argon2id + PyJWT backend with HttpOnly cookies, rotating refresh sessions, token-family reuse detection, CSRF protection, and login rate limiting. Verified **`9/9` backend pytest tests**, **`0` auth requests on `/`**, **`0` tokens in Web Storage**, live register/login/refresh/logout flow, and clean `vite build`. *Limitation:* automated SMTP email delivery for `POST /api/auth/forgot-password` is not yet configured in local development (reset tokens are recorded hashed in SQLite without falsely claiming email dispatch). Interactive 3D venue reconstruction and ADS modules remain planned for Phases 3–5.

---

## Project Overview

The project is organized into independent `frontend/` and `backend/` applications within a single root Git repository:

- **`frontend/`**: Vanilla JavaScript + Vite client (`http://localhost:5173`) with separate module boundaries for the landing experience (`src/landing/`), authentication (`src/auth/`), 3D restaurant booking (`src/booking3d/`), and shared utilities (`src/shared/`).
- **`backend/`**: Python FastAPI REST API (`http://127.0.0.1:8000`) with an isolated virtual environment (`backend/.venv/`), SQLite persistence (planned for Phase 5), and dedicated `app/data_structures/` and `app/algorithms/` packages for academic ADS requirements.
- **`docs/`**: Architecture specifications, implementation roadmap, foundation audit, and reference analysis summaries.

Local third-party reference materials are intentionally excluded from this public repository via `.gitignore`.

### Cuisine Strategy & Strict Reference Fidelity

To avoid duplicate asset work, **Indian food assets, Indian spice/ingredient sprites, and Indian cooking videos** will be generated directly from the beginning (Phase 1A onward). This is strictly a **content change, not a UI redesign**:

- Preserve the reference website's exact UI composition, section order, colour palette, typography, spacing, splash loader, navigation, rotating table, Set Your Own Table, kitchen video & combos, expanding dining strips, scroll-driven 3D menu book, inline booking card, horizontal beverage reel & SVG jelly ribbon, offers slider, night mood marquee, Fire & Steam split-video interaction, footer, responsive behaviour, and animation choreography.
- Preserve the 3D booking reference's architectural layout, seating zones, furniture arrangement, materials, lighting, camera controls, walkable environment, Day/Sunset/Night modes, seat selection, and reservation flow (do **not** redesign the 3D venue into a traditional Indian architectural style).
- **Proposed 8 Signature Indian Dishes (Hero Rotating Table):**
  1. Hyderabadi Dum Biryani (`dish-biryani`)
  2. Tandoori Chicken (`dish-tandoori`)
  3. Butter Chicken (`dish-butterchicken`)
  4. Paneer Tikka (`dish-paneer`)
  5. Mutton Rogan Josh (`dish-mutton`)
  6. Chicken 65 (`dish-chicken65`)
  7. Dal Makhani (`dish-dal`)
  8. Gulab Jamun (`dish-gulabjamun`)

---

## Advanced Data Structures (ADS) Academic Objective

Planned for **Phase 5** inside `backend/app/data_structures/` and `backend/app/algorithms/`:

- **Hash Table / Index Map** — Fast `O(1)` average lookup for booking references, table IDs, and guest records.
- **Interval Tree / Timeline Structure** — Conflict-free reservation time-slot checking and interval merging.
- **Min-Heap / Priority Queue** — Waitlist prioritization and seating order management.
- **Spatial Graph (Adjacency List)** — Representation of restaurant zones, tables, and entrance-to-seat shortest-path routing.
- **Sorting, Searching & Best-Fit Allocation** — Menu filtering/sorting and optimal table-size matching.

*(None of the above data structures or algorithms are implemented yet; only package placeholders exist.)*

---

## Technology Stack

| Layer | Technology | Status |
|---|---|---|
| **Frontend Build** | Vanilla JavaScript + Vite `6.4.6` | Installed & verified |
| **Motion & 3D** | `three` `^0.174.0`, `gsap` `^3.12.7` (+ ScrollTrigger), `lenis` `^1.1.20` | Installed (not yet implemented) |
| **Backend API** | Python `3.13.7` + FastAPI `0.168.4` + Uvicorn `0.58.0` | Installed; `/api/health` verified |
| **Validation & Config** | Pydantic `2.14.4`, `pydantic-settings` `2.16.4`, `python-dotenv` | Installed |
| **Testing** | `pytest` `8.4.2`, `httpx` `0.29.0` | Health test passing |
| **Database** | SQLite | Confirmed (schema planned for Phase 5) |

---

## Architecture

```text
Restaurant-Management-System/
├── frontend/                  # Vanilla JS + Vite (port 5173)
│   ├── public/assets/         # Original / licensed static assets
│   ├── src/
│   │   ├── landing/           # Landing page module (stub)
│   │   ├── auth/              # Authentication module (stub)
│   │   ├── booking3d/         # 3D restaurant & booking module (stub)
│   │   ├── shared/            # Config & API client
│   │   └── main.js            # Foundation entry point
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── backend/                   # Python FastAPI (port 8000)
│   ├── app/
│   │   ├── api/               # REST routers (placeholder)
│   │   ├── core/              # Settings & future DB/auth helpers
│   │   ├── models/            # Domain / SQLite models (placeholder)
│   │   ├── schemas/           # Pydantic schemas (placeholder)
│   │   ├── services/          # Business logic (placeholder)
│   │   ├── data_structures/   # ADS academic package (placeholder)
│   │   ├── algorithms/        # ADS academic package (placeholder)
│   │   └── main.py            # Minimal FastAPI app (/api/health)
│   ├── tests/                 # Automated backend tests
│   ├── .env.example
│   └── requirements.txt
├── docs/                      # Technical specs, roadmap & audit reports
├── .gitignore
└── README.md
```

For full details, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/TECHNICAL_ARCHITECTURE.md](docs/TECHNICAL_ARCHITECTURE.md).

---

## Local Installation & Verification

### Prerequisites
- Node.js `20+` and npm
- Python `3.13+`
- Git

### Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm install
npm run dev
```

Production build:
```powershell
npm run build
```

### Backend (`http://127.0.0.1:8000`)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Run tests:
```powershell
pytest -v
```

Health check endpoint: `GET http://127.0.0.1:8000/api/health` (also proxied through Vite at `http://localhost:5173/api/health`).

---

## Development Roadmap

- **Phase 0** — Project foundation *(Complete)*
- **Phase 0A** — Deep reference audit and foundation verification *(Complete)*
- **Phase 0B** — GitHub integration *(Approved & Complete)*
- **Phase 1A** — Landing page visual foundation, asset planning, splash loader, navigation, and hero composition *(Approved)*
- **Phase 1B** — Interactive rotating dining table hero *(Complete — awaiting approval)*
- **Phase 1C** — Set Your Own Table experience *(Planned next)*
- **Phase 1D** — Kitchen video, combo cards, and expanding dining strips
- **Phase 1E** — Scroll-driven 3D menu book and inline booking card
- **Phase 1F** — Cocktail reel, jelly ribbon, offers slider, and night mood marquee
- **Phase 1G** — Fire & Steam split-video experience and footer
- **Phase 1H** — Landing page comparison, responsiveness, and performance verification
- **Phase 2** — Premium login and registration experience
- **Phase 3** — Realistic 3D restaurant reconstruction
- **Phase 4** — Interactive 3D table booking
- **Phase 5** — Python backend, SQLite, and ADS algorithms
- **Phase 6** — Complete application integration
- **Phase 7** — Final restaurant branding and content refinement
- **Phase 8** — Additional restaurant management features

See [docs/IMPLEMENTATION_ROADMAP.md](docs/IMPLEMENTATION_ROADMAP.md) for details.

---

## Branching Workflow

- `main` — Stable tagged milestone checkpoints (e.g., `phase-0-foundation-complete`).
- `develop` — Active branch for ongoing phase implementation; merged into `main` only after verification and approval.

---

## Third-Party Acknowledgements

Planned 3D models, PBR textures, and HDRI sky environments referenced during planning come from open/attributed creators on [Poly Haven](https://polyhaven.com) (CC0), [Sketchfab](https://sketchfab.com) (CC BY 4.0, attributed upon inclusion), [Three.js](https://threejs.org) (MIT), [Wikimedia Commons](https://commons.wikimedia.org) (CC0 / CC BY-SA), and [Pexels](https://www.pexels.com) (Pexels License). No third-party reference videos, screenshots, or unlicensed assets are redistributed in this public repository.
