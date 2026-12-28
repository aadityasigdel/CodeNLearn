# MEMORY.md — Project Living Memory

> **Purpose:** Concise continuity snapshot for human engineers and AI agents. Do **not** duplicate full specs here—link to the authoritative files instead.  
> **Maintenance Rule:** Update this file at the completion of every approved batch or milestone (e.g., Gate R1.1, B1a–B4, Phase 2–7 milestones). Record only verified facts and explicit decision statuses.

---

## 1. Project Identity

- **Product:** Code N Learn (`code-and-learn` in `package.json`)
- **Purpose:** Browser-based, local-first coding education, in-browser coding practice, and technical interview preparation platform (personal study + public access).
- **Primary Repository:** `D:\drive\OneDrive\Documents\Projects\Academic\CodeNLearn`
- **Technology Baseline:** React `^18.3.1`, JavaScript/JSX, Vite `^5.4.1`, Tailwind CSS `^3.4.13`, `react-router-dom` `^7.4.0`, ESLint `^9.9.0`.

---

## 2. Core Constraints & Architectural Decisions

> **Decision Distinction:** `ADR-001`–`ADR-004`, `ADR-007`–`ADR-009` are **Accepted** for the R1 foundation and static frontend deployment. `ADR-005`, `ADR-006`, and `ADR-010` remain **`Proposed`** until their respective phases.

- **Keep React 18 + JavaScript/JSX (`TC-01` / [ADR-001](docs/architecture/ADR/ADR-001-retain-react18-javascript-jsx.md) *Accepted*):** Do **not** migrate the application to TypeScript. TypeScript is planned only as a Coding Practice execution language in Phase 4.
- **Frontend-First / Backend-Deferred (`PR-01`, `PR-02`, `PR-11` / [ADR-002](docs/architecture/ADR/ADR-002-backend-deferral.md), [ADR-003](docs/architecture/ADR/ADR-003-local-first-architecture.md) *Accepted*):** Core features must work without registration or a backend across frontend-first releases **R1–R5** (Phases 0–6).
- **Content Separated from UI (`PR-04` / [ADR-004](docs/architecture/ADR/ADR-004-content-separated-from-ui.md) *Accepted*):** Lessons, quizzes, challenges, and 9 interview tracks must use versioned structured data decoupled from UI components.
- **Testing & Package Manager (`ADR-007`, `ADR-008` *Accepted*):** Standardize on Vitest + RTL (`B3`) and `npm` (`package-lock.json`); remove `yarn.lock` once `B1c` is authorized.
- **Coding Execution Order (`PR-07` / [ADR-006](docs/architecture/ADR/ADR-006-coding-execution-architecture.md) *Proposed*):** JavaScript first → Python second → TypeScript later, proposed via a shared worker-based execution contract. Browser tests are visible/inspectable; authoritative grading belongs to Phase 7 (R6).

---

## 3. Current Repository & Recovery State

- **Git State (`CodeNLearn`):** `main` synced at `6accb6b` with `origin/main`; protected legacy baseline `master` untouched at `ec18826`; active backend master-hardening work is on `feat/backend-master-hardening`. Preserve history.
- **Current Verification:** Frontend tests (`23` files / `137` tests), lint, content/PDF validation (`24` Study Material PDFs), and production build pass; backend unit (`6` files / `24` tests) and full PostgreSQL integration + unit tests (`11` files / `112` tests) + migration `0007_master_indexing_and_audit` pass locally against disposable `codenlearn_test`. Root production audit shows `0` vulnerabilities; server Prisma toolchain still carries `4` upstream high findings pending Prisma 8 alignment. `/profile`, `/challenges`, and `/leaderboard` now render dynamic local progress/mastery data without dead standalone walls, and include a reactive `BackendConnectionCard` runtime API connector alongside Docker/Render/Railway deployment blueprints (`server/Dockerfile`, `render.yaml`, `server/railway.json`).
- **GitHub Pages:** The deployment-fix branch builds/tests/lints the Vite SPA, applies the repository base path, adds an SPA 404 fallback, uploads only `dist/`, and deploys in a separate job. The former Jekyll workflow now validates PRs/manual runs only. Local Pages-style build checks pass; the remote Actions deployment must still be rerun after merge.
- **CI release gates:** Both workflows run frontend tests/lint/build, Chromium Playwright tests, backend PostgreSQL integration tests, and API `/health` plus `/ready` probes. Deployment waits for the build, browser, and backend jobs.
- **Backend maintainability/performance:** Submission resubmission reset behavior uses one shared helper; challenge deletion decrements affected learner scores with a single transactional bulk update.
- Challenge listing preserves its legacy array response and supports optional paginated responses with metadata; integration coverage is queued in the CI PostgreSQL suite.
- Technical-debt register is current: root production audit is clean; four high server Prisma-toolchain findings remain explicitly deferred, and PostgreSQL integration verification is CI-backed because no local PostgreSQL service is available.
- Phase 5 Interview Academy review is complete: all nine tracks satisfy authoritative-source, concept, Q&A, follow-up, assessment, and answer-explanation requirements, with a regression test protecting the catalog minimums.
- Phase 6 Learning Intelligence review is complete: cross-content search, deterministic review scheduling/queueing, readiness scoring, recommendations, and mock-interview summaries are covered by passing regression tests.
- **Source Inventory Verified:** In addition to the shared foundation modules, `src/` includes structured course/interview/practice data, `Interview.jsx`, `Practice.jsx`, `StudySpace.jsx`, interview insight/review services, browser-worker runners, and frontend tests under `src/__tests__/`.
- **Sibling Recovery Reference (`D:\drive\OneDrive\Desktop\CourseWork\Syp\Code And Learn`):** Read-only reference on branch `main` at `ec18826` (remote `https://github.com/aadityasigdel/SYP.git`). Contains uncommitted staged/unstaged changes across 27 files in `src/` (including completed `PyLesson3Quiz.jsx`–`5Quiz.jsx` and a syntax-fixed `ChallangesAd.jsx`). **Must remain untouched; do not copy/cherry-pick without explicit reconciliation approval.**
- **Sibling Recovered Backend (`D:\drive\OneDrive\Desktop\CourseWork\Syp\BackEndCodeNLearn`):** Express `4.21.2` + PostgreSQL `Server.js` (519 lines). Deferred due to missing SQL schema, missing `/api/completed-challenges`, unauthenticated admin endpoints, and hardcoded credentials/placeholder JWT secret (redacted).

