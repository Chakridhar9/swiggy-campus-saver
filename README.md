# Swiggy Campus Saver

**Your food budget. Your savings. Your choice.**

Swiggy Campus Saver is a full-stack student food budgeting, meal discovery, coupon optimisation, and spending analytics application built to help college students eat well without overspending their monthly allowance.

---

## Overview & Problem Statement

College students frequently juggle tight monthly food allowances, irregular meal schedules, and confusing promotional offers. Choosing meals on impulse, missing minimum-order rules on coupons, or losing track of daily food expenses quickly leads to end-of-month budget shortfalls.

Swiggy Campus Saver brings budget planning, meal affordability checks, side-by-side dish comparison, deterministic coupon optimisation, and an AI Savings Assistant into a single cohesive workspace.

---

## Key Features

- **Smart Food Discovery & Comparison**
  - Browse and search restaurants and dishes by query, dietary preference, cuisine, and price.
  - View restaurant menus, availability status (`OPEN` / `CLOSED` / `UNAVAILABLE`), and side-by-side meal comparisons (`/discover`, `/compare`).
- **Smart Coupon Optimisation**
  - Evaluate coupons against your cart subtotal and optional restaurant context (`/coupons`).
  - Uses `Decimal`-based calculations, enforces minimum order values, maximum discount caps, expiry windows (`Asia/Kolkata`), and usage limits, and ranks eligible offers by highest actual monetary savings.
  - Supports explicit prototype redemption recording and redemption history.
- **Student Budget Management**
  - Configure monthly, weekly, and daily food spending limits (`/budget`).
  - Track real-time monthly utilisation, remaining balance, dynamic daily safe spend, and threshold alerts.
- **Expense Tracking & Spending Insights**
  - Log, edit, filter, search, paginate, and export (`CSV`) manual meal expenses across categories (`Breakfast`, `Lunch`, `Dinner`, `Snacks`, `Beverages`, `Other`) (`/budget`, `/history`, `/insights`).
  - View daily, weekly, and monthly spending analytics with Recharts visualisations.
- **AI Savings Assistant**
  - Conversational assistant (`POST /api/v1/assistant/chat`, `/assistant`) grounded in the authenticated student's real database budget, expenses, preferences, food discovery results, and coupon optimiser.
  - Supports an optional OpenAI-compatible LLM provider for natural-language explanations with a deterministic backend fallback when no LLM key is configured.
- **Student Authentication & Email OTP**
  - Registration, login, and password recovery backed by Argon2 password hashing, JWT authentication with server-side `token_version` invalidation, and 6-digit email OTP verification via Gmail SMTP (`STARTTLS`) or local development outbox fallback.

---

## Screenshots

> **Note:** Screenshots below are placeholders for local UI captures prior to public release.

| Screen | Status | Preview Placeholder |
| --- | --- | --- |
| Public Landing Page (`/`) | Placeholder | `[Add screenshot: docs/screenshots/landing.png]` |
| Student Dashboard (`/dashboard`) | Placeholder | `[Add screenshot: docs/screenshots/dashboard.png]` |
| Smart Food Discovery (`/discover`) | Placeholder | `[Add screenshot: docs/screenshots/discover.png]` |
| Smart Coupon Centre (`/coupons`) | Placeholder | `[Add screenshot: docs/screenshots/coupons.png]` |
| My Budget & Analytics (`/budget`) | Placeholder | `[Add screenshot: docs/screenshots/budget.png]` |
| AI Savings Assistant (`/assistant`) | Placeholder | `[Add screenshot: docs/screenshots/assistant.png]` |

---

## Technology Stack

### Frontend (`frontend/`)
- **React 19** (`19.3.1`) & **TypeScript** (`~6.0.3`)
- **Vite 8** (`8.4.5`)
- **Tailwind CSS 4** (`4.3.5` via `@tailwindcss/vite`)
- **React Router** (`7.18.8`)
- **Axios** (`1.22.0`)
- **Lucide React** (`1.94.0`)
- **Recharts** (`3.11.3`)

### Backend (`backend/`)
- **Python 3.11+** (verified on Python 3.11.0)
- **FastAPI** (`>=0.115.0`) & **Uvicorn** (`>=0.32.0`)
- **PostgreSQL 17** with **SQLAlchemy 2.x** & **Psycopg 3**
- **Alembic** (`>=1.14.0`)
- **Pydantic v2** & **pydantic-settings**
- **Argon2** (`pwdlib[argon2]`) & **PyJWT**
- **Official Python MCP SDK** (`mcp>=1.2.0`) & **HTTPX**
- **Pytest** (`>=8.3.0`)

