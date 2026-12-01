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

- Introduce `src/services/apiConfig.js` reading `import.meta.env.VITE_API_URL` (empty/disabled by default).
- In **frontend-first releases R1–R5 (Phases 1–6)**, backend-dependent pages (`Login`, `SignUp`, `Profile`, `Leaderboard`, `Admin`) check `isBackendConfigured()` before issuing network calls and render a clear "Deferred Feature / Standalone Mode" UI state instead of failing `localhost:5000` fetches.
- In **R6 (Phase 7 — Public Expansion)**, introduce a unified `apiClient.js` (standardizing on `fetch` with typed error normalization, timeout support, and `HttpOnly` cookie or hardened session auth) backed by a newly designed, security-reviewed backend service ([ADR-010](ADR/ADR-010-future-backend-integration.md)).
