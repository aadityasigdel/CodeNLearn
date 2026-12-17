# BACKEND_REQUIREMENTS.md — Phase 7 (R6) Detailed Requirements & Gap Analysis

Expands `FR-030`–`FR-032` in [FUNCTIONAL_REQUIREMENTS.md](FUNCTIONAL_REQUIREMENTS.md) into verifiable backend requirements, and answers "what is missing" against both the legacy `BackEndCodeNLearn/Server.js` findings (`API_INTEGRATION.md §2`) and the frontend's current standalone-mode assumptions.

---

## 1. Detailed Functional Requirements

| ID | Requirement | Acceptance Criteria | Parent |
|---|---|---|---|
| **FR-033** | User registration | `POST /api/auth/signup` rejects duplicate username/email with `409`, rejects weak input (schema-validated) with `400`, stores an Argon2id hash, never the plaintext password, never auto-logs-in. | `FR-030` |
| **FR-034** | Login & token issuance | `POST /api/auth/login` returns a short-lived access token in the response body and sets an `httpOnly`/`Secure`/`SameSite=Strict` refresh-token cookie; wrong credentials return a generic `401` (no user-enumeration via differing error messages). | `FR-030` |
| **FR-035** | Token refresh & rotation | `POST /api/auth/refresh` issues a new access token and rotates the refresh token (old one marked `revoked_at`, chained via `replaced_by_id`); reuse of an already-rotated refresh token revokes the entire token family (reuse-detection). | `FR-030` |
| **FR-036** | Logout | `POST /api/auth/logout` revokes the current refresh token server-side and clears the cookie; a revoked refresh token can never mint a new access token. | `FR-030` |
| **FR-037** | RBAC enforcement | Every route under `/api/admin/*`-equivalent (challenge mutation, user deletion, submission review) returns `403` for an authenticated non-admin and `401` for unauthenticated, verified by integration tests hitting each route both ways — not inferred from the frontend hiding the UI. | `FR-030`, `SEC-011` |
| **FR-038** | Profile read/edit | `GET/PUT /api/users/me` round-trips `company`, `bio`, `phone`, `profile_picture`; `profile_picture` is rejected with `400` unless its scheme is `https:` or `http:` (`SEC-003`). | `FR-030` |
| **FR-039** | Challenge CRUD | Admin-only create/update/delete on `/api/challenges`; public, unauthenticated `GET /api/challenges` with difficulty filtering. | `FR-030` |
| **FR-040** | Submission lifecycle | `POST /api/challenges/:id/submissions` creates or updates (to `pending`) the caller's single submission row for that challenge; `GET /api/submissions` (admin) lists pending-first; `POST /api/submissions/:id/review` transitions `pending → approved/rejected`, writes `feedback`/`reviewed_by`/`reviewed_at`, and — on approval — atomically increments `users.score` in the same transaction. | `FR-032` |
| **FR-041** | Leaderboard | `GET /api/leaderboard` is public, unauthenticated, reads the `leaderboard` view (not a live aggregate query), and returns a stable, deterministic ordering for tied scores (secondary sort key: earliest `created_at`). | `FR-032` |
| **FR-042** | "My completed challenges" | `GET /api/challenges/me/completed` returns the caller's own `approved` submissions — this is the endpoint `API_INTEGRATION.md §2` finding 2 confirms **does not exist** in the legacy backend despite the frontend already calling it. | `FR-032` |
| **FR-043** | Admin user management | `GET /api/users` (admin, paginated, searchable) and `DELETE /api/users/:id` (admin, soft-delete via `deleted_at`, cascades to revoke all that user's refresh tokens). | `FR-030` |
| **FR-044** | Cloud snapshot reconciliation | After explicit opt-in, the client compares local and cloud revisions; it offers upload, restore, merge, or conflict resolution and never silently overwrites a newer cloud revision. Opt-out deletes the remote snapshot while preserving local data. | `FR-031` |

---

## 2. Non-Functional Requirements (New, Backend-Specific)

| ID | Requirement | Verification |
|---|---|---|
| **NFR-B01** | Every mutating endpoint validates its request body/query against a Zod schema before touching the database; malformed input never reaches a Prisma call. | Integration tests with malformed payloads per route |
| **NFR-B02** | No endpoint response body ever includes `password_hash` or raw refresh-token values, even on error paths. | Response-shape unit tests (allowlist, not denylist, serialization) |
| **NFR-B03** | `npm run migrate:deploy` is idempotent and safe to run repeatedly against the same database state. | CI pipeline runs it twice in a row against a fresh test DB |
| **NFR-B04** | Auth endpoints (`/api/auth/login`, `/api/auth/signup`) are rate-limited independently and more strictly than general API routes. | Integration test asserting `429` after the configured threshold |
| **NFR-B05** | All server errors return a consistent `{ error: { code, message } }` shape; stack traces never reach the client response in `production`. | `errorHandler.js` unit test with `NODE_ENV=production` |

---

## 3. Gap Analysis — "What Is Missing" (Explicit Answer)

This directly answers the request to identify gaps, consolidating findings already scattered across `API_INTEGRATION.md`, `SECURITY.md`, and the ROADMAP's Phase 7 scope note.

| Area | Status Before This Doc Set | What Was Missing |
|---|---|---|
| **Database schema** | No SQL files existed anywhere in the recovered legacy backend | Prisma schema and migrations exist in `server/`; all six migrations are applied to disposable `codenlearn_test`, but database-backed integration is not yet verified |
| **`GET /api/completed-challenges`** | Called by `Challenges.jsx`, never implemented in `Server.js` | Implemented as `FR-042` / `/api/challenges/me/completed`; PostgreSQL-backed integration test passes against the disposable test database |
| **Auth on admin/mutation routes** | Zero JWT or role checks on `/api/challenges*` (mutations), `/api/users*`, `/api/admin/submissions*` | `requireAuth`/`requireRole` middleware is implemented on protected routes; PostgreSQL-backed integration tests pass against the disposable test database |
| **Refresh/logout flow** | Did not exist — legacy login issued a bare JWT with no refresh or revocation path | `FR-035`/`FR-036` are implemented with rotating, revocable refresh tokens; backend integration tests pass against the disposable test database |
| **Secrets handling** | Hardcoded DB credentials and a placeholder JWT secret directly in `Server.js` source | Now `.env`-only with fail-fast boot-time validation (`BACKEND_ARCHITECTURE.md §5`) |
| **Consistent auth transport** | Bearer header in some places (`Profile.jsx`), `credentials: "include"` in others (`SubmissionsReview.jsx`), with no cookies ever actually set server-side | Now one consistent model: Bearer access token (header) + httpOnly refresh cookie everywhere (`BACKEND_ARCHITECTURE.md §4`) |
| **Leaderboard correctness under load** | N/A — endpoint existed but with no schema behind it | Now a cached `score` column + view rather than a live aggregate (`DATABASE_SCHEMA.md §4`) |
| **Password storage** | Unknown/unverified in the legacy backend; the frontend sends plaintext over `POST`, which is expected, but hashing-at-rest was never confirmed in the recovered code | Now explicitly Argon2id, specified in `ADR-011` |
| **Soft-delete / audit trail for admin actions** | Legacy `DELETE /api/users/:id` was a hard, unauthenticated delete | Now soft-delete (`deleted_at`) with cascade-revoke of sessions, admin-only |
| **Server-side code grading** | Never existed; `Challenges.jsx` submission flow only ever stored pasted code for a human to review | **Still does not exist and is explicitly out of scope here** — this doc set builds the human-review workflow only. Automated/sandboxed grading remains a distinct, higher-risk future ADR (`SEC-012`), not silently assumed as "done" by building the rest of Phase 7. |
| **Rate limiting / brute-force protection** | Did not exist anywhere in the legacy backend | Auth-specific and general rate limiters are implemented and covered by backend tests; production operational controls remain unverified |
| **Request validation** | Legacy routes read `req.body` directly with no schema validation | Now `NFR-B01`, enforced via the `validate.js` middleware + Zod schemas |

### Remaining work and explicit deferrals
1. **PostgreSQL-backed integration verification** — the backend suite passes against disposable `codenlearn_test`; keep CI configured for a disposable database and never use production or an unknown database.
2. **Cloud synchronization release review** — the versioned snapshot schema, migration, API, frontend, and database-backed integration coverage are implemented and verified. Verify retention and provider backup policies before production use.
3. **Server-side sandboxed code execution** — deferred to a dedicated future security design/ADR (`SEC-012`); the current backend stores submitted code for human review only and never executes it.
4. **Account recovery (password reset)** — not included in `FR-033`–`FR-044`; specify email delivery and reset-token handling before implementation.
5. **Deployment provisioning** — no hosting or managed PostgreSQL account has been created; §7 remains a non-binding recommendation.
6. **Signup password policy** — the current backend requires 10–128 characters with at least one letter and number; owner confirmation remains outstanding.

## References
- [BACKEND_ARCHITECTURE.md](BACKEND_ARCHITECTURE.md)
- [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md)
- [FUNCTIONAL_REQUIREMENTS.md](FUNCTIONAL_REQUIREMENTS.md) (`FR-030`–`FR-032`)
- [SECURITY_REQUIREMENTS.md](SECURITY_REQUIREMENTS.md) (`SEC-011`, `SEC-012`)
- [../architecture/API_INTEGRATION.md](../architecture/API_INTEGRATION.md)
