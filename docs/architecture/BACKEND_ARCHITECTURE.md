# BACKEND_ARCHITECTURE.md — Phase 7 (R6) Backend System Design

This document is the authoritative architecture for the **Phase 7 (R6 — Public Expansion)** backend. It implements the stack decided in [ADR-011](ADR/ADR-011-backend-technology-stack.md) and the integration boundary described in [API_INTEGRATION.md](API_INTEGRATION.md) and [ADR-010](ADR/ADR-010-future-backend-integration.md). It supersedes nothing in `ARCHITECTURE.md` §3–6 (frontend-first design for R1–R5); this document only covers the new R6 service.

---

## 1. Scope of This Phase

**In scope now:** user accounts (signup/login/logout/refresh), profile read/edit, challenge CRUD (admin), challenge submission + review workflow, derived leaderboard, admin user management, opt-in Study Space cloud sync, RBAC, and the migration-driven PostgreSQL schema.

**Explicitly out of scope for this document:** server-side sandboxed code grading (`SEC-012`). The existing in-browser Coding Practice (Phase 4, Web Worker based) is unaffected and keeps running entirely client-side. "Submission review" in this backend is **human admin review of pasted code**, exactly matching what `Challenges.jsx` / `SubmissionsReview.jsx` already do today — it does not execute untrusted code on the server. Automated grading is a separate future ADR.

---

## 2. Repository Layout

The backend lives in a new top-level `server/` directory, sibling to `src/`, as an independently deployable Node.js service with its own `package.json` (not a Vite dependency). This keeps the frontend's static-hosting deployability ([ADR-009](ADR/ADR-009-static-hosting-strategy.md)) completely unaffected — the SPA still builds and deploys standalone even if the backend is down (per `PR-01`/`PR-02`, already enforced by `apiConfig.js`).

```text
CodeNLearn/
├── src/                        # existing frontend (unchanged)
├── server/                     # NEW — Phase 7 backend
│   ├── prisma/
│   │   ├── schema.prisma       # single source of truth for DB schema
│   │   ├── migrations/         # generated, versioned SQL migration files
│   │   └── seed.js             # dev-only seed data (never prod secrets)
│   ├── src/
│   │   ├── app.js              # Express app assembly (middleware + routes)
│   │   ├── server.js           # process entrypoint (http.listen)
│   │   ├── config/
│   │   │   └── env.js          # validated env vars (zod schema, fail-fast on boot)
│   │   ├── db/
│   │   │   └── client.js       # singleton PrismaClient instance
│   │   ├── middleware/
│   │   │   ├── auth.js         # requireAuth, requireRole('admin')
│   │   │   ├── errorHandler.js # centralized error → JSON response mapping
│   │   │   ├── rateLimit.js    # express-rate-limit configs (auth vs general)
│   │   │   └── validate.js     # zod schema → 400 response helper
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── users.routes.js
│   │   │   ├── challenges.routes.js
│   │   │   ├── submissions.routes.js
│   │   │   ├── leaderboard.routes.js
│   │   │   └── studySpace.routes.js
│   │   ├── controllers/        # one file per route group, thin HTTP layer
│   │   ├── services/           # business logic, calls prisma client
│   │   ├── schemas/            # zod request/response schemas (shared by validate.js)
│   │   └── utils/
│   │       ├── password.js     # argon2 hash/verify wrappers
│   │       └── tokens.js       # JWT sign/verify + refresh-token rotation
│   ├── tests/
│   │   ├── integration/        # Supertest + a disposable test DB/schema
│   │   └── unit/
│   ├── .env.example            # documented env vars, no real values
│   └── package.json
└── docs/…
```

---

## 3. Request Flow (Target)

```text
Browser (React SPA)
  │  fetch() with credentials: "include" (cookie-based refresh token)
  ▼
Express app.js
  ├─ helmet()                      — security headers
  ├─ cors({ origin: allowlist, credentials: true })
  ├─ express.json({ limit: '2mb' }) on `/api/study-space` only; global parser remains `100kb`
  ├─ pino-http                     — structured request logging
  ├─ rateLimit (general, 100 req / 15 min per IP)
  ▼
routes/*.routes.js
  ├─ validate(schema)              — zod, 400 on malformed body/query
  ├─ requireAuth                   — verifies access-token JWT, attaches req.user
  ├─ requireRole('admin')          — on /api/admin/* and challenge-mutation routes
  ▼
controllers/*  →  services/*  →  db/client.js (Prisma)  →  PostgreSQL
  ▼
errorHandler (centralized) → consistent { error: { code, message } } JSON
```

