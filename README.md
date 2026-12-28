# hotel_365 — Sneha Family Restaurant

Full-stack restaurant platform for **Sneha Family Restaurant** (Singarayakonda, Andhra Pradesh) — featuring online ordering with WhatsApp checkout, 160-dish searchable menu across 17 categories, table reservations, catering enquiries, counter billing with PDF/thermal printing, sales analytics, and JWT role-based owner admin.

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | HTML5, CSS3 (OKLCH design tokens + `Figtree` font), JavaScript ES6+, React 19, React Router v7, Vite 6, `pdf-lib` |
| Backend | Python 3.12 (Docker), FastAPI, Pydantic v2, SQLAlchemy 2.0 ORM, PyJWT, bcrypt, Swagger/OpenAPI |
| Database | PostgreSQL 16, Alembic migrations, atomic sequential bill counters (`ONL-*`, `OFF-*`) |
| Deployment | Docker, Docker Compose, Nginx reverse proxy |

## Repository Structure

```text
hotel_365/
├── frontend/                  # Active React 19 + Vite application (182 self-hosted images)
│   ├── public/
│   │   ├── favicon.svg
│   │   └── images/            # 4 brand + 17 categories + 160 dish WebP/PNG photos
│   ├── src/
│   │   ├── assets/            # Centralized media path constants
│   │   ├── components/
│   │   │   ├── admin/         # 8 modular admin dashboard components
│   │   │   ├── common/        # BillViewModal, FormParts, PageIntro, ProtectedRoute
│   │   │   └── layout/        # SiteHeader, SiteFooter, CartDrawer
│   │   ├── hooks/             # useAuth.jsx, useCart.jsx
│   │   ├── layouts/           # PublicLayout.jsx
│   │   ├── pages/             # Home, Menu, Reservations, Catering, Location, Contact, Auth, ResetPassword, Admin
│   │   ├── services/          # api.js (JWT + refresh), restaurantApi.js
│   │   ├── styles/            # tokens.css, global.css, print.css
│   │   ├── types/             # JSDoc typedefs matching backend schemas
│   │   ├── utils/             # siteConfig.js, pdfBill.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .dockerignore
│   ├── .env.example
│   ├── Dockerfile
│   ├── jsconfig.json
│   ├── nginx.conf
│   └── package.json
│
├── backend/                   # Modular FastAPI + SQLAlchemy + Alembic backend
│   ├── alembic/               # 0001_initial_schema.py
│   ├── app/
│   │   ├── api/v1/            # Thin HTTP routers (auth, health, menu, public, admin/*)
│   │   ├── core/              # config, security, deps (RBAC), errors
│   │   ├── database/          # base, session, seed_data.json (17 categories, 160 dishes)
│   │   ├── models/            # 12 domain SQLAlchemy ORM models
│   │   ├── repositories/      # Pure SQLAlchemy data access layer
│   │   ├── schemas/           # Pydantic v2 request/response schemas & validators
│   │   ├── services/          # Business logic (auth, billing, booking, menu, analytics, seed)
│   │   ├── utils/             # datetime_utils, slugs, files, email
│   │   └── main.py
│   ├── scripts/               # seed_menu.py, import_supabase_dump.py
│   ├── tests/                 # pytest integration suite (test_api.py)
│   ├── .dockerignore
│   ├── .env.example
│   ├── alembic.ini
│   ├── Dockerfile
│   └── requirements.txt
│
├── archive/
│   └── legacy-prototype/      # Safely archived Turn-1 TanStack prototype (unused by app)
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## Production Deployment (Docker Compose)

1. Copy `.env.example` to `.env` and configure strong secrets:
   - `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`
   - `JWT_SECRET_KEY` (`python -c "import secrets; print(secrets.token_urlsafe(48))"`)
   - `INITIAL_OWNER_EMAIL` & `INITIAL_OWNER_PASSWORD` (first `/admin` owner account)
   - Optional: `VITE_GOOGLE_MAPS_BROWSER_KEY` (HTTP-referrer restricted for `/location`)
2. Start all services (PostgreSQL 16 + FastAPI + Nginx React frontend):
   ```bash
   docker compose up --build -d
   ```
3. Verify running services:
   - **Frontend**: http://localhost:8080
   - **Swagger API Docs**: http://localhost:8000/docs
   - **ReDoc**: http://localhost:8000/redoc
   - **Health Check**: http://localhost:8000/api/v1/health

Backend runs `alembic upgrade head` and idempotent `python scripts/seed_menu.py` automatically on startup; Nginx proxies `/api/` and `/uploads/` directly to FastAPI.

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
pnpm run dev        # http://localhost:5173 (proxies /api & /uploads to :8000)
```

### Tests & Build
```bash
cd backend && pytest -v
cd frontend && pnpm run build
```

## Safe Supabase / Lovable Cloud Record Import

Export existing records into `backups/supabase_export/` (git-ignored), then run:
```bash
cd backend
python scripts/import_supabase_dump.py --input-dir ../backups/supabase_export --dry-run
python scripts/import_supabase_dump.py --input-dir ../backups/supabase_export
```

## Branch History
- `main` — stable full-stack release
- `architecture/cleanup` — archived legacy root files, Nginx `/uploads/` fix, thin API layer, `.dockerignore`, Docker health dependency
- `refactor/clean-architecture` — modular repositories/services/utils & split admin tabs
- `migration/react-fastapi-postgres` — initial React JSX + FastAPI + PostgreSQL migration
- Tag `baseline-prototype` — original Turn-1 snapshot
