# ROADMAP.md — Approved Modernization Roadmap

This document defines the **approved eight-phase roadmap** for modernizing **Code N Learn** and maps those phases to the **approved six-release train (`R1`–`R6`)**.

> **Governance Rule:** Do not add phases or releases, skip approval gates, or start implementation on a phase without explicit authorization. **R1–R5** (Phases 0–6) are frontend-first, local-first releases; **R6** (Phase 7) is the optional backend/public expansion release.

---

## 1. Roadmap Overview & Release Mapping

| Phase | Phase Name | Release Mapping | Current Status |
|---|---|---|---|
| **Phase 0** | Recovery and Project Baseline | **R1 — Stable Foundation** (Part 1: B0 + Docs) | **Complete** (`backup/legacy-ec18826` + `feat/r1-foundation`, `npm ci`, baseline `lint`/`build` captured) |
| **Phase 1** | Stabilization and Critical Repairs | **R1 — Stable Foundation** (Part 2: B1a, B1b, B1c, B2) | **Complete** (`B1a`, `B1b`, `B2`, `B1c` committed on `feat/r1-foundation`) |
| **Phase 2** | Architecture and Shared Foundations | **R1 — Stable Foundation** (Part 3: B3–B4 + Content Schemas) | **Complete** (`B3`–`B4` closed in R1; content schema + validator completed with R2) |
| **Phase 3** | Learning Academy | **R2 — Learning Academy** | **Complete** (Data-driven Python 6 lessons + 6 quizzes, shared renderers, Study Space, export/import) |
| **Phase 4** | Browser Coding Practice | **R3 — Coding Practice** (4A → 4B → 4C) | **Release gate passed** (unit and Playwright Chromium verification; 17 real-browser tests) |
| **Phase 5** | Interview Academy (9 Tracks) | **R4 — Interview Academy** (5A → 5B → 5C) | **Complete** (editorial structure, authoritative references, accessibility labels, and automated validation verified) |
| **Phase 6** | Learning Intelligence | **R5 — Advanced Learning** | **Complete** (cross-content search, deterministic review queue, readiness signals, recommendations, and mock-interview workflow verified) |
| **Phase 7** | Public Platform Expansion (Optional Backend) | **R6 — Public Expansion** | **Complete for approved scope** (local/CI PostgreSQL, health/readiness, Pages deployment, and browser gates verified; Prisma/security decisions remain) |

*Note: Release **R1 (Stable Foundation)** covers Phases 0–2 (executed as controlled R1 batches **B0 → B1a/B1b/B1c → B2 → B3 → B4**, followed by Phase 2 content schema foundations). Frontend-first/local-first releases are **R1–R5**; **R6** is the optional backend/public expansion release.*

---

## 2. Detailed Phase Specifications

### Phase 0 — Recovery and Project Baseline

- **Goals:** Establish a safe, recoverable repository baseline, audit existing code, inspect recovery copies read-only, and create project documentation & governance.
- **Deliverables:**
  - Read-only repository and dependency audit ([docs/audits/LEGACY_AUDIT.md](docs/audits/LEGACY_AUDIT.md)).
  - Sibling recovery verification (`Code And Learn` and `BackEndCodeNLearn` preserved read-only).
  - Full governance & architecture documentation suite (this milestone).
  - *(Pending approval)* Verified backup tag (`backup/legacy-ec18826`), working branch (`feat/r1-foundation`), `npm ci` install, and baseline `lint`/`build` capture.
- **Entry Criteria:** Read-only access to `CodeNLearn`.
- **Exit Criteria (Gate R1.1):** Owner approves `ec18826` baseline, read-only isolation of sibling folders, package manager choice, backup tag/branch creation, and initial `npm ci` + `lint`/`build` baseline capture.
- **Risks:** Baseline `eslint` / `vite build` output remains unverified until `npm ci` is authorized.

---

### Phase 1 — Stabilization and Critical Repairs