---

## 4. Current Phase & Milestone Status

- **Current Phase:** R2–R5 implementations are present; their integrated/editorial release gates remain pending. Phase 7 auth/resource APIs and connected frontend integration are implemented. Opt-in, versioned Study Space cloud sync is implemented across schema/migration, API, and UI; migrations and route integration tests have been verified against the disposable test database, while release gates remain pending. Automated server grading is deferred.
- **Completed:**
  - Full legacy technical audit (`docs/audits/LEGACY_AUDIT.md`) & read-only sibling recovery discovery (`B0`).
  - Repository documentation & governance system (`README.md`, `AGENTS.md`, `ROADMAP.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `SECURITY.md`, `TESTING.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `docs/*`, `ADR-001`–`010`).
  - **R1 (`183a64c`..`536620c`):** Checkpoint `backup/legacy-ec18826`, `feat/r1-foundation`, `package-lock.json` reconciliation, `B1a`–`B4` + `B1c`, `docs/r1-change-report.md`.
  - **R2 (Learning Academy):** Structured `pythonFundamentals.js` (6 lessons + 6 quizzes with reconciled Quizzes 3–5 from `CourseWork\Syp\Code And Learn`), `contentValidator.js` + `prebuild` script, `CodeBlock.jsx`, `LessonRenderer.jsx`, `QuizRunner.jsx`, `StudySpaceContext.jsx`, `StudySpace.jsx` (`/study` notes, bookmarks, progression, JSON export/import UI), `Home.jsx` & `pyNav.jsx` progress integration, and `7` passing test suites (`18/18` tests).
  - **Learning Journey Task 1:** Added the static `functions` topic map and build-time cross-registry validation for lesson, quiz, challenge, interview-concept, and interview-question references. Focused topic tests and the root frontend test suite pass.
  - **Learning Journey Task 3:** Added reusable related-learning links across lesson, challenge, and interview concept/question views, plus URL-selected due recall cards that continue through the normal due queue. No Study Space fields or backend behavior were added. Verification: root frontend tests pass (`23` files / `132` tests), scoped ESLint passes, and production build passes; see [learning-journey plan](docs/superpowers/plans/2026-12-03-learning-journey.md).
  - **Learning Journey Task 4:** Home now presents the service-selected next action with its reason and direct link while preserving course continuation. Study Space shows separate learned, practiced, and recalled evidence per mapped topic, including latest and best challenge outcomes, with related links and no combined mastery score. No persistence or backend behavior was added. Verification: frontend tests pass (`23` files / `132` tests), targeted ESLint passes, and production build passes; see [learning-journey plan](docs/superpowers/plans/2026-12-03-learning-journey.md).
  - **Interview study materials:** Added a Study materials tab now exposing all `24` unique JS/Node/PostgreSQL/backend interview PDFs grouped across 5 sections (`Day 1 · Batch 1–3`, `Foundations & Compendiums`, `Weekly Backend Guides & Labs`); source originals remain archived under `docs/resources/interview/` (the 3 duplicate `*(1).pdf` files are excluded) and static copies live in `public/interview-resources/`.
  - **GitHub Pages PDF links:** Links now include Vite's `BASE_URL`, preventing `/interview-resources/...` 404s and producing `/CodeNLearn/interview-resources/...` on the hosted project site.
  - **R4/R5 implementation:** Added nine schema-validated interview tracks, `/interview` catalog/detail and assessments, local interview progress, cross-content search, recall queue/SRS, readiness/recommendations, and timed multi-track mocks with configurable question count/duration and answer review. Study Space schema v2 adds review schedule and mock history while migrating supported v1 data.
  - **R6 partial implementation:** Added server auth/profile/user/challenge/submission-review/leaderboard APIs and connected frontend screens; added opt-in versioned Study Space snapshots, strict 2 MiB schema validation, revision preconditions, explicit conflict resolution, offline pending state, and account/opt-out deletion. All six Prisma migrations and backend tests are verified against disposable `codenlearn_test`; operational release gates remain. Study Space schema v2 adds review schedule and mock history while migrating supported v1 data.
