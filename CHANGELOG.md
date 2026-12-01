# CHANGELOG.md

All notable changes to **Code N Learn** will be documented in this file using [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) conventions and [Semantic Versioning](https://semver.org/).

> **Policy:** Do not fabricate historical releases or record unimplemented features as complete.

---

## [Unreleased]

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
