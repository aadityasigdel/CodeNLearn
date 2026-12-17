# ARCHITECTURE.md — System Architecture

This document is the authoritative high-level technical architecture for **Code N Learn**. It clearly distinguishes **Current Architecture** (verified at `ec18826`) from **Target Architecture** (planned across Phases 1–7).

---

## 1. Architecture Overview

Code N Learn is a **frontend-first, local-first** modular learning platform built on **React 18 + JavaScript/JSX + Vite 5 + Tailwind CSS 3 + React Router 7**. Phases 1–6 remain the local-first core; the optional Phase 7 backend and frontend integration are implemented, and PostgreSQL route tests have passed against a disposable test database. Operational release gates remain pending.

- **Current State:** Modular local-first React SPA with data-driven courses, challenges, and nine interview tracks; local Study Space schema v2; browser-worker coding practice; search, spaced review, readiness, and timed mock interviews. Optional Phase 7 auth/resource/cloud-sync APIs and frontend integration are implemented; all six Prisma migrations and the PostgreSQL-backed route suite are verified against disposable `codenlearn_test`. Server-side code grading remains deferred.
- **Target State:** Preserve the frontend-first static deployment and the boundaries separating **Presentation (UI)**, **Structured Content**, **Local Persistence**, and **Worker-Based Code Execution**; complete the **Optional Phase 7 API Boundary** only with approved backend and database operations.

---

## 2. Current vs. Target Architecture

| Concern | Current Implementation (Phases 1–6) | Phase 7 Target |
|---|---|---|
| **Runtime Topology** | Static React SPA; standalone mode does not call an absent backend | Optional Phase 7 REST API with a trusted database boundary |
| **Source Organization** | Data-driven `src/data/` modules; shared components; dedicated practice, interview, and Study Space pages/services | Auth and resource routes plus corresponding frontend integration are implemented; database-backed verification remains |
| **Routing** | Shared layout, 404, lazy practice/interview routes, and standalone notices for deferred API features | Authenticated routes only where the server enforces authorization |
| **Educational Content** | Versioned course, challenge, and interview modules validated in tests/build ([CONTENT_ARCHITECTURE.md](docs/architecture/CONTENT_ARCHITECTURE.md)) | Continue adding validated content without coupling it to UI |
| **Persistence** | Version-2 payload in the stable `cnl:v1:*` namespace, with migration and validated JSON export/import ([DATA_AND_STORAGE.md](docs/architecture/DATA_AND_STORAGE.md)) | Optional opt-in versioned snapshot sync preserves local-first data and uses explicit conflict resolution |
| **Code Practice** | CodeMirror 6 and isolated-origin worker runners for JS, Python, and TypeScript; visible tests only ([CODING_EXECUTION_ARCHITECTURE.md](docs/architecture/CODING_EXECUTION_ARCHITECTURE.md)) | Trusted server grading remains separate and is not implied by browser tests |
| **Error Handling** | Error boundary, status banners, schema validation, and local standalone fallbacks | API errors and server-side role checks are implemented; operational deployment/observability is not verified |
| **Auth / Admin** | Standalone mode remains backend-free; connected auth uses an in-memory access token and HttpOnly refresh cookie | Auth, profile, admin user/challenge, submission review, leaderboard, and Study Space snapshot routes are implemented; backend integration tests pass against the disposable test database; deployment is not verified |

---

## 3. System Boundaries & Data Flow (Target)

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                        Browser Main Thread (UI)                         │
│  React 18 + React Router v7 (<Outlet> Layouts + ErrorBoundary/Suspense) │
│   ├── Public / Catalog   (Landing, Home, Search)                        │
│   ├── Learning Academy   (LessonRenderer + CodeBlock + QuizRunner)      │
│   ├── Interview Academy  (9 Tracks: Theory + Q&A + Active Recall)       │
│   ├── Coding Practice    (CodeMirror 6 + Test Results + Attempt Hist.)  │
│   └── My Study Space     (Progress, Notes, Bookmarks, Export/Import,    │
│                            Search, Review Queue, Mock History)           │
└───────────┬──────────────────────────┬──────────────────────┬───────────┘
            │ Read-only Static Data    │ Versioned JSON       │ postMessage()
            ▼                          ▼                      ▼
┌───────────────────────┐  ┌──────────────────────┐  ┌────────────────────┐
│  Structured Content   │  │  Persistence Adapter │  │ Web Worker Runners │
│  (Courses, Challenges,│  │  (localStorage v2;   │  │ - JS Worker (4A)   │
│   9 Interview Tracks) │  │   IndexedDB-ready)   │  │ - Pyodide (4B)     │
└───────────────────────┘  └──────────────────────┘  │ - TS Transpiler(4C)│
                                                     └────────────────────┘
            ──────────────────────────────────────────────────
            Phase 7 Optional Boundary (Deferred)
            └── REST API Client (VITE_API_URL) ──► Backend + PostgreSQL