- **Goals:** Resolve compile-breaking errors, broken static assets, invalid CSS, broken routes, and backend-dependent crashes so the frontend builds and runs standalone.
- **Deliverables:**
  - **B1a:** Formatting cleanup in `src/Admin/ChallangesAd.jsx:323` (misleadingly indented `)}` closing `return (` + `function ChallengesAD()`, not a build blocker) + baseline ESLint error resolution (`57` → `0`).
  - **B1b:** Asset path fixes (`Userpic.svg` casing in `Landing.jsx`, ES imports for `Navigation.jsx` logo and `Login`/`SignUp` backgrounds, avatar fallback in `Profile.jsx`, Tailwind spinner in `Challenges.jsx`, `index.html` title).
  - **B1c:** Approved cleanup of tracked `vite.config.js.timestamp-...` and redundant lockfile (`yarn.lock` per `ADR-008`).
  - **B2:** 404 route (`*`), `/python` & `/admin` index routes, fixed Python lesson/quiz transitions, removal of `window.location.reload()` in `PyLesson1Quiz.jsx`, null-safe rendering, and explicit standalone notices on backend-deferred screens (`Login`, `SignUp`, `Profile`, `Challenges`, `Leaderboard`, `Admin`).
- **Dependencies:** Phase 0 exit (Gate R1.1).
- **Exit Criteria:** `npm run lint` passes, `npm run build` succeeds, and all routes smoke-test cleanly in `vite preview` without a backend.
- **Risks:** Prematurely deleting `ChallangesAd.jsx` admin logic before verifying dependencies; mitigated by splitting B1a/B1b/B1c.

---

### Phase 2 — Architecture and Shared Foundations

- **Goals:** Establish clean feature boundaries, reusable layouts/UI, versioned local storage, structured content schemas, and automated testing.
- **Deliverables:**
  - **R1 Foundation Batches (B3–B4):** Minimal shared layouts (`<Outlet>`), `apiConfig.js` env boundary, versioned `localStorage` adapter (`cnl:v1:` + JSON export/import validation), Vitest + React Testing Library + `@testing-library/user-event` setup, initial smoke/unit tests, `ADR-001`–`010` (pending owner confirmation), updated docs. *(Broad folder shuffling deferred until concrete benefit.)*
  - **Phase 2 Completion Scope (Still under R1 — Stable Foundation):** Formal JSON/JS content schemas & build-time validators for courses, quizzes, and interview tracks; React `ErrorBoundary` + `lazy`/`Suspense` boundaries; unified progress store.
- **Dependencies:** Phase 1 complete.
- **Exit Criteria:** `npm test`, `npm run lint`, and `npm run build` pass; storage export/import round-trip tests pass; content schema validator rejects malformed items.
- **Risks:** Over-engineering generic abstractions before consumers exist.

---

### Phase 3 — Learning Academy

- **Goals:** Deliver a complete, data-driven Learning Academy starting with the repaired and completed Python curriculum.
- **Deliverables:**
  - Reusable `<LessonRenderer>`, `<CodeBlock>` (syntax-highlighted + copyable), and shared `<QuizRunner>` components.
  - Python curriculum (Intro + Lessons 1–5 + all 6 quizzes) migrated into structured data with learning objectives, prerequisites, and stable IDs (`py-intro`, `py-01`..`py-05`).
  - Explicit reconciliation review of `CourseWork\Syp\Code And Learn` uncommitted Quizzes 3–5 vs. fresh authoring.
  - Responsive collapsible course sidebar, per-lesson completion tracking, personal notes, bookmarks, and **My Study Space** JSON export/import UI.
- **Dependencies:** Phase 2 content schemas & storage foundation.
- **Exit Criteria:** All 6 Python lessons and 6 quizzes complete with persistent progress, notes, and bookmarks across browser reloads; WCAG 2.2 AA baseline checks pass.
- **Risks:** Inconsistent lesson quality or lost local progress without schema migration tests.

---

### Phase 4 — Browser Coding Practice

- **Goals:** Build an interactive in-browser coding practice workspace implementing a common pluggable language execution contract.
- **Deliverables:**
  - Shared execution contract (`run`, `cancel`, timeout, stdout/stderr, test results, status).
  - CodeMirror 6 editor integration (with `EditorView.contentAttributes` ARIA labeling) + starter code, hints, explanations, reset, and attempt history.
  - **Milestone 4A — JavaScript Runner:** Dedicated Web Worker execution, visible automated test harness, timeout termination, and cancellation.
  - **Milestone 4B — Python Runner:** Lazy-loaded Pyodide Web Worker, memory/execution limits, `worker.terminate()` hard timeout + optional `SharedArrayBuffer` interrupt support, cached runtime UX.
  - **Milestone 4C — TypeScript Runner (Later):** Browser transpilation (`esbuild-wasm` or `ts.transpileModule`) feeding the controlled JS worker runner.
