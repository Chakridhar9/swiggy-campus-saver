# Swiggy Campus Saver – Frontend

React 19 + Vite 8 + TypeScript + Tailwind CSS v4 frontend for **Swiggy Campus Saver**.

## Environment Configuration

Copy `.env.example` to `.env` in `frontend/`:

```powershell
Copy-Item .env.example .env
```

Variables:
- `VITE_API_BASE_URL=http://127.0.0.1:8000`
- `VITE_API_TIMEOUT=10000`

## Running Both Servers (Windows PowerShell)

1. **Backend (`http://127.0.0.1:8000`):**
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

2. **Frontend (`http://localhost:5173`):**
```powershell
cd frontend
npm run dev
```

## Connected API Services

- **Auth (`src/services/modules/authService.ts`):** `/api/v1/auth/{register,send-verification-otp,verify-email,login,me,forgot-password,reset-password,logout}`
- **Profile & Preferences (`src/services/modules/profileService.ts`):** `/api/v1/profile/me`, `/api/v1/preferences/me`
- **Budget (`src/services/modules/budgetService.ts`):** `GET/PUT /api/v1/budget/me`
- **Expenses (`src/services/modules/expenseService.ts`):** `POST/GET /api/v1/expenses`, `GET/PUT/DELETE /api/v1/expenses/{id}`
- **Analytics (`src/services/modules/analyticsService.ts`):** `GET /api/v1/analytics/spending?period=daily|weekly|monthly`

Shared budget, expense, and analytics state is coordinated via `FinanceProvider` (`src/contexts/FinanceContext.tsx`).

## Verification Commands

```powershell
npm run lint
npm run build
```
