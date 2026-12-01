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

> **Decision Distinction:** `ADR-001`–`ADR-004`, `ADR-007`, and `ADR-008` are **Accepted** for the R1 foundation (`2026-12-01`). `ADR-005`, `ADR-006`, `ADR-009`, and `ADR-010` remain **`Proposed`** until their respective phases.

- **Keep React 18 + JavaScript/JSX (`TC-01` / [ADR-001](docs/architecture/ADR/ADR-001-retain-react18-javascript-jsx.md) *Accepted*):** Do **not** migrate the application to TypeScript. TypeScript is planned only as a Coding Practice execution language in Phase 4.
- **Frontend-First / Backend-Deferred (`PR-01`, `PR-02`, `PR-11` / [ADR-002](docs/architecture/ADR/ADR-002-backend-deferral.md), [ADR-003](docs/architecture/ADR/ADR-003-local-first-architecture.md) *Accepted*):** Core features must work without registration or a backend across frontend-first releases **R1–R5** (Phases 0–6).
- **Content Separated from UI (`PR-04` / [ADR-004](docs/architecture/ADR/ADR-004-content-separated-from-ui.md) *Accepted*):** Lessons, quizzes, challenges, and 9 interview tracks must use versioned structured data decoupled from UI components.
- **Testing & Package Manager (`ADR-007`, `ADR-008` *Accepted*):** Standardize on Vitest + RTL (`B3`) and `npm` (`package-lock.json`); remove `yarn.lock` once `B1c` is authorized.
- **Coding Execution Order (`PR-07` / [ADR-006](docs/architecture/ADR/ADR-006-coding-execution-architecture.md) *Proposed*):** JavaScript first → Python second → TypeScript later, proposed via a shared worker-based execution contract. Browser tests are visible/inspectable; authoritative grading belongs to Phase 7 (R6).

---

## 3. Current Repository & Recovery State (As of 2026-12-01)

- **Git State (`CodeNLearn`):** Protected legacy baseline `master` untouched at `ec18826` (`last version`, 2025-03-27); checkpoint tag `backup/legacy-ec18826` verified at `ec188262da7a5cfce523cfa5f9106b5ae13b50d6`. Active working branch is `feat/r1-foundation`.
- **Runtime / Build State:** `package-lock.json` reconciled (+38 missing optional platform binaries, zero runtime version changes), Vitest/RTL devDependencies added for `B3`, and `npm test` (`4` files / `12` tests passed), `npm run lint` (`0` errors), and `npm run build` (`133` modules, `dist/assets/index-BdlOBvOo.js` `315.52 kB` / `94.66 kB` gzip) all pass.
- **Source Inventory Verified:** `src/` now includes shared foundation modules (`src/services/apiConfig.js`, `src/services/storage.js`, `src/components/layout/AppLayout.jsx`, `src/components/ui/StatusBanner.jsx`, `src/components/ui/ErrorBoundary.jsx`, `src/NotFound.jsx`) and Vitest suite (`src/__tests__/*`, `src/test/setup.js`).
- **Sibling Recovery Reference (`D:\drive\OneDrive\Desktop\CourseWork\Syp\Code And Learn`):** Read-only reference on branch `main` at `ec18826` (remote `https://github.com/aadityasigdel/SYP.git`). Contains uncommitted staged/unstaged changes across 27 files in `src/` (including completed `PyLesson3Quiz.jsx`–`5Quiz.jsx` and a syntax-fixed `ChallangesAd.jsx`). **Must remain untouched; do not copy/cherry-pick without explicit reconciliation approval.**
- **Sibling Recovered Backend (`D:\drive\OneDrive\Desktop\CourseWork\Syp\BackEndCodeNLearn`):** Express `4.21.2` + PostgreSQL `Server.js` (519 lines). Deferred due to missing SQL schema, missing `/api/completed-challenges`, unauthenticated admin endpoints, and hardcoded credentials/placeholder JWT secret (redacted).

---

## 4. Current Phase & Milestone Status