---

## Architecture Overview

```text
React 19 + Vite SPA (http://localhost:5173)
  │  Axios + JWT Bearer Auth
  ▼
FastAPI REST API (/api/v1/* on http://127.0.0.1:8000)
  ├── /auth          → Registration, Email OTP, Login, Logout, Password Reset
  ├── /profile       → Student academic profile
  ├── /preferences   → Dietary, cuisine, price & delivery preferences
  ├── /budget        → Monthly/weekly/daily limits & alert thresholds
  ├── /expenses      → Manual expense CRUD, filtering & pagination
  ├── /analytics     → Daily/weekly/monthly spending aggregation
  ├── /food          → Demo food discovery & Swiggy Food MCP adapter
  ├── /coupons       → Validation, Decimal optimiser & prototype redemptions
  └── /assistant     → Grounded AI Savings Assistant (LLM + deterministic fallback)
  │
  ▼
PostgreSQL 17 (Alembic migrations 0001–0004)
```

---

## Repository Structure

```text
SWIGGY-CAMPUS-SAVER/
├── backend/
│   ├── alembic/
│   │   └── versions/          # 0001 (auth), 0002 (profile/prefs), 0003 (budgets/expenses), 0004 (coupons)
│   ├── app/
│   │   ├── api/v1/endpoints/  # auth, profile, preferences, budget, expenses, analytics, food, coupons, assistant, health
│   │   ├── constants/         # Demo food discovery dataset
│   │   ├── core/              # Settings, logging, Argon2/JWT/OTP security
│   │   ├── db/                # Base, session, init_db
│   │   ├── integrations/      # Swiggy Food MCP client, OAuth/PKCE & schemas
│   │   ├── models/            # SQLAlchemy 2.x models
│   │   ├── schemas/           # Pydantic v2 schemas
│   │   ├── scripts/           # Development-only demo coupon seed script
│   │   └── services/          # Business logic, email SMTP, LLM provider
│   ├── tests/                 # Pytest suite (44 tests)
│   ├── .env.example
│   ├── alembic.ini
│   ├── README.md
│   └── requirements.txt
├── docs/                      # Project documentation assets
├── frontend/
│   ├── src/
│   │   ├── components/        # Modular UI components (auth, budget, coupons, dashboard, food, landing, layout)
│   │   ├── constants/         # Routes & demo/UI constants
│   │   ├── contexts/          # AuthContext, FinanceContext, ComparisonContext
│   │   ├── layouts/           # AppLayout (Sidebar + TopNav)
│   │   ├── pages/             # Public landing, auth, dashboard, discovery, coupons, budget, insights, assistant, profile
│   │   ├── routes/            # ProtectedRoute, PublicOnlyRoute, routeConfig
│   │   ├── services/          # Axios client & typed API modules
│   │   ├── types/             # TypeScript domain & API interfaces
│   │   └── utils/             # Formatters, storage, calculators
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
├── .gitignore
└── README.md
```

---

## Local Development Prerequisites

- **Node.js** 18+ and **npm**
- **Python** 3.11+
- **PostgreSQL** 14+ (verified locally with PostgreSQL 17 on port `5432`)

---

## Backend Setup Instructions

1. Navigate to the backend directory and create a virtual environment:
   ```powershell
   cd backend
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```
2. Install Python dependencies:
   ```powershell
   pip install -r requirements.txt
   ```
3. Create your local environment file from `.env.example`:
   ```powershell
   Copy-Item .env.example .env
   ```
4. Update `backend/.env` with your PostgreSQL connection string, strong `JWT_SECRET_KEY`, and optional SMTP/LLM settings.
5. Run database migrations (see **Database Migration Instructions** below).
6. (Optional, development only) Seed sample demo coupons:
   ```powershell
   python -m app.scripts.seed_demo_coupons
   ```
7. Start the FastAPI server:
   ```powershell
   uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
   ```
   Swagger API docs will be available at `http://127.0.0.1:8000/docs`.

---

## Frontend Setup Instructions

1. Navigate to the frontend directory:
   ```powershell
   cd frontend
   ```
2. Install Node dependencies:
   ```powershell
   npm install
   ```
3. Create your local environment file from `.env.example`:
   ```powershell
   Copy-Item .env.example .env
   ```
4. Start the Vite development server:
   ```powershell
   npm run dev
   ```
   The application will run at `http://localhost:5173`.

