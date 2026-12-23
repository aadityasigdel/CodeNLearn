# System Overview

Describes the system context, deployment topology, and runtime modes for **Code N Learn**.

---

## 1. System Context

Code N Learn operates in **Standalone Local-First Mode** across Phases 1–6:
- **Delivery:** Static assets (HTML, JS, CSS, SVG/raster images, structured curriculum JSON, and optional lazy-loaded Wasm bundles for Pyodide) served over HTTPS from static hosting ([ADR-009](ADR/ADR-009-static-hosting-strategy.md)).
- **Execution:** Entirely client-side inside the user's browser (React UI on the main thread; code practice runners inside Web Workers).
- **Persistence:** Browser `localStorage` (`cnl:v1:*`) with explicit JSON export/import backup.
- **Learning intelligence:** Search spans the current course, practice challenges, and interview bank. Interview recall ratings, spaced-review intervals, readiness signals, recommendations, and timed mock summaries are calculated and saved locally.
- **External Network Calls:** None required for core learning, quizzes, or interview prep. Optional CDN fetch only when Pyodide is lazy-loaded in Phase 4B (unless self-hosted).

---

## 2. Operating Modes

| Mode | Trigger | Behavior | Phases |
|---|---|---|---|
| **Standalone Mode (Default)** | `VITE_API_URL` unset or empty | Learning Academy, Interview Academy, Coding Practice, and My Study Space (including search, recall reviews, and timed mocks) run fully locally; legacy API views (`Login`, `SignUp`, `Profile`, `Leaderboard`, `Admin`) show clear "Deferred Feature / Backend Unavailable" states instead of failing network calls. | Phases 1–6 |
| **Connected Mode (Implemented; operational verification pending)** | `VITE_API_URL` configured + Phase 7 backend available | Enables accounts, profile/challenge APIs, human submission review, shared leaderboards, admin management, and opt-in versioned Study Space sync. PostgreSQL integration runs in CI against a disposable database; production hosting/provider verification remains pending. Automated server-side grading is deferred; the backend does not execute submitted code. | Phase 7 |

---

## 3. Hosting & Deployment Topology (Target)

- **SPA Routing Support:** Static host must serve `index.html` for unknown non-asset paths (SPA fallback) so deep links like `/python/pylesson1` or `/interview/react` resolve cleanly.
- **Security Headers:** Target `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: strict-origin-when-cross-origin`.
- **Cross-Origin Isolation Note:** Cooperative `SharedArrayBuffer` interrupts in Pyodide require `COOP: same-origin` + `COEP: require-corp`; however, hard worker termination (`worker.terminate()`) works without those headers and serves as the universal baseline ([CODING_EXECUTION_ARCHITECTURE.md](CODING_EXECUTION_ARCHITECTURE.md)).
