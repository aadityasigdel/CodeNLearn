# CHANGELOG.md

All notable changes to **Code N Learn** will be documented in this file using [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) conventions and [Semantic Versioning](https://semver.org/).

> **Policy:** Do not fabricate historical releases or record unimplemented features as complete.

---

## [Unreleased]

- Added global toast notifications (`ToastContext`) across all interactive actions (lessons, quizzes, code copy, practice, challenges, auth, and admin), and removed duplicate inline auth banners in `Login.jsx` and `SignUp.jsx`.
- Added GitHub Pages SPA routing fallback (`public/404.html` + `index.html` restore script) so deep links and page reloads under `/CodeNLearn/` resolve cleanly.
- Added a distinct Weekly Hard Challenge mode banner (`+50 pts`) in `Practice.jsx` when launched from `/challenges`.
- Enhanced `Profile.jsx` with a 6-card Learning Progress stats grid and signed Cloudinary avatar upload (`POST /api/users/me/avatar-signature`).
- Added modern UX & PWA features: `Ctrl+K` / `Cmd+K` `CommandPalette`, system-synced dark mode (`ThemeContext` + navbar toggle), live inline form validation in `SignUp.jsx`, `Breadcrumbs`, `public/manifest.webmanifest`, `public/sw.js`, and `/privacy` + `/terms` pages.
- Replaced dead standalone notices on `/profile`, `/challenges`, `/leaderboard`, `/login`, `/signup`, `/study`, and `/admin` with dynamic Study Space-driven metrics, interactive local challenge browsing, local mastery scoring, and a reactive runtime `BackendConnectionCard` (`/health` + `/ready` probe); added `server/Dockerfile`, `server/railway.json`, and `render.yaml` deployment blueprints.
- Added all 12 remaining unique backend/JS interview PDFs from `docs/resources/interview/` to `public/interview-resources/` and `src/data/interviews/studyMaterials.js` (`24` unique PDFs total across 5 sections; skipped the 3 duplicate `(1).pdf` copies).
- Upgraded Phase 7 (`server/`) backend to master-level hardening (`feat/backend-master-hardening`):
  - Added Prisma migration `0007_master_indexing_and_audit`: partial covering leaderboard index, active-user pagination index, case-insensitive unique email/username indexes, `pg_trgm` GIN substring search indexes (when permitted), partial pending/completed submission indexes, unique `refresh_tokens.token_hash`, active/cleanup token indexes, and append-only `audit_logs` table.
  - Added zero-dependency bounded LRU cache (`LruCache`), lightweight RESP2 Redis client (`RedisClient`), and unified single-flight anti-stampede `cacheService` supporting in-memory default or Redis when `REDIS_URL` is configured.
  - Converted general, auth, refresh/logout, and per-account normalized email login rate limiters to use the dual-mode distributed cache store; added HTTP `ETag` + `Cache-Control` + `304 Not Modified` handling with immediate cache invalidation on writes.
  - Hardened security and reliability: pinned JWT `iss`/`aud` claims per token type, added `Origin`/`Sec-Fetch-Site` CSRF validation on cookie auth endpoints, tightened API CSP & `Permissions-Policy`, rejected query parameter pollution/prototype keys, fixed `/api/v1/study-space` `2mb` parser coverage, added `pg.Pool` timeouts (`max`, `statement_timeout`, `connectionTimeoutMillis`) and request timeouts, added paginated submissions/audit-logs endpoints, admin/`METRICS_TOKEN`-gated `GET /metrics`, and scheduled expired refresh-token purging.
- Reconciled `docs/quality/TECHNICAL_DEBT.md` with the current lockfile policy, audit results, and CI-only PostgreSQL verification boundaries.
- Corrected the living-memory bundle-size note after the Practice route code-splitting verification.
- Completed the Phase 5 Interview Academy editorial gate and added a nine-track catalog completeness regression test.
- Completed the Phase 6 Learning Intelligence gate; verified search, spaced review, readiness, recommendations, and mock-interview outcomes.
- Repaired stale fixed-count frontend assertions so curriculum expansion and Study Space progress remain regression-tested against the current bundled course.
- Added the initial machine-readable OpenAPI contract for the optional backend and documented the synchronization rule for API changes.
- Added a secret-free backend Dockerfile and local PostgreSQL/API Docker Compose setup for reproducible development verification.
- Added CI container-image builds for pull requests and `main` pushes without publishing credentials or images.
- Added a backend operations runbook covering container startup, health/readiness, metrics, observability, and production prerequisites.
- Documented the protected `/metrics` endpoint in the OpenAPI contract.
- Hardened CI browser verification with bounded retries and runtime startup budgets for pinned Python/TypeScript CDN assets.
- Added Milestone A course catalog and enrollment models/API with publication status, ordered modules/lessons, unique enrollments, and admin/learner access boundaries.
- Added Milestone B assessment engine with multiple-choice questions, retry-limited attempts, answer submission, scoring, pass/fail results, and learner-owned history.
- Added Milestone C server-side progress tracking with lesson completion, activity history, assessment/challenge aggregation, and learning-summary API.
- Added Milestone D instructor workflow with instructor role, course ownership, draft editing, publish validation, and immutable course versions.
- Added ADR-012 and a repository-grounded threat model for the secure JavaScript execution worker design.
- Added the authenticated execution-job contract and ownership-scoped queued job API; worker execution remains intentionally disabled pending sandbox implementation.
- Added the fail-closed execution worker scaffold, fixed resource policy, worker image, and sandbox-policy regression tests.
- Added connected Practice UI submission to `/api/v1/execution-jobs`, status polling, terminal output/error states, and database-backed portfolio workflow tests.
- Fixed motion-component ESLint prop validation, made external Python/TypeScript CDN browser tests opt-in, and formally documented the Prisma 7 toolchain audit-risk acceptance.
- Added CI verification for the worker image and production-shaped Compose services for API, worker, PostgreSQL, and Redis.
- Added mobile-friendly PWA offline mode with service-worker navigation fallback, cached study-material PDFs/assets, and an offline capability banner.
- Fixed offline Interview navigation by bundling the Interview Academy route into the installable app shell instead of requiring an uncached lazy chunk.
- Bundled all core offline pages eagerly so Lessons, Practice, Study Space, and Interview cannot fail on uncached dynamic imports.

### Fixed (Prisma compatibility)
- Standardized the backend on Prisma `7.10.1` for `prisma`, `@prisma/client`, and `@prisma/adapter-pg`.
- Added Prisma 7 configuration through `server/prisma.config.ts` and the PostgreSQL adapter client.
- Verified Prisma client generation and backend unit tests (`4` files / `13` tests).
- Prisma 8 was not adopted because matching `@prisma/client@8.x` and `@prisma/adapter-pg@8.x` packages are unavailable in the configured registry.

### Added (Release foundation verification)
- Added `/health` and database-backed `/ready` endpoints to the Phase 7 API.
- Added request-ID propagation through `X-Request-Id` responses and Pino request logs.
- Added backend unit coverage for health/readiness behavior and request-ID propagation.
- Added disposable PostgreSQL backend tests and Chromium Playwright tests as required GitHub Actions gates before Pages deployment.
- Verification: frontend tests and build pass; backend unit tests pass (`4` files / `13` tests); backend lint passes.
- CI now boots the API against disposable PostgreSQL and probes both `/health` and `/ready` before deployment.
- Refactored submission resubmission reset logic into a shared service helper and replaced per-user challenge-deletion score updates with one transactional bulk update.
- Verification: root lint and backend unit tests pass (`4` files / `13` tests).
- Added backward-compatible challenge pagination (`page`, `pageSize`) with bounded page sizes and PostgreSQL integration coverage.
- Added backward-compatible `/api/v1` route aliases, health/readiness documentation, and release-checklist tracking for external gates.
- Added Practice route code splitting, reducing the main production bundle to approximately 374 kB.
- Corrected CI API probes to use the configured port and secrets that satisfy backend environment validation.

### Fixed (GitHub Pages PDF links)
- Fixed hosted interview-study PDF links to include Vite's project base path (`/CodeNLearn/` on GitHub Pages) instead of linking to the domain root. All 12 PDFs remain copied from `public/interview-resources/` into `dist/interview-resources/`.
- Verification: added a base-path component regression test; 134 frontend tests pass, lint reports 0 errors and 1 existing warning, and the production build passes with the `/CodeNLearn/` base. Verified the hosted `/CodeNLearn/interview-resources/...` PDF URL returns HTTP 200 while the missing-base `/interview-resources/...` URL returns 404.

### Added (R3 Real Browser Gates)
- Added `@playwright/test` as a development dependency, Chromium project configuration, and a Vite production-preview server at `http://127.0.0.1:4173` for specs under `tests/r3/`.
- Added real-browser coverage for JavaScript, Python, and TypeScript visible tests, pass/fail output, syntax diagnostics, timeout, cancel, output truncation, and opaque-origin sandbox isolation.
- Verification: Playwright Chromium reported 17 R3 browser tests passing. The repository quality gates passed: lint 0 errors/1 existing warning, 23 test files/133 tests, content validation, and production build. Browserslist and bundle-size warnings remain. R3 is released as a passed implementation gate; R4 and R5 remain blocked by their separate editorial, accessibility, timeout, history, and performance gaps.

### Fixed (GitHub Pages Deployment)
- Replaced the Jekyll/source-root deployment with a Vite build that tests and lints the frontend, builds using the GitHub Pages project path, publishes only `dist/`, and creates `404.html` for React Router deep links.
- Split artifact upload and deployment into separate jobs and removed the invalid cross-job artifact ID reference. The second workflow now validates PRs/manual runs without competing to deploy.
- Updated `BrowserRouter` to honor Vite's `BASE_URL`. The reported run finalized its artifact but the immediately following deploy step found no artifact metadata; the revised workflow must still be rerun on GitHub to verify hosted deployment.
- Verification: the route regression test failed before and passed after the basename fix; frontend tests passed (`23` files / `133` tests), lint had 0 errors and 1 existing warning, and the Pages-style build included the expected base path, SPA fallback, 12 PDFs, and sandbox assets. Both workflow files parse and pass structural checks.

### Added (Interview Academy PDF Study Materials)
- Added a dedicated Study materials tab grouping all 12 existing JavaScript/Node.js backend-interview PDFs by Day 1 batch. Source PDFs are organized under `docs/resources/interview/`; public copies are served from `public/interview-resources/`.
- Verification: frontend tests passed (`22` files / `122` tests), targeted ESLint passed, the production build passed, and all 12 source/public/production PDF SHA-256 hashes match. The UI detector reported no findings.

### Added (Learning Journey Task 1)
- Added a static `functions` topic linking the existing Python lesson and quiz, matching JavaScript/Python/TypeScript summing challenges, and JavaScript closure interview concept/question.
- Added build-time topic-reference validation with duplicate topic/resource checks while permitting resources to be reused across topics. The focused topic tests and production build pass; the full test suite is blocked by unset backend test environment variables.

### Added (Learning Journey Task 3)
- Added contextual links between mapped lessons, coding challenges, interview concepts, and recall questions; topic-level links render the full mapped set.
- Interview recall URLs now open the requested due card first and continue with the normal due queue after rating. No persistence fields or backend behavior were added.
- Verification: focused integration tests passed (`4` files / `24` tests); frontend tests passed (`23` files / `129` tests); targeted ESLint and production build passed. Build emitted existing stale Browserslist and >500 kB chunk warnings.

### Added (Learning Journey Task 4)
- Home displays the selected local next-study action, reason, and direct link without replacing the existing Python course continuation.
- Study Space presents learned, practiced, and recalled evidence as distinct signals for each mapped topic and includes its related learning links; no aggregate mastery score, persistence field, or backend behavior was added.
- Verification: focused tests passed (`5` files / `35` tests); frontend tests passed (`23` files / `132` tests); targeted ESLint passed; production build and topic validation passed. Existing stale Browserslist and >500 kB chunk warnings remain.

### Added (Release R6 — Phase 7 Optional Backend) — PARTIAL IMPLEMENTATION; RELEASE GATES PENDING
- Implemented connected-mode auth/session restoration and profile, admin user management, challenge CRUD, human-reviewed submissions, completed-challenge, leaderboard, and opt-in Study Space sync API/frontend flows. Sync uses validated per-user versioned snapshots, explicit consent, optimistic concurrency, conflict resolution, offline pending/retry, and remote deletion on opt-out/account soft-delete. Access tokens remain in memory; refresh uses an HttpOnly cookie. No server-side code execution was added.
- Added backend integration coverage plus database-independent schema/serializer tests. Frontend API tests cover the in-memory token lifecycle, non-JSON server errors, cloud opt-in, conflict refresh, account switching, and offline retry.
- Latest verification: `npm test` passed (`23` files / `132` frontend tests); `npm --prefix server test` passed (`8` files / `93` backend tests) against the disposable `codenlearn_test` database; full ESLint reported 0 errors and 1 existing unused-disable warning; `npm run build` passed content validation and production compilation (846.65 kB main bundle). Prisma schema validation/generation and `node --check` for 38 server JavaScript files also passed.
- All six Prisma migrations were applied to the explicitly disposable `codenlearn_test` database; the PostgreSQL-backed route suite passed there. No production database or deployment was used.
- Connected local Vite development to the optional API through the ignored root `.env.development.local` setting and replaced outdated Phase 7 deferral copy on the login and signup screens with a backend-connection status.
- `npm audit --omit=dev` reports 6 frontend vulnerabilities (1 moderate, 4 high, 1 critical) and 5 high server findings; no dependency remediation was authorized or attempted. Frontend build warns about the 846.65 kB main bundle and stale Browserslist data.
- Implemented the owner-approved [CLOUD_SYNC_DESIGN.md](docs/architecture/CLOUD_SYNC_DESIGN.md) design. Automated server grading and account recovery remain deferred; signup password-policy confirmation is outstanding.

### Added (Releases R4–R5 — Interview Academy and Learning Intelligence) — IMPLEMENTATION VERIFIED; RELEASE GATES PENDING
- Added nine versioned interview tracks with build-time schema/content validation, track catalog/detail pages, topic/difficulty filters, answer reveals, local notes/bookmarks/progress, assessments, and readiness indicators.
- Added local-first search across available lessons, coding challenges, and interview questions; challenge results link directly to the selected challenge.
- Added active-recall review cards, rating-based deterministic spaced-repetition schedules, weak-topic recommendations, and configurable timed mock interviews with answer review and persisted summaries.
- Upgraded the Study Space payload to schema version 2 while retaining the `cnl:v1:study-space` key namespace; version 1 data and backups normalize with defaults for review schedules and mock history.
- Fixed note auto-save to preserve spaces during typing and backup merging to retain the newer review state. Readiness now flags a weak assessment or recall result independently, even when the other score is high.
- Verification at that batch: `npm test -- src\__tests__` passed (`17` files / `93` tests); targeted ESLint passed; `npm run build` passed content validation and production compilation. The current build is verified in the Phase 7 entry above. Browser preview checks previously confirmed search-to-challenge navigation and interview flows; the latest readiness-only change was verified by automated tests.
- Editorial content-quality and integrated release gates remain pending. No dependencies were installed; Phase 7 server/database operations and deployment were not performed.

### Added (Release R3 — Phase 4 Browser Coding Practice, 4A + 4B + 4C on `feat/r1-foundation`) — IMPLEMENTATION VERIFIED; RELEASE GATE PENDING
- Verification on 2026-12-03: frontend tests passed (`14` files / `78` tests), targeted execution/content ESLint passed, and production build passed. Browser preview ran all nine JavaScript, Python, and TypeScript reference solutions successfully; JavaScript/Python output floods were truncated at the 50 KiB run budget, and the 3-second infinite-loop timeout remained effective. Full-root `npm test` and `npm run lint` still fail on uninstalled server dependencies and missing Node globals in the uncommitted backend.
- **Shared contract:** `src/services/execution/contract.js` (statuses, result shape, 3000 ms default timeout) and `harness.js` (visible test harness, console capture).
- **4A JavaScript:** `jsWorker.js` + `jsRunner.js` (fresh dedicated Web Worker per run; timeout and cancel call `worker.terminate()`).
- **4B Python:** `pythonWorker.js` (classic worker, lazy-loads pinned Pyodide `0.26.4` from the jsDelivr CDN) + `pythonRunner.js` (warm worker between runs, load timeout, execution timeout that starts after the runtime is ready, terminate on timeout/cancel, loading/running phases for the UI).
- **4C TypeScript:** `tsTranspileWorker.js` (classic worker, lazy-loads pinned `typescript@5.6.3` from the jsDelivr CDN, `transpileModule`, syntax diagnostics) + `tsRunner.js` (transpile, then run through the JavaScript runner). Only syntax errors are reported; there is no full type checking.
- **UI and data:** `CodeEditor.jsx` (CodeMirror 6, ARIA-labelled, Python highlighting via the already-installed `@codemirror/lang-python`), structured challenge data under `src/data/practice/` (3 challenges each for JavaScript, Python, TypeScript), the `/practice` page (`src/pages/Practice.jsx`) with language switcher, hints, explanation, reset, cancel, and "Practice" links in `Navigation.jsx`.
- **Persistence:** `saveCodingAttempt` in `storage.js` and `recordCodingAttempt` in `StudySpaceContext.jsx` store attempt summaries (status, test counts, last 10 per challenge) in the existing `codingAttempts` field. Source code is not stored. Cancelled runs are not recorded.
- **Tests added:** `harness.test.js`, `jsRunner.test.js`, `pythonRunner.test.js`, `tsRunner.test.js`, `codingPractice.test.js`, `Practice.test.jsx` (workers and CodeMirror are faked; the Python harness source and the real Pyodide/TypeScript loading are not covered by automated tests).
- **Security hardening:** All three runners now create opaque-origin workers inside an iframe sandbox without `allow-same-origin`; sandbox CSP blocks app/API connections (Python permits the Pyodide CDN only). A production-preview browser check confirmed JavaScript execution passes visible tests while a same-origin XHR to the refresh route is blocked by CSP.
- **Content and output safeguards:** Every challenge has a reference solution and is checked at prebuild for required fields, unique IDs, 3–5 named tests, and 1–2 progressive hints. JavaScript and Python stdout/stderr share a 50 KiB default cap per execution; excess output is explicitly marked as truncated.
- No npm dependencies were installed or changed. Pyodide and the TypeScript compiler are fetched at runtime from a CDN, so the first Python or TypeScript run needs a network connection (then browser-cached). This conflicts with strict offline use and needs owner approval or replacement with self-hosted/npm packages.
- Deferred: JavaScript/TypeScript syntax highlighting (requires dependency approval), Pyodide `SharedArrayBuffer` interrupt support (requires cross-origin isolation headers), and live hosting/CSP validation.

### Added & Changed (Release R2 — Learning Academy on `feat/r1-foundation`)
- Added structured curriculum data module (`src/data/courses/pythonFundamentals.js`, `src/data/courses/index.js`) covering all 6 Python lessons (`py-intro`, `py-01-basics`..`py-05-libraries`) and all 6 quizzes (`quiz-py-intro`, `quiz-py-01`..`quiz-py-05`), reconciling educational questions from recovered `CourseWork\Syp\Code And Learn` Quizzes 3–5 with normalized code blocks, objectives, prerequisites, and per-question explanations.
- Added build- and test-time curriculum schema validator (`src/services/contentValidator.js`, `scripts/validateContent.mjs` wired via `prebuild` and `npm run validate:content`).
- Added shared learning UI (`CodeBlock.jsx` with pure-React Python highlighting & copy button, `LessonRenderer.jsx`, `QuizRunner.jsx`) and replaced legacy JSX route targets in `Python.jsx` / `pyNav.jsx` with a single data-driven course shell.
- Added `StudySpaceContext.jsx` + `src/pages/StudySpace.jsx` (`/study`), lesson notes, bookmarks, course progress tracking across `Home.jsx` and `pyNav.jsx`, and validated JSON export/import UI (`Merge` / `Replace`).
- Added R2 unit and RTL tests (`contentValidator.test.js`, `learningAcademy.test.jsx`, `studySpace.test.jsx`, updated `PyLesson1Quiz.test.jsx`).

### Added & Fixed (Batches B1b, B1c, B2, B3, and B4 — R1 Stable Foundation on `feat/r1-foundation`)
- **B1b (`129c640`):** Fixed `Landing.jsx` `Userpic.svg` casing, `Navigation.jsx` logo ES import, `Login.jsx` & `SignUp.jsx` background ES imports, `Profile.jsx` `Userpic.svg` avatar fallback, Tailwind spinner in `Challenges.jsx`, valid Tailwind classes & `alt` texts in `Landing.jsx`, `<title>Code N Learn</title>` in `index.html`, and mobile navigation ARIA/focus-visible attributes (`Navigation.jsx`, `AdminNav.jsx`).
- **B2 (`f8a88d6`):** Added `NotFound.jsx` (`*` 404), `/python` & `/admin` index routes, fixed `PyLesson2` & `PyLesson5` transitions, removed `window.location.reload()` (`PyLesson1Quiz.jsx`) and `alert`/`confirm` calls, replaced empty `PyLesson3Quiz`–`5Quiz` stubs with honest coming-soon views, made `pyNav.jsx` responsive, added null-safe rendering (`Leaderboard`, `manageUser`), fixed `Leaderboard` 12-column grid, and gated backend-dependent routes with standalone notices.
- **B3 (`7786555`):** Added `src/services/apiConfig.js`, versioned `src/services/storage.js` (`cnl:v1:study-space` + validated `<= 2 MB` JSON export/import), `StatusBanner.jsx`, `ErrorBoundary.jsx`, `AppLayout.jsx` (`<Outlet />`), Vitest + React Testing Library + `user-event` (`vitest.config.js`), and `12` passing unit/component tests.
- **B4 & B1c (`3400f26`):** Verified `vite preview` HTTP `200` across `13/13` SPA routes and `12/12` static/bundle assets; removed `yarn.lock` (`ADR-008`) and `vite.config.js.timestamp-1727963987215-6f395ff868feb.mjs`; published `docs/r1-change-report.md`.

### Fixed & Verified (Gate R1.1 & Batch B1a — Phase 1 on `feat/r1-foundation`)
- Created recovery tag `backup/legacy-ec18826` at `ec18826` and working branch `feat/r1-foundation`.
- Reconciled `package-lock.json` with `package.json` (`+38` missing optional platform binary entries only, `0` dependency version changes) and verified deterministic `npm ci`.
- Resolved all `57` baseline ESLint errors across `tailwind.config.js` and `src/**/*.jsx` (unused `React` default imports, unescaped JSX apostrophes, unused locals, `tailwind.config.js` `module` global disable, targeted `react/prop-types` & preserved legacy `ChallangesAd.jsx` / `PyLesson1Quiz.jsx` unused-var disables) and cleaned up `src/Admin/ChallangesAd.jsx:323` closing formatting while preserving existing runtime behavior.
- Verified `npm run lint` (`0` errors) and `npm run build` (`124` modules transformed, `dist/assets/index-Dhx5Ajr-.js` `299.43 kB` / `90.46 kB` gzip).

### Added (Documentation & Governance Baseline — Phase 0)
- Created root project governance & engineering documentation: `AGENTS.md`, `MEMORY.md`, `ROADMAP.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `SECURITY.md`, `TESTING.md`, `CONTRIBUTING.md`, `CHANGELOG.md`.
- Updated `README.md` from default Vite template boilerplate to project-accurate documentation.
- Created supporting product, architecture, requirements, engineering, quality, release, and audit documentation under `docs/`, including `ADR-001` through `ADR-010` (`ADR-001`–`ADR-004`, `ADR-007`, `ADR-008` Accepted; `ADR-005`, `ADR-006`, `ADR-009`, `ADR-010` Proposed).

---

## Historical Repository Commits (Pre-Versioning Legacy Baseline)

Verified directly from `git log` on branch `master` (no formal releases were tagged):

### `ec18826` — `last version` (2025-03-27)
- Added Python lesson pages (`PythonIntro`, `PyLesson1`–`5`), `PythonIntroQuiz`, `PyLesson1Quiz`, `PyLesson2Quiz`, and empty stubs `PyLesson3Quiz`–`5Quiz`.
- Added Admin panel components (`admin.jsx`, `AdminNav.jsx`, `ChallangesAd.jsx`, `manageUser.jsx`, `SubmissionsReview.jsx`).
- Expanded `Challenges.jsx`, `Leaderboard.jsx`, `Profile.jsx`, `Home.jsx`, `Login.jsx`, and `Navigation.jsx`.
- Added `axios` `^1.8.4` and updated `react-router-dom` from `^6.26.2` to `^7.4.0`.

### `4310a73` — `test` (2025-03-03)
- Updated `Landing.jsx`, `Home.jsx`, `Leaderboard.jsx`, `Login.jsx`, `SignUp.jsx`, and added visual SVG/JPG/AVIF assets under `src/assets/`.

### `dadb4e2` — `first commit` (2025-02-27)
- Initial React 18 + Vite 5 + Tailwind CSS 3 scaffold, routing shell, initial auth/home/profile stubs, and dual lockfiles (`package-lock.json`, `yarn.lock`).
