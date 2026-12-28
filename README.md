# Sneha Family Restaurant — Full-Stack Migration (React.js + FastAPI + PostgreSQL)

Migrated from the Lovable AI application (`https://open-project-pathfinder.lovable.app/`) onto branch `migration/react-fastapi-postgres`. The original baseline remains untouched on branch `main` and backed up in `backups/original_prototype/` (git-ignored).

## Target Stack

| Layer | Technology |
| --- | --- |
| Frontend | HTML5, CSS3 (OKLCH design tokens + `Figtree` font), JavaScript (ES6+), React 19 (JSX), React Router v7, Vite, `pdf-lib` |
| Backend | Python 3.12 (Docker) / FastAPI, Pydantic v2, SQLAlchemy 2.0 ORM, PyJWT, bcrypt, Swagger/OpenAPI |
| Database | PostgreSQL 16, Alembic migrations, atomic bill sequence counters (`ONL-*`, `OFF-*`) |
| Assets | 182 self-hosted images under `frontend/public/images/` (4 brand + 17 categories + 160 dishes + favicon) |
| Deployment | Docker Compose (`db`, `backend`, `frontend` w/ Nginx reverse proxy) |

## Project Structure

```text
c:\8967\
├── frontend/                  # Pure JavaScript / JSX React app (no TypeScript)
│   ├── public/images/         # 182 self-hosted WebP/PNG assets
│   ├── src/
│   │   ├── components/        # SiteHeader, SiteFooter, CartDrawer, BillViewModal, FormParts, ProtectedRoute
│   │   ├── hooks/             # useAuth.jsx, useCart.jsx
│   │   ├── layouts/           # PublicLayout.jsx
│   │   ├── pages/             # Home, Menu, Reservations, Catering, Location, Contact, Auth, ResetPassword, Admin
│   │   ├── services/          # api.js (JWT + refresh), restaurantApi.js
│   │   ├── styles/            # tokens.css, global.css, print.css
│   │   ├── utils/             # siteConfig.js, pdfBill.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── .env.example
│   └── package.json
│
├── backend/                   # Python FastAPI REST API + SQLAlchemy + Alembic
│   ├── app/
│   │   ├── api/               # health, auth, menu, public, admin
│   │   ├── core/              # config, security, deps (RBAC), errors
│   │   ├── database/          # base, session, seed_data.json (17 categories, 160 dishes)
│   │   ├── models/            # 12 SQLAlchemy ORM models
│   │   ├── schemas/           # Pydantic v2 validation schemas
│   │   ├── services/          # billing, analytics, seed
│   │   └── main.py
│   ├── alembic/               # 0001_initial_schema.py
│   ├── scripts/               # seed_menu.py, import_supabase_dump.py
│   ├── tests/                 # test_api.py (pytest integration tests)
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
│
├── docker-compose.yml
├── .env.example
└── README.md
```

## Quick Start with Docker Compose

1. Copy `.env.example` to `.env` and fill in strong secrets:
   - `POSTGRES_PASSWORD`
   - `JWT_SECRET_KEY` (generate via `python -c "import secrets; print(secrets.token_urlsafe(48))"`)
   - `INITIAL_OWNER_EMAIL` and `INITIAL_OWNER_PASSWORD` (for your first `/admin` owner account)
   - Optional: `VITE_GOOGLE_MAPS_BROWSER_KEY` (referrer-restricted Maps key for `/location`)
2. Start PostgreSQL, FastAPI backend, and Nginx frontend:
   ```bash
   docker compose up --build -d
   ```
3. Open:
   - **Frontend**: http://localhost:8080
   - **Swagger API Docs**: http://localhost:8000/docs
   - **ReDoc**: http://localhost:8000/redoc
   - **Health Check**: http://localhost:8000/api/v1/health

Backend container automatically runs `alembic upgrade head` and idempotent `python scripts/seed_menu.py` (17 categories + 160 dishes) before starting Uvicorn.

## Local Development (Without Docker)

### Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate      # Windows PowerShell
pip install -r requirements.txt
copy .env.example .env      # Set DATABASE_URL, JWT_SECRET_KEY, INITIAL_OWNER_*
alembic upgrade head
python scripts/seed_menu.py
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
copy .env.example .env
pnpm install                # or npm install
pnpm run dev                # http://localhost:5173 (proxies /api & /uploads to :8000)
```

## Migrating Existing Supabase / Lovable Cloud Records Safely

Because production database records live inside Lovable Cloud / Supabase (not in the public client bundle), export them as JSON or CSV into `backups/supabase_export/` and run:

```bash
cd backend
python scripts/import_supabase_dump.py --input-dir ../backups/supabase_export --dry-run
python scripts/import_supabase_dump.py --input-dir ../backups/supabase_export
```

- Uses `INSERT`-only semantics (skips duplicate IDs, never deletes or overwrites live rows).
- Syncs `ONL` / `OFF` bill counters above the highest imported sequence number.

## Key API Endpoints (`/api/v1`)

- `GET /health` — database connectivity check
- `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/forgot-password`, `POST /auth/reset-password`
- `GET /menu/categories`, `GET /menu/items?category=&q=&veg=`, `GET /menu/items/{id}`
- `POST /orders` — server-side price recalculation from DB + atomic `ONL-000001` bill number
- `POST /reservations` — table reservation with IST future-date & guest (1–50) validation
- `POST /catering` — catering enquiry with event type & guest (10–5000) validation
- Owner RBAC (`/admin/*`): analytics, unified bill search, online order status/payment, counter bill CRUD, menu item CRUD, magic-byte-validated dish photo uploads (`POST /admin/uploads/dish-photo`), reservations & catering status updates, owner access management, audit logs.

## Running Tests

```bash
cd backend
pytest -v
```
