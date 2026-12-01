# Release R1 Change Report — Stable Foundation

**Release:** `R1 — Stable Foundation` (Phases 0–2 Foundation)  
**Branch:** `feat/r1-foundation` (legacy baseline `master` untouched at `ec18826`; checkpoint tag `backup/legacy-ec18826` verified at `ec188262da7a5cfce523cfa5f9106b5ae13b50d6`)  
**Date:** 2026-12-01  

---

## 1. R1 Scope & Completed Batches

| Batch | Scope | Outcome |
|---|---|---|
| **B0 & Docs** | Legacy technical audit, read-only sibling recovery inspection (`CourseWork\Syp\Code And Learn`, `BackEndCodeNLearn`), governance/architecture/requirements/ADR documentation (`44` Markdown files) | Complete (`ADR-001`–`ADR-004`, `ADR-007`, `ADR-008` Accepted; `ADR-005`, `ADR-006`, `ADR-009`, `ADR-010` Proposed) |
| **Gate R1.1** | Checkpoint tag `backup/legacy-ec18826`, working branch `feat/r1-foundation`, constrained `package-lock.json` reconciliation (`+38` missing optional platform binaries, `0` version changes), `npm ci`, baseline `lint`/`build` capture | Complete |
| **B1a** | `ChallangesAd.jsx:323` closing formatting cleanup (confirming `vite build` already succeeded) + resolution of all `57` baseline ESLint errors (`57` → `0`) | Complete |
| **B1b** | Case-sensitive & relative ES asset imports (`Userpic.svg`, `Learning.svg`, `CodeNLearnLogo.jpeg`, `login-BG.jpg`, `signup-BG.jpg`), `Profile` avatar fallback, Tailwind spinner, `Landing` classes/`alt` texts, `index.html` title, mobile nav ARIA/focus-visible attributes | Complete |
| **B2** | `*` 404 route (`NotFound.jsx`), `/python` & `/admin` index routes, `/python` & mobile `/admin/submissions` nav links, `PyLesson2` & `PyLesson5` route fixes, `window.location.reload()` / `alert()` / `confirm()` removal, honest `PyLesson3Quiz`–`5Quiz` stubs, responsive `pyNav`, null-safe rendering, standalone backend-deferred notices | Complete |
| **B3** | `apiConfig.js`, versioned `storage.js` (`cnl:v1:study-space` + validated JSON export/import), `StatusBanner`, `ErrorBoundary`, `AppLayout` (`<Outlet />`), Vitest + React Testing Library + `user-event` setup (`12` passing tests) | Complete |
| **B4** | Production preview verification (`vite preview` HTTP `200` across `13/13` SPA routes and `12/12` static/hashed bundle assets) | Complete *(see §5 for browser-agent limitation)* |
| **B1c** | Removed tracked `yarn.lock` (`ADR-008`) and unused `vite.config.js.timestamp-1727963987215-6f395ff868feb.mjs`; preserved `package-lock.json` | Complete |

---

## 2. Commit History on `feat/r1-foundation`

1. `183a64c` — `docs(governance): establish Phase 0 documentation and ADRs`
2. `8b661ad` — `fix(r1): resolve baseline lint issues` (`B1a`)
3. `129c640` — `fix(r1): fix assets, styling, title, and mobile nav a11y` (`B1b`)
4. `f8a88d6` — `fix(r1): repair routes, python flow, null safety, and standalone fallbacks` (`B2`)
5. `7786555` — `feat(r1): add layouts, storage adapter, api boundary, and Vitest suite` (`B3`)
6. `B1c` commit — `chore(r1): remove obsolete package manager artifacts` *(followed by this R1 closeout docs commit)*

*(Note: `master` remains unmodified at `ec18826`, and sibling directories `CourseWork\Syp\Code And Learn` and `BackEndCodeNLearn` remain completely untouched.)*

---

## 3. Architecture & Storage Changes

- **Routing & Shared Layouts ([App.jsx](../src/App.jsx), [AppLayout.jsx](../src/components/layout/AppLayout.jsx), [ErrorBoundary.jsx](../src/components/ui/ErrorBoundary.jsx)):**
  - Exported `AppRoutes` wrapped in a class-based `<ErrorBoundary>` for clean recovery and testability.
  - Grouped `/home`, `/challenges`, `/leaderboard`, `/profile`, `/python/*`, and `*` (`NotFound`) under `<AppLayout />` (`<Navigation />` + `<Outlet />`), eliminating duplicated `<Navigation />` wrappers across pages while preserving full-screen layouts for `/`, `/login`, `/signup`, and `/admin/*`.
- **API Environment Boundary ([apiConfig.js](../src/services/apiConfig.js), [StatusBanner.jsx](../src/components/ui/StatusBanner.jsx)):**
  - Centralized `getApiBaseUrl()`, `isBackendConfigured()`, and `buildApiUrl()` around `import.meta.env.VITE_API_URL`.
  - When `VITE_API_URL` is unset (default standalone mode), backend-dependent views render `<StatusBanner>` deferred notices and issue **zero** `fetch` calls.
- **Versioned Local Persistence ([storage.js](../src/services/storage.js)):**
  - Uses namespaced key `cnl:v1:study-space` (`schemaVersion: 1`) with corrupt-JSON recovery (`cnl:v1:corrupt-backup`), legacy `PyLesson1Quiz` (`"quizCompleted"`, `"score"`) migration, `saveQuizProgress` / `clearQuizProgress`, `exportStudySpace()`, and `importStudySpace()` (`<= 2 MB` size limit, `app: "code-n-learn"` & `schemaVersion` checks, `__proto__`/`constructor`/`prototype` key stripping, and `"replace"` / `"merge"` modes).

