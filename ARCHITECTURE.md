# ARCHITECTURE.md — System Architecture

This document is the authoritative high-level technical architecture for **Code N Learn**. It clearly distinguishes **Current Architecture** (verified at `ec18826`) from **Target Architecture** (planned across Phases 1–7).

---

## 1. Architecture Overview

Code N Learn is transitioning from a broken, tightly coupled second-year academic React SPA (`ec18826`) into a **frontend-first, local-first** modular learning platform built on **React 18 + JavaScript/JSX + Vite 5 + Tailwind CSS 3 + React Router 7**.

- **Current State:** Single-tier React SPA with hardcoded `http://localhost:5000/api/*` calls, hardcoded JSX lessons/quizzes, zero automated tests, and `57` baseline ESLint errors (plus misleadingly indented `)}` closing syntax in `src/Admin/ChallangesAd.jsx:323`, though `vite build` compiled).
- **Target State:** Static SPA deployed on static hosting with clear boundaries separating **Presentation (UI)**, **Structured Content**, **Local Persistence (`localStorage` v1)**, **Pluggable Worker-Based Code Execution**, and an **Optional Phase 7 API Boundary**.

---

## 2. Current vs. Target Architecture

| Concern | Current Architecture (`ec18826` Verified) | Target Architecture (Phases 1–7 Planned) |
|---|---|---|
| **Runtime Topology** | React SPA calling missing `http://localhost:5000` API | Standalone static SPA; optional Phase 7 REST API |
| **Source Organization** | Flat `src/*.jsx` + `src/Python/*` + `src/Admin/*` | Incremental R1 foundations first; feature modules added as consumers exist |
| **Routing** | `BrowserRouter` in `src/App.jsx`, nested `<Routes>` without index or 404 routes | Shared layout routes (`<Outlet>`), index routes, 404 fallback, lazy-loaded heavy routes |
| **Educational Content** | Hardcoded prose & quiz arrays inside JSX components | Versioned JSON/JS content modules validated at test/build time ([CONTENT_ARCHITECTURE.md](docs/architecture/CONTENT_ARCHITECTURE.md)) |
| **Persistence** | `localStorage.getItem("token")` + global `"quizCompleted"`/`"score"` in `PyLesson1Quiz.jsx` | Versioned `cnl:v1:*` storage adapter with JSON export/import ([DATA_AND_STORAGE.md](docs/architecture/DATA_AND_STORAGE.md)) |
| **Code Practice** | Plain `<textarea>` submitting to missing API (`Challenges.jsx`) | CodeMirror 6 + unified worker execution adapter (JS → Python/Pyodide → TS) ([CODING_EXECUTION_ARCHITECTURE.md](docs/architecture/CODING_EXECUTION_ARCHITECTURE.md)) |
| **Error Handling** | Unhandled nulls, `window.alert()`, `window.location.reload()` | React `ErrorBoundary` around `Suspense`/routes + inline/accessible status banners |
| **Auth / Admin** | Unprotected `/admin/*`, mixed Bearer JWT & `credentials: "include"` | Backend features explicitly disabled/deferred until Phase 7 trusted server |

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
│   └── My Study Space     (Progress, Notes, Bookmarks, Export/Import)    │
└───────────┬──────────────────────────┬──────────────────────┬───────────┘
            │ Read-only Static Data    │ Versioned JSON       │ postMessage()
            ▼                          ▼                      ▼
┌───────────────────────┐  ┌──────────────────────┐  ┌────────────────────┐
│  Structured Content   │  │  Persistence Adapter │  │ Web Worker Runners │
│  (Courses, Quizzes,   │  │  (localStorage v1;   │  │ - JS Worker (4A)   │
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
- `src/Challenges.jsx`, `src/Leaderboard.jsx`, `src/Profile.jsx`, `src/Login.jsx`, `src/SignUp.jsx`: API-dependent legacy screens calling `http://localhost:5000`.
- `src/Admin/*`: `admin.jsx`, `AdminNav.jsx`, `ChallangesAd.jsx` (misleading closing indentation cleaned in B1a; dead submissions code remains), `manageUser.jsx`, `SubmissionsReview.jsx`.

### Planned Target Modules (Phases 2–6)
- **Layouts & Error Boundaries (`Phase 1–2`):** `<AppLayout>`, `<LearningLayout>`, `<ErrorBoundary>`, `<StatusBanner>`, `<NotFound>`.
- **Services (`Phase 2`):** `storage.js` (versioned persistence + export/import), `apiConfig.js` (explicit backend toggle).
- **Learning Engine (`Phase 3`):** `<LessonRenderer>`, `<CodeBlock>`, `<QuizRunner>`.
- **Execution Engine (`Phase 4`):** `executionContract.js`, `jsWorkerAdapter.js`, `pyodideWorkerAdapter.js`, `tsTranspilerAdapter.js`.
- **Interview & Intelligence (`Phase 5–6`):** Track viewers, Q&A flashcard engine, client-side search index, SM-2-style spaced repetition scheduler, timed mock simulator.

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

- **Constraints:** JavaScript/JSX application baseline (`TC-01` / [ADR-001](docs/architecture/ADR/ADR-001-retain-react18-javascript-jsx.md)); no backend in frontend-first releases `R1–R5` (`PR-01`, `PR-11` / [ADR-002](docs/architecture/ADR/ADR-002-backend-deferral.md)); single-repo static deployability ([ADR-009](docs/architecture/ADR/ADR-009-static-hosting-strategy.md)). *(Note: `ADR-001`–`ADR-010` are currently `Proposed — Pending Owner Confirmation`.)*
- **Detailed Debt & Supporting Architecture Docs:**
  - [docs/architecture/SYSTEM_OVERVIEW.md](docs/architecture/SYSTEM_OVERVIEW.md)
  - [docs/architecture/FRONTEND_ARCHITECTURE.md](docs/architecture/FRONTEND_ARCHITECTURE.md)
  - [docs/quality/TECHNICAL_DEBT.md](docs/quality/TECHNICAL_DEBT.md)
  - [docs/quality/KNOWN_ISSUES.md](docs/quality/KNOWN_ISSUES.md)