```

---

## 4. Major Modules & Component Responsibilities

### Existing Modules (`src/`)
- `src/main.jsx` & `src/App.jsx`: Entry point (`StrictMode`) and top-level `BrowserRouter` routes (`/`, `/home`, `/challenges`, `/leaderboard`, `/profile`, `/login`, `/signup`, `/admin/*`, `/python/*`).
- `src/Navigation.jsx`: Responsive top header linking `/home`, `/challenges`, `/leaderboard`, `/profile` (currently omits `/python/*`).
- `src/Landing.jsx` & `src/Home.jsx`: Public landing page and learner hub.
- `src/Python/*`: `Python.jsx` route shell, `pyNav.jsx` sidebar, 6 lesson components (`PythonIntro`, `PyLesson1`–`5`), 3 implemented quizzes (`PythonIntroQuiz`, `PyLesson1Quiz`, `PyLesson2Quiz`), and 3 empty stubs (`PyLesson3Quiz`–`5Quiz`).
- `src/Challenges.jsx`, `src/Leaderboard.jsx`, `src/Profile.jsx`, `src/Login.jsx`, `src/SignUp.jsx`: connected-mode API views backed by the shared API client; standalone mode remains available.
- `src/Admin/*`: admin routes use backend APIs for challenge/user management and human submission review; authorization is enforced by the server, not the UI.

### Implemented Modules (Phases 2–6)
- **Layouts & Error Boundaries (Phases 1–2):** `<AppLayout>`, `<ErrorBoundary>`, `<StatusBanner>`, `<NotFound>`.
- **Services (Phase 2):** `storage.js` (schema-v2 persistence + export/import), `apiConfig.js` (explicit backend toggle).
- **Learning Engine (Phase 3):** `<LessonRenderer>`, `<CodeBlock>`, `<QuizRunner>`.
- **Execution Engine (Phase 4):** shared execution contract, JavaScript/Python/TypeScript worker runners, and challenge UI.
- **Interview & Intelligence (Phases 5–6):** Nine track viewers and assessments, local notes/bookmarks/progress, cross-content search, active recall, spaced-review scheduling, readiness/recommendations, and timed mock interviews.
- **Phase 7:** Backend auth/resource/cloud-sync APIs and frontend integration are implemented. All six Prisma migrations and PostgreSQL-backed route tests are verified against the disposable `codenlearn_test` database. Automated server grading is deferred.

---

## 5. Routing Strategy

- **Current:** `react-router-dom` `^7.4.0` used in declarative **Library Mode** (`<BrowserRouter>`, `<Routes>`, `<Route>`).
- **Target (R1 → Phase 4):**
  - Retain React Router v7 Library Mode ([React Router Routing Docs](https://reactrouter.com/start/library/routing), checked `2026-12-01`).
  - Use layout routes with `<Outlet />` for shared chrome (navbar, course sidebars) rather than repeating `<Navigation />` inside every page component.
  - Add index routes for `/python` and `/admin`, and a wildcard `*` 404 route.
  - Wrap heavy future modules (Coding Practice editor + Pyodide runner, Interview tracks) in `React.lazy()` + `<Suspense>` **inside** a class-based `<ErrorBoundary>` so chunk-load failures recover cleanly ([React `lazy` Docs](https://react.dev/reference/react/lazy), checked `2026-12-01`).

---

## 6. State, Content, Persistence & Execution Boundaries

1. **State Management:** React local state + lightweight React Context (`ProgressContext` / `StudySpaceContext`) in Phases 2–3. External state libraries (Redux, Zustand) are intentionally excluded unless proven necessary later.
2. **Content Architecture:** All lessons, quizzes, challenges, and interview Q&As live in structured data modules with immutable IDs and schema validation ([docs/architecture/CONTENT_ARCHITECTURE.md](docs/architecture/CONTENT_ARCHITECTURE.md)).
3. **Persistence Architecture:** Versioned `localStorage` (`cnl:v1:*`) behind an async-capable adapter interface so migration to IndexedDB is non-breaking if data volume grows ([docs/architecture/DATA_AND_STORAGE.md](docs/architecture/DATA_AND_STORAGE.md), [ADR-005](docs/architecture/ADR/ADR-005-local-persistence-strategy.md)).
4. **API Integration Boundary:** Isolated in `apiConfig.js` / future `apiClient.js`; defaults to disabled in standalone mode so missing backends never trigger broken UX ([docs/architecture/API_INTEGRATION.md](docs/architecture/API_INTEGRATION.md)).
5. **Coding Execution Boundary:** All user code runs inside isolated Web Workers implementing a common request/result/cancel contract; visible tests only; explicit UI warning that client-side workers are **not** a secure grading sandbox ([docs/architecture/CODING_EXECUTION_ARCHITECTURE.md](docs/architecture/CODING_EXECUTION_ARCHITECTURE.md)).

---

## 7. Known Architectural Constraints & Technical Debt

- **Constraints:** JavaScript/JSX application baseline (`TC-01` / [ADR-001](docs/architecture/ADR/ADR-001-retain-react18-javascript-jsx.md)); no backend in frontend-first releases `R1–R5` (`PR-01`, `PR-11` / [ADR-002](docs/architecture/ADR/ADR-002-backend-deferral.md)); single-repo static deployability ([ADR-009](docs/architecture/ADR/ADR-009-static-hosting-strategy.md)). *(ADR-009 is accepted for the static GitHub Pages frontend; other ADR statuses remain as recorded in their files.)*
- **Detailed Debt & Supporting Architecture Docs:**
  - [docs/architecture/SYSTEM_OVERVIEW.md](docs/architecture/SYSTEM_OVERVIEW.md)
  - [docs/architecture/FRONTEND_ARCHITECTURE.md](docs/architecture/FRONTEND_ARCHITECTURE.md)
  - [docs/quality/TECHNICAL_DEBT.md](docs/quality/TECHNICAL_DEBT.md)
  - [docs/quality/KNOWN_ISSUES.md](docs/quality/KNOWN_ISSUES.md)
