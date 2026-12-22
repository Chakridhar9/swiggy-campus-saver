# Swiggy Campus Saver – Backend API

FastAPI + SQLAlchemy 2.x + PostgreSQL + Alembic backend for **Swiggy Campus Saver**.

## Prerequisites

- **Python:** 3.11+ (verified on Python 3.11.0)
- **PostgreSQL:** 14+ running locally on `localhost:5432` (verified on PostgreSQL 17.10)

## 1. Create & Activate Virtual Environment (Windows PowerShell)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

## 2. Install Dependencies

```powershell
pip install -r requirements.txt
```

## 3. Configure Environment Variables

Copy `.env.example` to `.env` and update `DATABASE_URL` and `JWT_SECRET_KEY`:

```powershell
Copy-Item .env.example .env
```

> **Note on Special Characters in Passwords:** If your PostgreSQL password contains special characters such as `@`, URL-encode them in `DATABASE_URL` (for example, `@` becomes `%40`).

Key variables:
- `DATABASE_URL`: PostgreSQL connection string (`postgresql+psycopg://...`)
- `JWT_SECRET_KEY`: Strong secret (`>= 32` characters required in `production`)
- `JWT_ALGORITHM`: `HS256`
- `ACCESS_TOKEN_EXPIRE_MINUTES`: `30`
- `OTP_EXPIRE_MINUTES`: `5`
- `OTP_RESEND_COOLDOWN_SECONDS`: `60`
- `OTP_MAX_ATTEMPTS`: `5`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL`, `SMTP_FROM_NAME`, `SMTP_USE_TLS`

For real Gmail SMTP delivery, configure `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_USE_TLS=true`, your Gmail address in `SMTP_USERNAME` and `SMTP_FROM_EMAIL`, and a Gmail App Password in `SMTP_PASSWORD` inside `backend/.env` (never commit `.env`).

In `development` (`DEBUG=true`) when SMTP is not configured, OTP emails are written locally to `.dev_otp_outbox.txt` (gitignored) and are never returned in API responses or application logs.

## 4. Database Migrations (Alembic)

```powershell
alembic upgrade head
alembic current
```

## 5. Run the FastAPI Server

```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Interactive Swagger Docs: `http://localhost:8000/docs`

## 6. Authentication API Overview (`/api/v1/auth`)

### Register (`POST /api/v1/auth/register`)
Creates a student account (`is_active=true`, `is_email_verified=false`) with Argon2 password hashing and dispatches a 6-digit verification OTP.

```json
{
  "full_name": "Aarav Sharma",
  "email": "aarav@campus.edu",
  "password": "StrongPassword123",
  "confirm_password": "StrongPassword123"
}
```

### Verify Email (`POST /api/v1/auth/verify-email`) & Resend (`POST /api/v1/auth/send-verification-otp`)
```json
{
  "email": "aarav@campus.edu",
  "otp": "123456"
}
```

### Login (`POST /api/v1/auth/login`)
Requires verified email and active account; returns a JWT access token (`sub` = student UUID, `tv` = `token_version`, `iat`, `exp`).

```json
{
  "email": "aarav@campus.edu",
  "password": "StrongPassword123"
}
```

### Current Student (`GET /api/v1/auth/me`)
Send `Authorization: Bearer <access_token>`.

### Forgot & Reset Password (`POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-password`)
Issues a 6-digit reset OTP (hashed in `auth_tokens`), updates the Argon2 password hash, and increments `token_version` to invalidate all existing JWT sessions.

### Logout & Token Lifecycle (`POST /api/v1/auth/logout`)
Deleting a JWT on the frontend alone does not revoke it on the server. Calling `/api/v1/auth/logout` increments the user's `token_version`, invalidating previously issued JWTs server-side.

## 7. Student Profile & Food Preferences API (`/api/v1/profile`, `/api/v1/preferences`)

All endpoints below require `Authorization: Bearer <access_token>`.

### Database Tables
- `student_profiles` (`user_id` UUID PK/FK -> `users.id`, `college_name`, `course`, `branch`, `academic_year`, `phone_number`, `created_at`, `updated_at`)
- `user_preferences` (`user_id` UUID PK/FK -> `users.id`, `dietary_preference`, `favorite_cuisines` JSONB, `preferred_meal_categories` JSONB, `max_meal_price`, `max_delivery_time`, `created_at`, `updated_at`)

### Profile Endpoints
- `GET /api/v1/profile/me`: Returns `{ "exists": true|false, "profile": ... | null, "message": "..." }`
- `PUT /api/v1/profile/me`: Creates or updates the authenticated student's profile.

```json
{
  "college_name": "Campus Institute of Technology",
  "course": "B.Tech",
  "branch": "Computer Science",
  "academic_year": "3rd Year",
  "phone_number": "+91 98765 43210"
}
```

### Food Preferences Endpoints
- `GET /api/v1/preferences/me`: Returns saved preferences or a default response (`is_default: true`) if not yet saved.
- `PUT /api/v1/preferences/me`: Creates or updates food preferences.

