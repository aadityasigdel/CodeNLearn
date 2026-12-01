# CHANGELOG.md

All notable changes to **Code N Learn** will be documented in this file using [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) conventions and [Semantic Versioning](https://semver.org/).

> **Policy:** Do not fabricate historical releases or record unimplemented features as complete.

---

## [Unreleased]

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