- **Dependencies:** Phase 2–3 foundations; Phase 4A precedes 4B, which precedes 4C.
- **Exit Criteria:** Users can solve, run, cancel, and test JS and Python challenges in-browser with accurate expected-vs-actual output, zero UI freezes on infinite loops, and clear notice that browser tests are visible/inspectable.
- **Risks:** Main-thread UI freeze, Web Worker memory bloat (Pyodide 2 GB Wasm cap), cold-start payload size (~10+ MB), and confusing Worker isolation with OS-level security.

---

### Phase 5 — Interview Academy (9 Tracks)

- **Goals:** Launch structured theoretical knowledge, interview Q&As, model answers, follow-up questions, and track assessments across all nine approved domains.
- **Staged Milestones:**
  - **Phase 5A (Frontend & Core Web):** JavaScript, TypeScript, React.
  - **Phase 5B (Backend & Data):** Node.js and Express, HTTP and REST, Databases, Backend Security.
  - **Phase 5C (Infrastructure & Architecture):** Git and DevOps, System Design.
- **Deliverables:** Track catalog, concept guides, filterable Q&A cards (hidden/revealable model answers + follow-ups), practical code examples, track quizzes, and readiness progress per track.
- **Implementation:** Nine versioned tracks are registered in `src/data/interviews/`; build-time validation covers schema version, IDs, authoritative HTTPS sources, guide/Q&A/assessment completeness, and assessment answer bounds. `/interview` supports keyword/difficulty discovery, per-track Q&A filtering, notes, bookmarks, persistent assessments, and readiness signals.
- **Dependencies:** Phase 2 content/storage architecture & Phase 3 shared learning components.
- **Exit Criteria:** All 9 tracks pass [docs/quality/CONTENT_QUALITY_STANDARD.md](docs/quality/CONTENT_QUALITY_STANDARD.md) review; progress & saved questions persist locally. Automated content validation, persistence tests, and the Phase 5 editorial regression assertion pass.
- **Risks:** Authoring bottleneck across 9 technical domains; mitigated by strict 5A → 5B → 5C staging.

---

### Phase 6 — Learning Intelligence

- **Goals:** Help learners retain knowledge, identify weak areas, and simulate interviews efficiently.
- **Deliverables:** Client-side search across lessons, coding challenges, and interview questions; flashcard & active-recall mode; confidence self-rating; deterministic spaced-repetition review queue; weak-topic/readiness signals; timed mock interview setup (one or more tracks, count, duration), automatic timeout/manual finish, answer review, and personalized recommendations.
- **Dependencies:** Phase 3–5 content volume and local attempt history.
- **Implementation:** Search, learning analytics, review schedules, and mock-interview history are local-first and offline-capable. The Study Space schema is now version 2; version 1 backups migrate with empty defaults for the new fields.
- **Exit Criteria:** Search spans all current indexed lessons/challenges/interview questions; interval calculations and queue ordering are unit-tested; mock timeout, selected duration, attempted/unattempted counts, revealed answers, and readiness/recommendation outcomes are tested.
- **Risks:** `localStorage` ~5 MB quota pressure if attempt history grows large; triggers IndexedDB adapter evaluation (`ADR-005`).

---

### Phase 7 — Public Platform Expansion (Optional Backend)

- **Status Update:** The `server/` source includes auth, profile, challenge, submission/review, leaderboard, user-management, and opt-in Study Space snapshot-sync APIs, with matching frontend integration. The cloud-sync schema, migration, strict payload validation, optimistic concurrency, consent, and conflict resolution are implemented. Frontend tests pass (`23` files / `134` tests); backend integration and unit tests pass locally against disposable `codenlearn_test` (`9` files / `96` tests); no production database or backend deployment was used.
- **Goals:** Add optional multi-user, cloud-sync, and authoritative assessment features only when product demand justifies backend operations.
- **Deliverables (subject to scope reconciliation below):**
  - Re-evaluated or rebuilt backend API + PostgreSQL schema (never reusing insecure patterns from legacy `BackEndCodeNLearn/Server.js` as-is).
  - Secure authentication & RBAC authorization (`HttpOnly` cookies or hardened token flow), account recovery & deletion.
  - Optional, explicit cloud sync for Study Space using versioned snapshots and conflict-aware reconciliation (implemented; migrations and backend tests verified against disposable test DB).
  - Admin content management & submission review UI.
  - Authoritative server-side code grading (isolated containers/sandboxes) & shared leaderboards.