- **R3 Browser Verification:** JS/Python/TS execution uses workers inside an opaque-origin iframe sandbox; Playwright `1.66.1` Chromium coverage under `tests/r3/` verifies pass/fail visible tests, timeout/cancel, output truncation, opaque-origin isolation, and app-origin storage/network blocking. The R3 real-browser gate passes; R4 editorial/accessibility and R5 mock/performance gates remain pending.
- **Remaining Roadmap Work:** Configure `server/.env.test` with `TEST_DATABASE_URL` and run the PostgreSQL integration suite against disposable `codenlearn_test`; complete Phase 7 security and release gates; verify deployment/provider retention and encryption controls before any production use.

---

## 5. Key Risks & Deferred Items

- **Risks:** `npm audit --omit=dev` reports 6 frontend vulnerabilities (1 moderate, 4 high, 1 critical); the server audit reports 5 high findings. No dependency remediation was performed. Browser storage eviction and Pyodide cold-start risks remain. See [docs/quality/RISK_REGISTER.md](docs/quality/RISK_REGISTER.md).
- **Deferred / Open:** Automated server-side grading, account recovery, and backend/database production hosting are deferred. Static frontend GitHub Pages deployment is authorized; verify the remote workflow after merge. The current signup password policy (10–128 characters, at least one letter and number) still needs owner confirmation.
- **Execution worker milestone:** Added a fail-closed worker scaffold with a fixed JavaScript resource policy, non-root worker image, queued-job claim path, and policy regression tests. Learner source is not executed until a verified rootless/no-network sandbox runtime is supplied; see ADR-012 and the execution threat model.
- **Execution integration milestone:** Connected Practice's JavaScript-only server submission UI to `/api/v1/execution-jobs` with queued/running polling and explicit output, error, timeout, and failure rendering. Added PostgreSQL integration coverage for instructor courses, enrollment/learning summaries, assessment scoring/retry limits, execution-job ownership, and migrations `0010`–`0014`.
- **Operations/quality milestone:** Added the production operations runbook, fixed the two motion-component lint errors, made CDN-backed Python/TypeScript Playwright suites opt-in for deterministic default CI, and formally accepted the Prisma 7 audit findings until a compatible atomic Prisma 8 upgrade is available.
- **Operations packaging:** Added CI worker-image build verification and a production-shaped Compose topology with PostgreSQL, Redis, API, and hardened worker settings. Local Docker image execution remains unverified because Docker Desktop's Linux engine was unavailable.
- **Offline mobile mode:** The PWA service worker now caches visited app routes, assets, and interview PDFs and falls back to the cached app shell offline. `OfflineStatus` explains that lessons, PDFs, quizzes, notes, and bookmarks remain available while backend features still require connectivity.
- **Offline route fix:** Interview Academy is eagerly bundled so an installed app can open `/interview` offline even when the user did not previously load its lazy chunk.
- **Offline route coverage:** Lessons, Practice, Study Space, Interview, and Admin are now eagerly bundled; installed offline navigation no longer depends on dynamic route chunks.

---

## 6. Outstanding Decisions Requiring Owner Approval

1. **Later-Phase ADRs (`ADR-005`, `ADR-006`, `ADR-009`, `ADR-010`):** Remain `Proposed` until their respective phases (`Phase 2–7`).
2. **CourseWork Quiz Reconciliation (R2):** Decide whether to review/import the 3 uncommitted Python quizzes from `CourseWork\Syp\Code And Learn` or author fresh content.
3. **Dependency Audit Remediation:** Review the current frontend/server audit findings and authorize a separate remediation plan; fixes may require breaking-major upgrades. Do not run `npm audit fix` without approval.
4. **Open-Source / Project `LICENSE` & Git Remote:** Choose an explicit license and remote backup configuration when ready.
5. **Cloud synchronization:** Implementation is authorized and present; migrations and backend tests were verified only against the explicitly disposable `codenlearn_test` database. Verify privacy/retention controls before deployment.
