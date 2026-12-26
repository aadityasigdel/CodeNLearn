# Code N Learn Phase 7 Backend (`server/`)

Production-hardened Express 5 + Prisma 7 + PostgreSQL API supporting user auth (Argon2id + rotating HTTP-only refresh tokens), role-based admin workflows, challenge submissions, global leaderboard, opt-in Study Space cloud sync, security audit logging, and dual-mode LRU / Redis caching.

## Local Development

1. Copy `.env.example` to `.env` and fill in `DATABASE_URL`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET` (at least 32 characters each, distinct).
2. Copy `.env.test.example` to `.env.test` pointing at a disposable `*_test` database for integration tests.
3. Run migrations and start the server:

```bash
npm install
npx prisma migrate deploy
npm run dev
```

The API listens on `http://localhost:4000` by default. You can connect the frontend locally either by creating a `.env.local` in the repo root with `VITE_API_URL=http://localhost:4000`, or by pasting `http://localhost:4000` into the UI **Connect Backend Server** card on `/profile`, `/login`, `/study`, or `/challenges`.

## Deploying to Production

GitHub Pages serves static frontend assets only, so `server/` runs on a Node + PostgreSQL host (Render, Railway, Fly.io, or any Docker host).

### Option A — Render Blueprint (`render.yaml`)
1. Push this repo to GitHub and create a new **Blueprint** on Render pointing to `render.yaml`.
2. Render automatically provisions the managed PostgreSQL database (`codenlearn-db`), builds `server/`, runs `npx prisma migrate deploy`, checks `/ready`, and sets `CORS_ORIGIN=https://aadityasigdel.github.io`.

### Option B — Railway (`server/railway.json`)
1. Create a Railway project from the repo with **Root Directory** set to `server` and attach a PostgreSQL plugin (plus optional Redis plugin for `REDIS_URL`).
2. Set `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CORS_ORIGIN=https://aadityasigdel.github.io`, `TRUST_PROXY=1`, and `NODE_ENV=production`.

### Option C — Docker (`server/Dockerfile`)
```bash
docker build -t codenlearn-api ./server
docker run -p 4000:4000 --env-file server/.env codenlearn-api
```

## Connecting GitHub Pages Frontend to Deployed API

1. After deploying `server/`, copy its HTTPS base URL (e.g. `https://codenlearn-api.onrender.com`).
2. In your GitHub repo **Settings → Secrets and variables → Actions → Variables**, add `VITE_API_URL` and pass it in `.github/workflows/static.yml` (or enter the URL directly in the app's **Backend Server Connection** panel without rebuilding).
3. Ensure `CORS_ORIGIN` on `server/` matches your exact frontend origin (`https://aadityasigdel.github.io` for GitHub Pages) and `NODE_ENV=production` so `SameSite=Strict` / `Secure` cookies work over HTTPS.
   - Note: Cross-site cookies between `*.github.io` and a different domain (`*.onrender.com`) require `SameSite=None; Secure` if hosting API and SPA on different eTLD+1 sites, or custom-domain DNS alignment under the same parent domain.