```json
{
  "dietary_preference": "Vegetarian",
  "favorite_cuisines": ["South Indian", "North Indian"],
  "preferred_meal_categories": ["Breakfast", "Lunch"],
  "max_meal_price": 150,
  "max_delivery_time": 30
}
```

## 8. Budget, Expense Management & Spending Analytics API

All endpoints below require `Authorization: Bearer <access_token>`.

### Database Tables & Calculation Boundaries
- `budgets`: One active budget per student (`user_id` unique FK → `users.id`, `monthly_limit > 0`, optional `daily_limit > 0`, optional `weekly_limit > 0`, `currency` default `INR`, `start_date`).
- `expenses`: Recorded meal expenses (`user_id` FK → `users.id`, `amount > 0`, `category`, `description`, `merchant_name`, `expense_date`, `payment_method`, `source` default `MANUAL`).
- All monetary calculations use `Decimal` (no floating-point arithmetic) and calendar-month boundaries in `APP_TIMEZONE` (`Asia/Kolkata`).

### Budget Endpoints
- `GET /api/v1/budget/me`: Returns `{ "exists": true|false, "budget": { ... "current_month_spending", "remaining_budget", "utilisation_percentage", "alerts" } | null, "message": "..." }`.
- `PUT /api/v1/budget/me`: Creates or updates the student's active budget while preserving historical expenses.

```json
{
  "monthly_limit": 4000.00,
  "daily_limit": 150.00,
  "weekly_limit": 1000.00,
  "currency": "INR",
  "start_date": "2026-12-01"
}
```

### Expense Endpoints
- `POST /api/v1/expenses`: Create a manual expense (`source` is set to `MANUAL`).
- `GET /api/v1/expenses`: Paginated list supporting `page`, `page_size`, `start_date`, `end_date`, `category`, `sort_order` (`asc`/`desc`), and `search` (description or merchant).
- `GET /api/v1/expenses/{expense_id}`, `PUT /api/v1/expenses/{expense_id}`, `DELETE /api/v1/expenses/{expense_id}`.

### Spending Analytics Endpoint
- `GET /api/v1/analytics/spending?period=daily|weekly|monthly`: Returns SQL-aggregated `total_spending`, `expense_count`, `average_expense`, `category_breakdown`, `daily_breakdown`, `monthly_budget_limit`, `remaining_monthly_budget`, `budget_utilisation_percentage`, and `alerts`.

## 9. Smart Food Discovery & Swiggy Food MCP Integration

### Modes (`FOOD_DISCOVERY_MODE`)
- `FOOD_DISCOVERY_MODE=demo` (default): Serves clearly labelled demonstration restaurant and dish data (`is_demo: true`, `source: "demo"`).
- `FOOD_DISCOVERY_MODE=swiggy_mcp`: Connects to `https://mcp.swiggy.com/food` via the official Python `mcp` SDK over Streamable HTTP (`tools/list`, `tools/call`) using `search_restaurants`, `get_restaurant_menu`, and `search_menu`. Never silently falls back to demo data if MCP fails.

### OAuth 2.1 with PKCE & Dynamic Client Registration
- Swiggy Food MCP requires **OAuth 2.1 with PKCE (`S256`)** and Dynamic Client Registration (no static API keys).
- Local development uses `http://localhost` redirect URIs (`SWIGGY_MCP_OAUTH_REDIRECT_URI`).
- Production deployment requires redirect URI allowlisting and server approval via the Swiggy Builders Club portal.
- Per-student Swiggy tokens are isolated by `student_user_id` in `SwiggyOAuthSessionStore` and are never stored in `student_profiles` or shared across students.

### Food Discovery Endpoints (JWT Protected)
- `GET /api/v1/food/restaurants/search?query=...&latitude=...&longitude=...`
- `GET /api/v1/food/restaurants/{restaurant_id}/menu`
- `GET /api/v1/food/dishes/search?query=...`
- `GET /api/v1/food/discovery/recommendations` (uses saved `user_preferences` as defaults and deterministic `AffordabilityWeights` scoring)

## 10. Smart Coupon Optimisation Backend (`/api/v1/coupons`)

### Database Models & Migration
- `coupons`: Stores `code`, `title`, `description`, `discount_type` (`PERCENTAGE` or `FIXED`), `discount_value`, `max_discount_amount`, `min_order_amount`, `start_date`, `expiry_date`, `is_active`, optional `applicable_restaurant_id` / `applicable_user_id`, `usage_limit`, `per_user_usage_limit`, `terms_and_restrictions`, `source`, and timestamps.
- `coupon_redemptions`: Stores `user_id`, `coupon_id`, `coupon_code`, `restaurant_id`, `cart_subtotal`, `actual_discount`, `final_payable_amount`, `status`, `source`, and `redeemed_at`.
- Apply migration: `alembic upgrade head` (revision `0004_coupons_redemptions`).