---

## 4. Routes & Standalone Behavior

- **`/` (`Landing`):** Loads static ES-imported assets (`Bg-Landing.avif`, `Challanges.svg`, `Learning.svg`, `CompImg.svg`, `Userpic.svg`) with valid Tailwind classes and image `alt` text.
- **`/home` (`Home`):** Links cleanly to `/python/pythonIntro`, `/challenges`, `/signup`, and footer destinations (no `href="#"`).
- **`/python` (`Python`):** Index route redirects to `/python/pythonIntro`; collapsible mobile/desktop `pyNav` links all 6 lessons and 6 quizzes; `PyLesson2` → `pylesson2quiz`; `PyLesson5` → `pylesson5quiz`; `PyLesson1Quiz` scores and persists to `cnl:v1:study-space` without `window.location.reload()`; `PyLesson3Quiz`–`5Quiz` display honest coming-soon notices; unknown `/python/*` paths render `NotFound`.
- **`/challenges`, `/leaderboard`, `/profile`, `/login`, `/signup`:** Display clear standalone-mode deferred notices without crashing or sending `http://localhost:5000` requests or `Authorization: Bearer null`.
- **`/admin` (`Admin`):** Index route redirects to `/admin/challanges`; mobile nav includes `Review Submissions`; displays explicit non-authoritative standalone notice.
- **`*` (`NotFound`):** Renders 404 recovery page with links to `/home`, `/python`, and `/`.

---

## 5. Verification Results (Executed After Final Code & Cleanup Edits)

- **`npm test` (`vitest run`):** **Passed** — `4` test files (`apiConfig.test.js`, `storage.test.js`, `PyLesson1Quiz.test.jsx`, `routes.test.jsx`), **`12/12` tests passed**.
- **`npm run lint` (`eslint .`):** **Passed** — **`0` errors, `0` warnings**.
- **`npm run build` (`vite build`):** **Passed** (`6.45s`) — `133` modules transformed; entry bundle `dist/assets/index-BdlOBvOo.js` **`315.52 kB` (`94.66 kB` gzipped)**, well within the `<= 200 KB` gzipped `PERF-001` budget.
- **`vite preview` HTTP/Asset Smoke Verification (`http://localhost:4173`):** **Passed** — `13/13` SPA routes (`/`, `/home`, `/login`, `/signup`, `/python`, `/python/pylesson2`, `/python/pylesson1quiz`, `/python/pylesson3quiz`, `/admin`, `/challenges`, `/leaderboard`, `/profile`, `/unknown-route-404`) returned HTTP `200` with `<title>Code N Learn</title>`, and `12/12` static/hashed bundle assets (`/vite.svg`, JS, CSS, and all 9 images/SVGs) returned HTTP `200`.
- **Browser DevTools Limitation:** Automated Chrome DevTools browser-agent visual/console inspection could not attach because Chrome remote debugging (`DevToolsActivePort`) was unavailable on the host; interactive DOM rendering, zero `fetch` calls, and mobile nav `aria-expanded` toggling were verified in `jsdom` via Vitest + React Testing Library (`routes.test.jsx`, `PyLesson1Quiz.test.jsx`).

---

## 6. Known Limitations & Deferred Work

- **Learning Academy Content Migration (`R2` / Phase 3):** Python lessons and quizzes still live in individual JSX components; `PyLesson3Quiz`–`5Quiz` show coming-soon notices until migrated to structured data (`<LessonRenderer>`, `<CodeBlock>`, `<QuizRunner>`) and reconciled with `CourseWork\Syp\Code And Learn` or authored fresh.
- **Coding Practice (`R3` / Phase 4):** CodeMirror 6 editor and Web Worker runners (JS → Pyodide → TS) are not yet implemented; `Challenges.jsx` remains standalone-gated.
- **Interview Academy (`R4` / Phase 5) & Learning Intelligence (`R5` / Phase 6):** Not yet implemented.
- **Public Backend Expansion (`R6` / Phase 7):** Auth, PostgreSQL persistence, cloud sync, shared leaderboards, `Profile.jsx` photo upload stub, `ChallangesAd.jsx` unreachable submissions code, and server-side grading remain deferred.
- **Unused Legacy Dependencies:** `codemirror`, `@codemirror/basic-setup`, `@codemirror/lang-python`, `framer-motion`, and `axios` (`SignUp.jsx` only) remain in `package.json` pending R2/R3 cleanup or integration.

---

## 7. Remaining Security & Dependency Vulnerabilities (`npm audit`)

- **Production/Runtime Dependencies (`npm audit --omit=dev`):** **`6` vulnerabilities** (`1` moderate, `4` high, `1` critical):
  - `axios` (`1.0.0–1.19.0`, high — used only in deferred `SignUp.jsx`)
  - `follow-redirects` (`<= 1.15.11`, moderate — transitive from `axios`)
  - `form-data` (`4.0.0–4.0.5`, **critical** — transitive from `axios`)
  - `react-router` / `react-router-dom` (`7.2.0-pre.0–7.5.1`, high) & `turbo-stream` (`< 3.0.0`, high)
- **Full Tree Including Dev/Test Dependencies (`npm audit`):** **`29` vulnerabilities** (`2` low, `7` moderate, `16` high, `4` critical), additionally affecting dev-time tooling (`postcss`, `postcss-selector-parser`, `rollup`, `source-map-js`, `tinypool`, `yaml`, etc.).
- **Note:** No unapproved dependency version upgrades were performed during R1; remediation (`npm audit fix` / removing unused `axios` when standardizing on `fetch`) should be scheduled in an authorized dependency-update batch.