---

## PostgreSQL Configuration

Create a PostgreSQL database named `swiggy_campus_saver` (for example via `psql` or pgAdmin) and configure `DATABASE_URL` in `backend/.env`:

```env
DATABASE_URL=postgresql+psycopg://postgres:<your-password>@localhost:5432/swiggy_campus_saver
```

> If your PostgreSQL password contains special characters such as `@`, URL-encode them (e.g., `@` -> `%40`).

---

## Environment Variable Setup

### Backend (`backend/.env.example`)
- `APP_ENV`, `DEBUG`, `APP_TIMEZONE` (`Asia/Kolkata`), `CORS_ORIGINS` (`http://localhost:5173`)
- `DATABASE_URL`
- `JWT_SECRET_KEY` (32+ characters required in production), `JWT_ALGORITHM` (`HS256`), `ACCESS_TOKEN_EXPIRE_MINUTES` (`30`)
- `OTP_EXPIRE_MINUTES` (`5`), `OTP_RESEND_COOLDOWN_SECONDS` (`60`), `OTP_MAX_ATTEMPTS` (`5`)
- **SMTP (optional in dev; required in prod):** `SMTP_HOST` (`smtp.gmail.com`), `SMTP_PORT` (`587`), `SMTP_USE_TLS` (`true`), `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL`, `SMTP_FROM_NAME`
- **Food Discovery:** `FOOD_DISCOVERY_MODE` (`demo` or `swiggy_mcp`), `SWIGGY_MCP_FOOD_URL`, `SWIGGY_MCP_OAUTH_REDIRECT_URI`
- **LLM (optional):** `LLM_PROVIDER`, `LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL`, `LLM_TIMEOUT_SECONDS`

### Frontend (`frontend/.env.example`)
- `VITE_API_BASE_URL=http://127.0.0.1:8000`
- `VITE_API_TIMEOUT=10000`

---

## Database Migration Instructions

From `backend/` with the virtual environment activated:

```powershell
# Apply all migrations up to head (0004_coupons_redemptions)
alembic upgrade head

# Check current applied revision
alembic current
```

---

## Test and Build Commands

### Backend Tests (`backend/`)
```powershell
.\.venv\Scripts\python.exe -m pytest -v
```
Current backend suite: **44 tests** covering authentication, OTP/email delivery, profile & preferences, budgets/expenses/analytics, food discovery & affordability, coupons, and AI assistant.

### Frontend Lint & Production Build (`frontend/`)
```powershell
npm run lint
npm run build
```

---

## Demo Data & Integration Limitations

- **Food Demo Data:** By default (`FOOD_DISCOVERY_MODE=demo`), restaurant listings, menus, dishes, prices, and ratings are clearly labelled sample demonstration data (`source: "demo"`, `is_demo: true`) and do not represent live Swiggy pricing or availability.
- **Swiggy Food MCP:** The backend includes a Swiggy Food MCP adapter (`https://mcp.swiggy.com/food`) with OAuth 2.1 + PKCE support, but live Swiggy MCP calls require allowlisted OAuth credentials/approval and have not been verified against live production Swiggy endpoints in this local environment.
- **Coupon Demo Data:** Sample coupons seeded via `app.scripts.seed_demo_coupons` are marked `source: "demo"`. Coupon redemptions recorded through `/api/v1/coupons/redeem` are prototype records and do not represent verified real-world Swiggy orders or checkout savings.
- **Expenses & Budgets:** Expense records are manual user entries (`source: "MANUAL"`), and subtotal estimates explicitly exclude taxes, delivery charges, and platform fees.

---

## Current Project Status

- **Local Development Status:** Complete through Phase 22 (frontend public landing page, auth/OTP flow, dashboard, discovery/comparison, coupons, budget/expenses/analytics, AI Savings Assistant, and FastAPI + PostgreSQL backend).
- **Deployment:** Not deployed; intended for local development and hackathon demonstration.

---

## Security Notes

- **Never commit `.env` files** (`backend/.env` and `frontend/.env` are gitignored).
- **Never publish passwords, `JWT_SECRET_KEY`, SMTP App Passwords, or LLM API keys** in source code, screenshots, or documentation.
- **Do not commit `.dev_otp_outbox.txt`**, which stores local development OTP emails when SMTP is unconfigured.
- Always use a strong, randomly generated `JWT_SECRET_KEY` (at least 32 characters) and valid SMTP credentials before running with `APP_ENV=production`.
