# Sneha Family Restaurant — Full-Stack Clean Architecture

Production-ready full-stack web application migrated from the Lovable app (`https://open-project-pathfinder.lovable.app/`) and organized with Clean Architecture principles on branch `refactor/clean-architecture`.

- Branch `main` (`ffebea7`) and `backups/original_prototype/` preserve the initial snapshot.
- Branch `migration/react-fastapi-postgres` (`82987ed`) preserves the first migrated build.
- Legacy root prototype files remain untouched at the repo root per preference.

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend (`frontend/`) | HTML5, CSS3 (OKLCH design tokens + `Figtree` font), JavaScript (ES6+ / JSX), React 19, React Router v7, Vite, `pdf-lib` |
| Backend (`backend/`) | Python 3.12 (Docker) / FastAPI, Pydantic v2, SQLAlchemy 2.0 ORM, PyJWT, bcrypt, Swagger/OpenAPI |
| Database | PostgreSQL 16, Alembic migrations, atomic sequential bill counters (`ONL-*`, `OFF-*`) |
| Media Assets | 182 self-hosted WebP/PNG assets under `frontend/public/images/` |
| Deployment | Docker Compose (`db`, `backend`, `frontend` w/ Nginx reverse proxy) |

## Clean Architecture Structure

```text
c:\8967\
├── frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── images/                  # 182 self-hosted WebP/PNG assets
│   ├── src/
│   │   ├── assets/media.js          # Centralized brand/fallback media constants
│   │   ├── components/
│   │   │   ├── admin/               # 8 modular admin dashboard components
│   │   │   ├── common/              # BillViewModal, FormParts, PageIntro, ProtectedRoute
│   │   │   └── layout/              # SiteHeader, SiteFooter, CartDrawer
│   │   ├── hooks/                   # useAuth.jsx, useCart.jsx
│   │   ├── layouts/                 # PublicLayout.jsx
│   │   ├── pages/                   # Home, Menu, Reservations, Catering, Location, Contact, Auth, ResetPassword, Admin
│   │   ├── services/                # api.js (JWT + refresh), restaurantApi.js
│   │   ├── styles/                  # tokens.css, global.css, print.css
│   │   ├── types/models.js          # JSDoc typedefs mirroring backend schemas
│   │   ├── utils/                   # siteConfig.js, pdfBill.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── jsconfig.json
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── .env.example
│
├── backend/
│   ├── alembic/
│   │   ├── versions/0001_initial_schema.py
│   │   ├── env.py
│   │   └── script.py.mako
│   ├── app/
│   │   ├── api/v1/
│   │   │   ├── admin/               # analytics, orders, bills, menu, enquiries, owners, router
│   │   │   ├── auth.py
│   │   │   ├── health.py
│   │   │   ├── menu.py
│   │   │   ├── public.py
│   │   │   └── router.py            # Central v1 APIRouter aggregator
│   │   ├── core/                    # config, security, deps (RBAC), errors
│   │   ├── database/                # base, session, seed_data.json (17 categories, 160 dishes)
│   │   ├── models/                  # user, menu, order, booking, audit (+ __init__ re-exports)
│   │   ├── repositories/            # user_repo, menu_repo, order_repo, booking_repo, audit_repo
│   │   ├── schemas/                 # auth, menu, order, booking, audit, validators
│   │   ├── services/                # auth_service, billing_service, menu_service, analytics_service, seed_service
│   │   ├── utils/                   # datetime_utils, slugs, files, email
│   │   └── main.py
│   ├── scripts/                     # seed_menu.py, import_supabase_dump.py
│   ├── tests/test_api.py            # pytest API + RBAC + CRUD integration suite
│   ├── Dockerfile
│   ├── alembic.ini
│   ├── requirements.txt
│   └── .env.example
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## Quick Start (Docker Compose)

1. Copy `.env.example` to `.env` and fill in secrets (`POSTGRES_PASSWORD`, `JWT_SECRET_KEY`, optional `INITIAL_OWNER_EMAIL` / `INITIAL_OWNER_PASSWORD`, optional `VITE_GOOGLE_MAPS_BROWSER_KEY`).
2. Start services:
   ```bash
   docker compose up --build -d
   ```
3. Open **http://localhost:8080** (frontend), **http://localhost:8000/docs** (Swagger UI), and **http://localhost:8000/api/v1/health**.

## Local Development

### Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
alembic upgrade head
python scripts/seed_menu.py
python -m uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
copy .env.example .env
pnpm install
pnpm run dev        # http://localhost:5173 (proxies /api and /uploads to :8000)
```

### Tests & Verification
```bash
cd backend && pytest -v
cd frontend && pnpm run build
```

## Safe Supabase / Lovable Cloud Data Import
Export existing tables as JSON/CSV into `backups/supabase_export/`, then run:
```bash
cd backend
python scripts/import_supabase_dump.py --input-dir ../backups/supabase_export --dry-run
python scripts/import_supabase_dump.py --input-dir ../backups/supabase_export
```
Uses `INSERT`-only semantics and syncs `ONL` / `OFF` bill counters safely above imported sequence values.