Every layer above is mandatory on every mutating route; `SEC-011` requires this to be enforced server-side, never trusted from the client (the current `/admin/*` routes documented as unauthenticated in `API_INTEGRATION.md §2` are the exact gap this closes).

---

## 4. API Contract (Replaces the Legacy Surface in `API_INTEGRATION.md §1`)

Application routes are available under both `/api` and `/api/v1`; `/api` remains the backward-compatible frontend path and `/api/v1` is preferred for new consumers. Base URL comes from `VITE_API_URL` on the frontend, already wired through `apiConfig.js` ([ADR-010](ADR/ADR-010-future-backend-integration.md)). The operational probes are `GET /health` (liveness, no database dependency) and `GET /ready` (database-backed readiness).

| Route | Method | Auth | Replaces / Fixes | Notes |
|---|---|---|---|---|
| `/api/auth/signup` | POST | None | `SignUp.jsx` | Validates email/username uniqueness, Argon2id hash, does **not** auto-login |
| `/api/auth/login` | POST | None | `Login.jsx` | Sets refresh-token cookie, returns short-lived access token in body |
| `/api/auth/refresh` | POST | Refresh cookie | *(missing today)* | Rotates refresh token, issues new access token |
| `/api/auth/logout` | POST | Refresh cookie | *(missing today)* | Revokes refresh token, clears cookie |
| `/api/users/me` | GET | Access token | `/api/user/profile` | Renamed to `/me` convention; returns own profile |
| `/api/users/me` | PUT | Access token | `/api/user/edit` | Company, bio, phone, profile picture (URL-scheme validated per `SEC-003`) |
| `/api/users` | GET | Admin | `manageUser.jsx` | Paginated, search by username/email |
| `/api/users/:id` | DELETE | Admin | `manageUser.jsx` | Soft-delete (see §6) |
| `/api/challenges` | GET | None | `Challenges.jsx` | Public list, filterable by difficulty; optional `page`/`pageSize` returns `{ items, page, pageSize, total, totalPages }` while requests without pagination retain the legacy array response |
| `/api/challenges` | POST | Admin | `ChallangesAd.jsx` | |
| `/api/challenges/:id` | PUT / DELETE | Admin | `ChallangesAd.jsx` | |
| `/api/challenges/me/completed` | GET | Access token | `/api/completed-challenges` | **Fixes the endpoint `API_INTEGRATION.md §2.2` flagged as missing entirely** |
| `/api/challenges/:id/submissions` | POST | Access token | `/api/challenges/:id/submit` | One active submission per user per challenge (idempotent re-submit replaces pending) |
| `/api/submissions` | GET | Admin | `/api/admin/submissions` | Pending-first ordering |
| `/api/submissions/:id/review` | POST | Admin | `/api/admin/submissions/:id/review` | Body: `{ approved: boolean, feedback: string }`; on approve, increments `users.score` |
| `/api/leaderboard` | GET | None | `Leaderboard.jsx` | Reads the `leaderboard` view (see `DATABASE_SCHEMA.md §4`), not a stored table |
| `/api/study-space` | GET / PUT / DELETE | Access token | Cloud sync | Per-user versioned snapshot; `If-Match`/`If-None-Match` prevent silent overwrites; opt-out deletes only the cloud copy |

**Breaking changes from the legacy/frontend-assumed contract:** `/api/user/profile` is now `/api/users/me`; the review route uses Bearer access auth and cookie-based refresh consistently. The shared frontend API client and connected-mode auth/profile/challenge/leaderboard/admin/Study Space screens now use this contract. All six Prisma migrations and PostgreSQL-backed route behavior are verified against disposable `codenlearn_test`; production deployment remains unverified.

---

## 5. Environment Configuration

`server/.env.example` (documented, no real values, per `SEC-001`):

```env
NODE_ENV=development
PORT=4000
DATABASE_URL=postgresql://user:password@localhost:5432/codenlearn
JWT_ACCESS_SECRET=           # >=256-bit random string, generate with `openssl rand -base64 48`
JWT_REFRESH_SECRET=          # separate secret from access token
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL=7d
CORS_ORIGIN=http://localhost:5173
COOKIE_DOMAIN=localhost
```

