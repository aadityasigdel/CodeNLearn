# API Integration Architecture

Documents the legacy frontend API calls in `CodeNLearn`, findings from the recovered `BackEndCodeNLearn`, and the deferred Phase 7 (`R6`) integration boundary ([ADR-002](ADR/ADR-002-backend-deferral.md), [ADR-010](ADR/ADR-010-future-backend-integration.md)).

---

## 1. Legacy Frontend API Surface (`CodeNLearn` at `ec18826`)

Static inspection of `src/` verified the following hardcoded endpoints:

| Endpoint Used in `src/` | Method | Caller File(s) | Auth Sent Currently |
|---|---|---|---|
| `http://localhost:5000/api/signup` | `POST` | `src/SignUp.jsx:26` (`axios`) | None |
| `http://localhost:5000/api/login` | `POST` | `src/Login.jsx:21` | None |
| `http://localhost:5000/api/user/profile` | `GET` | `src/Profile.jsx:27` | `Bearer ${token}` |
| `http://localhost:5000/api/user/edit` | `PUT` | `src/Profile.jsx:61` | `Bearer ${token}` |
| `http://localhost:5000/api/challenges` | `GET`, `POST` | `src/Challenges.jsx:22`, `src/Admin/ChallangesAd.jsx:27,82` | None |
| `http://localhost:5000/api/challenges/:id` | `PUT`, `DELETE` | `src/Admin/ChallangesAd.jsx:81,116` | None |
| `http://localhost:5000/api/completed-challenges` | `GET` | `src/Challenges.jsx:23` | `Bearer ${localStorage.getItem("token")}` (sends `Bearer null` if absent) |
| `http://localhost:5000/api/challenges/:id/submit` | `POST` | `src/Challenges.jsx:76` | `Bearer ${token}` |
| `http://localhost:5000/api/leaderboard` | `GET` | `src/Leaderboard.jsx:15` | None |
| `http://localhost:5000/api/users` | `GET` | `src/Admin/manageUser.jsx:16` | None |
| `http://localhost:5000/api/users/:id` | `DELETE` | `src/Admin/manageUser.jsx:33` | None |
| `http://localhost:5000/api/admin/submissions` | `GET` | `src/Admin/SubmissionsReview.jsx:15` | None |
| `/api/admin/submissions` *(relative, broken)* | `GET`, `POST` | `src/Admin/ChallangesAd.jsx:31,133,143` | None |
| `http://localhost:5000/api/admin/submissions/:id/review` | `POST` | `src/Admin/SubmissionsReview.jsx:48` | `credentials: "include"` |

---

## 2. Recovered Backend Findings (`CourseWork\Syp\BackEndCodeNLearn`)

Inspection of `D:\drive\OneDrive\Desktop\CourseWork\Syp\BackEndCodeNLearn\Server.js` (519 lines, Express `4.21.2` + `pg 8.13.3`) confirmed why it **must remain deferred and not be reused as-is**:
1. **No Database Schema Bundled:** Queries assume tables `users`, `challenges`, and `user_challenges`, with no SQL migration files or seed scripts in the folder.
2. **Missing Endpoint:** `GET /api/completed-challenges` (called by `Challenges.jsx:23`) does not exist in `Server.js`.
3. **Critical Auth/AuthZ Gaps:** Challenge CRUD (`/api/challenges*`), user list/delete (`/api/users*`), `/api/admin/submissions`, and `/api/admin/submissions/:id/review` have **no JWT verification or admin role middleware**.
4. **Hardcoded Credentials (Redacted):** `Server.js:17-25` embeds hardcoded PostgreSQL connection credentials and a placeholder JWT secret directly in source.
5. **Auth Mechanism Mismatch:** `/api/login` returns a Bearer JWT (`Server.js:86`), whereas `SubmissionsReview.jsx:58` uses `credentials: "include"` (expecting cookies), and `Server.js` sets no cookies.

---

## 3. R1–R5 (Phases 1–6) API Boundary Strategy

- `src/services/apiConfig.js` reads `import.meta.env.VITE_API_URL`; when it is unset, the app stays in standalone mode and backend-dependent pages make no API calls.
- The R6 implementation uses the shared `apiClient.js` and the Phase 7 backend for auth and resource APIs. Connected-mode screens check `isBackendConfigured()` before issuing requests.

### Local development connection

The backend and Vite frontend load separate environment files. To connect the frontend to the local backend, create `./.env.development.local` at the repository root with:

```env
VITE_API_URL=http://localhost:4000
```

This local file is Git-ignored. Restart the Vite dev server after changing it. The API server separately loads `server/.env`.

**Current implementation status:** The Phase 7 `server/` source includes auth, profile, user management, challenge CRUD, human-reviewed submissions, and leaderboard routes; matching frontend screens use the shared API client. Access tokens stay in memory and refresh tokens use an HttpOnly cookie. Frontend tests/build, backend unit/integration tests (`8` files / `93` tests), Prisma schema validation, and server JavaScript syntax checks pass. All six Prisma migrations and PostgreSQL-backed tests have been verified against the disposable `codenlearn_test` database. Do not point tests at production or an unknown database. The replacement API contract is specified in [BACKEND_ARCHITECTURE.md §4](BACKEND_ARCHITECTURE.md#4-api-contract-replaces-the-legacy-surface-in-api_integrationmd-1), the current schema in [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md), and the remaining release gates in [BACKEND_REQUIREMENTS.md §3](../requirements/BACKEND_REQUIREMENTS.md#3-gap-analysis--what-is-missing-explicit-answer).

Optional Study Space cloud synchronization is implemented through authenticated `GET`, `PUT`, and `DELETE /api/study-space` routes, strict payload validation, a versioned per-user snapshot, and optimistic concurrency. The frontend requires explicit opt-in and offers restore, upload, merge, and conflict-resolution choices. Its migrations and PostgreSQL-backed route tests pass against the disposable test database; see [CLOUD_SYNC_DESIGN.md](CLOUD_SYNC_DESIGN.md). Automated server-side grading is deferred and is not included in this API.

### API route versioning

The Phase 7 server exposes the current contract under both `/api/*` and `/api/v1/*`. The unversioned routes remain for backward compatibility with the existing frontend. New consumers should use `/api/v1/*` so future breaking response changes can be introduced without silently changing the legacy contract.
# OpenAPI contract

The machine-readable API contract is maintained at [`docs/api/openapi.yaml`](../api/openapi.yaml). It documents the supported `/api/v1` surface; `/api` remains a backward-compatible alias. Update the contract in the same batch as route or schema changes.