- **Dependencies:** Phases 1–6 stable; explicit product & security architecture approval for backend hosting/DB ops.
- **Exit Criteria:** For the approved backend scope, API integration/security tests pass and every administrative mutation is enforced by server-side authentication and authorization. Automated server-side code grading is explicitly excluded by [docs/architecture/BACKEND_ARCHITECTURE.md](docs/architecture/BACKEND_ARCHITECTURE.md) and requires a separate security design/ADR before implementation.
- **Risks:** Operational cost, database migrations, and remote code execution (RCE) risks in server-side grading.
- **Remaining Release Gates:** Complete the security review and verify provider privacy controls before release. Automated server-side grading is deferred pending a dedicated security design/ADR. Account recovery, backend/database production hosting, and Prisma audit remediation remain outside the current authorization.

### Current verified release-gate state

- Frontend unit tests, lint, content validation, production build, Pages-style build, and Chromium browser tests pass locally.
- Backend unit tests, Prisma 7.10.1 client generation, API health/readiness tests, request-ID tests, and schema validation pass locally.
- CI workflows provision disposable PostgreSQL, run backend integration tests, probe `/health` and `/ready`, run frontend/browser gates, and block Pages deployment until those jobs pass.
- Merged PR #4 CI confirmation: `build`, `browser`, and `backend` jobs completed successfully for commit `ef8af3495375592e086f90f4a04fc0894f7498f3`.
- GitHub Pages deployment run #13 completed successfully for merge commit `2876cbed8834d79fc826b75dc0636efdc553d954`; `build`, `backend`, `browser`, and `deploy` jobs all passed.
- Remaining items requiring external execution or owner decision are recorded in [ENGINEERING_REMEDIATION_TRACKER.md](quality/ENGINEERING_REMEDIATION_TRACKER.md).

### Portfolio backend expansion

Milestone A is implemented: server-managed courses, ordered modules/lessons, publication status, instructor/admin course creation, learner enrollment, and ownership-safe enrollment listing. Milestone B is implemented: multiple-choice assessments, retry-limited attempts, answer submission, scoring, pass/fail results, history, and ownership checks. Milestone C is implemented: server-side lesson completion, activity history, assessment/challenge aggregation, and learner learning-summary API. Milestone D is implemented: instructor role, course ownership, draft editing, publish validation, and immutable course versions. Isolated code execution remains a separate security-reviewed project.

The secure execution design gate is complete: [ADR-012](docs/architecture/ADR/ADR-012-secure-code-execution-worker.md) and the repository-grounded [threat model](docs/security/CODE_EXECUTION_THREAT_MODEL.md) define authenticated JavaScript-only execution, queue/worker boundaries, isolation controls, abuse limits, and non-goals. Worker implementation begins only after these controls are testable.

Execution job contract is implemented: authenticated learners can enqueue JavaScript jobs and read only their own bounded job metadata/results. Jobs remain queued until the isolated worker is implemented; the API does not execute source code.

The worker security harness is now present: fixed execution policy, fail-closed job claiming, worker container image, and policy regression tests. The worker intentionally marks jobs as sandbox-not-configured until a verified rootless/no-network executor is available; this is a safety gate, not a completed grading implementation.

Frontend integration and database-backed verification are implemented: connected JavaScript Practice can submit jobs, poll queued/running state, and display bounded terminal results or fail-closed errors. PostgreSQL integration coverage now exercises instructor-owned courses, learner enrollment/progress summaries, assessment scoring/retry limits, execution-job ownership, and migrations 0010–0014.

Production operations artifacts are documented in [docs/operations/PRODUCTION_OPERATIONS.md](docs/operations/PRODUCTION_OPERATIONS.md). Motion lint errors are fixed, external CDN runtime browser checks are opt-in for deterministic CI, and the Prisma 7 toolchain findings are formally accepted pending a compatible atomic Prisma 8 upgrade.

CI now builds both API and worker images, and local Compose defines the API/worker/PostgreSQL/Redis topology with worker hardening. Provider deployment, backup restore, and live alert verification remain external release gates.