### Endpoints (JWT Protected)
- `GET /api/v1/coupons`: List available coupons visible to the authenticated student.
- `GET /api/v1/coupons/{coupon_id}`: Retrieve coupon details.
- `POST /api/v1/coupons/validate`: Validate a coupon code against `cart_subtotal` and optional `restaurant_id`.
- `POST /api/v1/coupons/optimise`: Evaluate all visible coupons, returning `eligible_coupons`, `ineligible_coupons` with reasons, `best_coupon`, `estimated_savings`, and `final_subtotal_after_discount`.
- `POST /api/v1/coupons/redeem`: Validate and atomically record a redemption using row-level locking (`SELECT ... FOR UPDATE`).
- `GET /api/v1/coupons/redemptions/me`: Retrieve the authenticated student's redemption history.

### Example Optimise Request & Response
```json
// POST /api/v1/coupons/optimise
{
  "cart_subtotal": "300.00",
  "restaurant_id": "demo_rest_campus_bowl"
}
```
```json
{
  "cart_subtotal": "300.00",
  "restaurant_id": "demo_rest_campus_bowl",
  "estimated_savings": "60.00",
  "final_subtotal_after_discount": "240.00",
  "source": "demo",
  "fee_disclaimer": "Subtotal discount only; taxes, delivery, and platform fees are not included."
}
```

### Calculation Rules & Data Sources
- All monetary values use `Decimal` (`ROUND_HALF_UP` to 2 decimal places).
- Percentage discounts respect `max_discount_amount`, and all discounts are capped so they never exceed `cart_subtotal`.
- Best coupon selection ranks by highest actual monetary discount, then lowest final subtotal, then alphabetical `coupon_code`.
- Date checks use the configured `APP_TIMEZONE` (`Asia/Kolkata`).
- `source="database"` indicates database-managed coupons; `source="demo"` indicates development-only sample coupons seeded via `python -m app.scripts.seed_demo_coupons` (disabled in `production`).

## 11. AI Savings Assistant (`/api/v1/assistant`)

### Endpoint (JWT Protected)
- `POST /api/v1/assistant/chat`
  - Accepts `message` (`1..1000` chars), optional `history` (up to 10 turns), and optional `latitude` / `longitude` / `address_id`.
  - Supported intents: `budget_guidance`, `food_discovery`, `coupon_optimisation`, `expense_insights`, `budget_recommendations`, `greeting`, and `unsupported`.

### Example Request & Response
```json
// POST /api/v1/assistant/chat
{
  "message": "How much money do I have left?",
  "history": []
}
```
```json
{
  "message": "Your monthly budget is ₹4000.00. You have spent ₹500.00 (12.50% used) and have ₹3500.00 remaining.",
  "intent": "budget_guidance",
  "data_source": "database",
  "is_demo": false,
  "used_llm": false,
  "action_route": "/budget"
}
```

### LLM Configuration & Deterministic Fallback
- Optional environment variables: `LLM_PROVIDER`, `LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL`, `LLM_TIMEOUT_SECONDS`.
- Authoritative numbers (budget totals, expenses, food prices, coupon discounts) are always computed deterministically by backend services.
- When `LLM_API_KEY` is unset, or if the LLM request times out or returns invalid output, the assistant uses the deterministic fallback (`used_llm: false`).

### Security & Privacy
- All queries are scoped strictly to the authenticated student (`get_current_student`).
- Passwords, OTPs, JWTs, and other students' records are never accessed or sent to an LLM.

## 12. Production Deployment (Render + Neon PostgreSQL + Vercel)

### Render Configuration (`render.yaml`)
- **Root Directory:** `backend`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Health Check Path:** `/health` (and `/health/database` to verify Neon PostgreSQL connectivity)

### Required Production Environment Variables
- `APP_ENV=production` (`DEBUG` is forced to `false` in production)
- `DATABASE_URL`: Neon PostgreSQL connection string (`postgresql://...` or `postgresql+psycopg://...` with `?sslmode=require`; standard `postgresql://` and `postgres://` URLs are automatically normalized to `postgresql+psycopg://` for Psycopg 3)
- `JWT_SECRET_KEY`: Strong random secret (`>= 32` characters)
- `CORS_ORIGINS`: Comma-separated allowed frontend origins (e.g. `https://your-app.vercel.app`; wildcard `*` is stripped in production)
- `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL` (production email delivery via Resend HTTPS API; note that `onboarding@resend.dev` is restricted to the Resend account owner's verified email until a custom sending domain is verified)
- Optional local-development SMTP fallback: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USE_TLS`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL`

### Optional Production Environment Variables
- `SMTP_FROM_NAME` (default `Swiggy Campus Saver`)
- `APP_TIMEZONE` (default `Asia/Kolkata`)
- `FOOD_DISCOVERY_MODE` (`demo` or `swiggy_mcp`)
- `LLM_PROVIDER`, `LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL`, `LLM_TIMEOUT_SECONDS`

## 13. Run Tests

```powershell
# All backend tests
pytest -v

# Assistant tests only
pytest tests/test_assistant.py -v

# Coupon tests only
pytest tests/test_coupons.py -v
```
