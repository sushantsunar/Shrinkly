# Shortly — URL Shortener SaaS

A full-stack URL shortener with click analytics, custom aliases, QR code generation, and dashboard stats.

- **Frontend:** Next.js 14 (App Router) + Tailwind CSS + TanStack Query — http://localhost:3000
- **Backend:** FastAPI + SQLAlchemy + MySQL — http://localhost:8000
- **Proxy:** Next.js forwards all `/api/*` requests to the FastAPI backend

## Architecture

```
Browser
   │
   ▼
Next.js (localhost:3000)
   │  /api/* proxied via app/api/[...path]/route.ts
   ▼
FastAPI backend (localhost:8000, uvicorn)
   │
   ▼
MySQL (shortly database)
```

## Features

- Shorten long URLs with random 5-character codes or custom aliases
- Click analytics: total, unique visitors, today's clicks, average daily
- Dashboard: stats cards, click timeline chart, most visited link, recent URLs
- Per-link analytics with device / browser / country breakdowns
- QR code generation for any short link (PNG)
- Link status management (ACTIVE / EXPIRED / DISABLED)
- Search, filter, and pagination for URL lists

## Prerequisites

- Node.js 18+
- Python 3.10+
- MySQL running locally on port 3306

## Getting Started

### 1. Database

Create the MySQL database:

```sql
CREATE DATABASE shortly;
```

### 2. Backend (FastAPI)

```powershell
cd shortener-py

# Create and activate a virtual environment (once)
py -m venv .venv
.\.venv\Scripts\activate

# Install dependencies
pip install fastapi "uvicorn[standard]" sqlalchemy pymysql pydantic pydantic-settings passlib[bcrypt] "qrcode[pil]" python-dotenv

# Configure .env (shortener-py/.env)
# DATABASE_URL=mysql+pymysql://root:root@localhost:3306/shortly
# JWT_SECRET_KEY=shortly-dev-secret-key-2026
# JWT_ALGORITHM=HS256
# ACCESS_TOKEN_EXPIRE_MINUTES=60
# FRONTEND_URL=http://localhost:3000

# Start the server
py .\main.py
```

Or use the included launcher: `run_server.bat` / `start_server.ps1`

### 3. Frontend (Next.js)

```powershell
# From the project root
npm install

# Configure frontend API URL (.env.local)
# NEXT_PUBLIC_API_URL=http://localhost:8000

npm run dev
```

Open http://localhost:3000

### Demo user

The backend seeds a demo user automatically on first request:

| Email            | Password     |
| ---------------- | ------------ |
| demo@shortly.app | password123  |

## API Reference

Base URL: `http://localhost:8000/api`

### Auth

| Method | Endpoint                | Description                |
| ------ | ----------------------- | -------------------------- |
| POST   | `/auth/register`        | Register a new user        |
| POST   | `/auth/login`           | Login, returns user info   |
| GET    | `/auth/me`              | Get current user           |
| POST   | `/auth/logout`          | Logout                     |
| POST   | `/auth/changepassword`  | Change password            |

### URLs

| Method | Endpoint                      | Description                              |
| ------ | ----------------------------- | ---------------------------------------- |
| POST   | `/urls`                       | Create a short URL (`originalUrl`, optional `customAlias`) |
| GET    | `/urls`                       | List URLs (`search`, `status`, `page`, `limit`, `sort`, `order`) |
| GET    | `/urls/check-alias`           | Check alias availability (`alias`)       |
| GET    | `/urls/{id}`                  | Get URL by ID                            |
| PUT    | `/urls/{id}`                  | Update URL                               |
| DELETE | `/urls/{id}`                  | Delete URL                               |
| PATCH  | `/urls/{id}/status`           | Update status (`ACTIVE`/`EXPIRED`/`DISABLED`) |
| GET    | `/urls/{id}/qr`               | QR code PNG for a URL                    |
| GET    | `/urls/{id}/analytics`        | Analytics summary (`range`)              |

### Dashboard & Redirects

| Method | Endpoint                        | Description                             |
| ------ | ------------------------------- | --------------------------------------- |
| GET    | `/dashboard/stats`              | Total URLs, clicks, active/expired (`includeMostVisited=true`) |
| GET    | `/dashboard/analytics`          | Click timeline + device/browser/OS/country breakdowns |
| GET    | `/redirect/{short_code}`        | Resolve a short link and record a click |
| GET    | `/qr/{short_code}`              | Base64 QR code data URL                 |
| GET    | `/health`                       | Health check                           |

## Project Structure

```
├── app/                      # Next.js frontend (App Router)
│   ├── api/[...path]/        # Proxy to FastAPI backend
│   ├── dashboard/            # Dashboard page
│   ├── urls/                 # URL list, create, detail pages
│   ├── qr/                   # QR code generator page
│   ├── settings/             # Settings page
│   └── components/           # Shared UI and feature components
├── shortener-py/             # FastAPI backend
│   ├── app/
│   │   ├── core/config.py    # Settings / env config
│   │   ├── models.py         # SQLAlchemy models (User, Url, Click)
│   │   ├── schemas.py        # Pydantic schemas
│   │   └── routes/url.py     # All API routes
│   ├── main.py               # FastAPI entry point
│   └── .env                  # Backend config (gitignored)
└── prisma/                   # (Optional) Prisma/SQLite setup
```

## Scripts

| Command             | Description                       |
| ------------------- | --------------------------------- |
| `npm run dev`       | Start Next.js dev server          |
| `npm run build`     | Build for production              |
| `npm start`         | Start production server           |
| `npm run lint`      | Run ESLint                        |
| `py .\main.py`      | Start FastAPI backend (port 8000) |

## Notes

- Backend tables (`users`, `urls`, `clicks`) are created automatically via SQLAlchemy on startup.
- `NEXT_PUBLIC_API_URL` points the frontend proxy at the backend; change it if the backend runs elsewhere.
- The `prisma/` directory is a legacy/SQLite alternative and is not used by the running system.
