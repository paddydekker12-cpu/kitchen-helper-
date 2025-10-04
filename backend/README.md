# EcoFridge API

Tech: Node.js + TypeScript + Express, PostgreSQL via Prisma.

Setup:
- Create `backend/.env` with:
  - `DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DBNAME?schema=public"`
  - `PORT=4000`
- Install deps: `npm install`
- Prisma: `npx prisma generate`
- Dev: `npm run dev`

Health:
- GET `/api/ping` -> `{ "status": "ok" }`
- GET `/api/health/db` -> `{ "status": "ok" }` if DB is reachable

Routes:
- /api/items
- /api/recipes/generate
- /api/meal-plans
- /api/shopping-list