- **Current Phase:** **R1 Closed — Transitioning to R2 (Phase 2 Content Schemas + Phase 3 Learning Academy)** on `feat/r1-foundation`.
- **Completed:**
  - Full legacy technical audit (`docs/audits/LEGACY_AUDIT.md`) & read-only sibling recovery discovery (`B0`).
  - Repository documentation & governance system (`README.md`, `AGENTS.md`, `ROADMAP.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `SECURITY.md`, `TESTING.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `docs/*`, `ADR-001`–`010`).
  - **Gate R1.1 & B1a (`8b661ad`):** `backup/legacy-ec18826` + `feat/r1-foundation`, `package-lock.json` reconciliation + `npm ci`, baseline capture, `ChallangesAd.jsx:323` formatting cleanup, `57` → `0` ESLint errors.
  - **B1b (`129c640`):** Fixed `Userpic.svg` casing, `Navigation.jsx` logo ES import, `Login`/`SignUp` background ES imports, `Profile.jsx` avatar fallback, Tailwind spinner in `Challenges.jsx`, `Landing.jsx` `border`/`object-cover`/`alt` attributes, `index.html` title, and mobile nav ARIA/focus-visible accessibility.
  - **B2 (`f8a88d6`):** Added `NotFound.jsx` (`*` 404 route), `/python` & `/admin` index routes, `/python` & mobile `/admin/submissions` nav links, fixed `PyLesson2` & `PyLesson5` links, removed `window.location.reload()` in `PyLesson1Quiz` + `alert`/`confirm` hacks, replaced empty `PyLesson3Quiz`–`5Quiz` stubs, made `pyNav` responsive, added null-safe rendering and standalone backend-deferred notices.
  - **B3 (`7786555`):** Added `apiConfig.js`, versioned `storage.js` (`cnl:v1:study-space` + validated JSON export/import), `<StatusBanner>`, `<ErrorBoundary>`, `<AppLayout>` (`<Outlet />`), `vitest.config.js`, and 4 Vitest/RTL test suites (`12/12` passing).
  - **B4 & B1c (`3400f26`):** Verified `vite preview` (`13/13` SPA routes + `12/12` assets HTTP `200`), removed `yarn.lock` and `vite.config.js.timestamp-1727963987215-6f395ff868feb.mjs`, and documented R1 closeout in [docs/r1-change-report.md](docs/r1-change-report.md).
- **Active Next Work (R2 — Learning Academy):**
  - Phase 2 content schemas & build-time validators (`src/data/`), `<LessonRenderer>`, `<CodeBlock>`, `<QuizRunner>`, repaired/completed Python curriculum (`6` lessons + `6` quizzes), notes/bookmarks, and **My Study Space** JSON export/import UI.

---

## 5. Key Risks & Deferred Items

- **Risks:** `npm audit --omit=dev` reports `6` runtime vulnerabilities (`1` moderate, `4` high, `1` critical — `axios`/`react-router`/`turbo-stream`), and `29` total including devDependencies; Chrome DevTools MCP could not attach during B4 preview (`DevToolsActivePort` missing); browser storage eviction risk (`localStorage`); Pyodide cold-start size (`~10+ MB`) in Phase 4. (See [docs/quality/RISK_REGISTER.md](docs/quality/RISK_REGISTER.md) and [docs/r1-change-report.md](docs/r1-change-report.md).)
- **Deferred to Phase 7:** User authentication/accounts, cloud sync, PostgreSQL persistence, admin CRUD & submission review, shared leaderboards, authoritative server-side code grading.

---

## 6. Outstanding Decisions Requiring Owner Approval

1. **Later-Phase ADRs (`ADR-005`, `ADR-006`, `ADR-009`, `ADR-010`):** Remain `Proposed` until their respective phases (`Phase 2–7`).
2. **CourseWork Quiz Reconciliation (R2):** Decide whether to review/import the 3 uncommitted Python quizzes from `CourseWork\Syp\Code And Learn` or author fresh content.
3. **Dependency Audit Remediation:** Authorize `npm audit fix` / removal of unused `axios` (`SignUp.jsx`), `codemirror`, and `framer-motion` when appropriate.
4. **Open-Source / Project `LICENSE` & Git Remote:** Choose an explicit license and remote backup configuration when ready.
