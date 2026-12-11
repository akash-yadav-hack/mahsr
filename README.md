# MAHSR Connect

Smart Passenger Platform for Mumbai-Ahmedabad High-Speed Rail.

This is a **standalone Next.js project** (UI + API routes + auth + DB) in a single folder.

## Project Structure

```text
.
+-- src/
¦   +-- app/                 # Pages and Route Handlers (`/api/v1/*`, `/api/auth/*`)
¦   +-- components/          # UI components
¦   +-- lib/                 # Client helpers (API/auth/shared constants)
¦   +-- server/              # Server-side code (DB, Better Auth, pathfinding)
+-- drizzle.config.ts        # Drizzle config (schema in src/server/db/schema.ts)
+-- next.config.ts
+-- package.json
+-- tsconfig.json
+-- .env                     # Local env (gitignored)
+-- .env.example
```

## Prerequisites

- Node.js (npm/pnpm available)
- PostgreSQL running locally

## Setup (Windows PowerShell)

```powershell
# 1) Install deps
pnpm install
# or: npm install

# 2) Configure env
# copy .env.example to .env (or edit .env) and set DATABASE_URL + BETTER_AUTH_SECRET

# 3) Seed DB (creates tables/demo data/demo user)
pnpm db:seed

# 4) Start app
pnpm dev
```

Open:
- App: http://localhost:3000
- Health: http://localhost:3000/api/v1/health

## Demo Login (after seed)

- Email: `demo@mahsr.in`
- Password: `Demo@12345`

## Useful Commands

```powershell
pnpm dev
pnpm build
pnpm typecheck
pnpm db:seed
pnpm db:studio
```

## Notes

- `NEXT_PUBLIC_API_URL` should be empty for same-origin Next.js API routes.
- `.env` is gitignored; use `.env.example` as the template.