`config/env.js` validates these with a Zod schema at process boot and **exits immediately** if anything required is missing or malformed — fail fast rather than booting into an insecure default (e.g. a missing `JWT_ACCESS_SECRET` must never silently fall back to a placeholder, which is exactly the legacy `Server.js` flaw documented in `SECURITY.md §3.4`).

---

## 6. Cross-Cutting Decisions

- **Soft deletes for users:** `users.deleted_at` nullable timestamp rather than hard `DELETE`, so challenge submissions/reviews retain referential integrity and admin actions stay auditable. `manageUser.jsx`'s delete button maps to this.
- **RBAC model:** a single `role` enum column (`learner` | `admin`) on `users` is sufficient for this project's scope — no separate roles/permissions tables. Revisit only if a third role is ever needed.
- **Rate limiting:** Distributed-ready via `cache` (bounded in-memory LRU by default, Redis when `REDIS_URL` is configured): general API limiter (100 req / 15 min / IP), auth limiter (5 req / 15 min / IP on login & signup), refresh/logout limiter (30 req / 15 min / IP), and per-account normalized email limiter on login (10 attempts / 15 min).
- **Caching & HTTP ETag:** Single-flight anti-stampede read-through cache on `/api/leaderboard`, `/api/challenges` (versioned namespace invalidation), and active-user auth lookups (5s TTL invalidated on soft delete), paired with weak `ETag` + `Cache-Control` + `304 Not Modified` responses on public reads.
- **Security Hardening & Audit Trail:** `JWT_ISSUER`/`JWT_AUDIENCE` verification with separate access/refresh audiences, `Origin`/`Sec-Fetch-Site` CSRF guard on cookie refresh/logout routes, query parameter pollution guard, bounded DB pool (`max`, `statement_timeout`, `connectionTimeoutMillis`), request timeout guard, periodic expired refresh-token purge, admin `GET /api/audit-logs`, and admin/`METRICS_TOKEN`-protected `GET /metrics`.
- **Logging:** `pino` + `pino-http`, structured JSON logs, **never** log request bodies on `/api/auth/*` routes (passwords/tokens) — redact explicitly.
- **Request correlation:** Every response includes an `X-Request-Id` UUID matching the request ID in structured logs.
- **CORS:** explicit origin allowlist (the deployed frontend origin(s) only), `credentials: true` required for the refresh-token cookie to be sent cross-origin during local dev (`localhost:5173` → `localhost:4000`).
- **Testing:** Supertest + Vitest against a disposable PostgreSQL test database (migrated fresh per test run via `prisma migrate deploy`), consistent with the existing [ADR-007](ADR/ADR-007-testing-stack.md) stack choice.

---

## 7. Deployment Notes (Non-Binding — Confirm Before Build)

The frontend remains statically hosted per [ADR-009](ADR/ADR-009-static-hosting-strategy.md). The backend needs: a Node.js 22 process host (container or PaaS — Render/Railway/Fly.io all support Node + managed Postgres cheaply, suitable for an academic project budget) and a managed PostgreSQL instance (the same providers, or Supabase/Neon). No infrastructure has been provisioned yet; this is a recommendation for the implementation phase, not a decision requiring its own ADR unless cost or data-residency constraints emerge.

---

## 8. What Changed From the Legacy Backend — Summary

| Legacy Gap (`API_INTEGRATION.md §2`) | Resolution Here |
|---|---|
| No bundled DB schema/migrations | `prisma/schema.prisma` + versioned `prisma/migrations/` (§2, `DATABASE_SCHEMA.md`) |
| `GET /api/completed-challenges` missing | `/api/challenges/me/completed` implemented (§4) |
| No JWT/role middleware on admin & challenge routes | `requireAuth` + `requireRole('admin')` on every mutating route (§3) |
| Hardcoded DB credentials & placeholder JWT secret | `env.js` fail-fast validation, `.env.example` only, secrets via deployment platform env vars (§5) |
| Mixed Bearer-header vs `credentials: include` auth | Single consistent model: Bearer access token (header) + httpOnly refresh cookie (§4) |
| JWT stored in `localStorage` (`Login.jsx`) | Access token held in memory/React state only; refresh token in httpOnly cookie (`ADR-011`) |

## References
- [ADR-010](ADR/ADR-010-future-backend-integration.md), [ADR-011](ADR/ADR-011-backend-technology-stack.md)
- [API_INTEGRATION.md](API_INTEGRATION.md)
- [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md)
- [../requirements/SECURITY_REQUIREMENTS.md](../requirements/SECURITY_REQUIREMENTS.md) (`SEC-011`, `SEC-012`)
