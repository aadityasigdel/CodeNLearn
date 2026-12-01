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

- **Git State (`CodeNLearn`):** Protected legacy baseline `master` untouched at `ec18826` (`last version`, 2025-03-27); checkpoint tag `backup/legacy-ec18826` verified at `ec188262da7a5cfce523cfa5f9106b5ae13b50d6`. Active working branch is `feat/r1-foundation` (changes uncommitted for B1a review).
- **Runtime / Build State:** `package-lock.json` reconciled (+38 missing optional platform binaries via `npm install --package-lock-only`, zero version changes) and `npm ci` succeeded (`396` packages installed). Baseline `npm run lint` reported `57` errors; baseline `npm run build` compiled `124` modules cleanly (confirming `ChallangesAd.jsx:323` `)}` was misleading formatting closing `return (` + `function ChallengesAD()`, not a syntax blocker). Post-**B1a** `npm run lint` (`0` errors) and `npm run build` (`6.55s`, `dist/assets/index-Dhx5Ajr-.js` `299.43 kB` / `90.46 kB` gzip) pass.
- **Source Inventory Verified:** `41` files in `src/`, including `29` `.jsx` files.
- **Sibling Recovery Reference (`D:\drive\OneDrive\Desktop\CourseWork\Syp\Code And Learn`):** Read-only reference on branch `main` at `ec18826` (remote `https://github.com/aadityasigdel/SYP.git`). Contains uncommitted staged/unstaged changes across 27 files in `src/` (including completed `PyLesson3Quiz.jsx`–`5Quiz.jsx` and a syntax-fixed `ChallangesAd.jsx`). **Must remain untouched; do not copy/cherry-pick without explicit reconciliation approval.**
- **Sibling Recovered Backend (`D:\drive\OneDrive\Desktop\CourseWork\Syp\BackEndCodeNLearn`):** Express `4.21.2` + PostgreSQL `Server.js` (519 lines). Deferred due to missing SQL schema, missing `/api/completed-challenges`, unauthenticated admin endpoints, and hardcoded credentials/placeholder JWT secret (redacted).

---

## 4. Current Phase & Milestone Status

- **Current Phase:** **Phase 1 — Stabilization and Critical Repairs (Release R1)** — **Batch B1a Complete** (awaiting B1a review & B1b authorization).
- **Completed:**
  - Full legacy technical audit (`docs/audits/LEGACY_AUDIT.md`) & read-only sibling recovery discovery (`B0`).
  - Repository documentation & governance system (`README.md`, `AGENTS.md`, `ROADMAP.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `SECURITY.md`, `TESTING.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `docs/*`, `ADR-001`–`010`).
  - **Gate R1.1 & B1a:** `backup/legacy-ec18826` + `feat/r1-foundation`, constrained `package-lock.json` reconciliation + `npm ci`, baseline `lint`/`build` capture, `ChallangesAd.jsx:323` formatting cleanup, and resolution of all `57` baseline ESLint errors (`npm run lint` = `0` errors, `npm run build` passing).
- **Pending Next Batch (B1b):**
  - Asset path fixes (`Userpic.svg` casing, `Navigation.jsx` logo import, `Login`/`SignUp` backgrounds, `Profile.jsx` fallback, `Challenges.jsx` spinner, `Landing.jsx` Tailwind/alt fixes, `index.html` title) — **awaiting explicit B1b authorization**.

---

## 5. Key Risks & Deferred Items

- **Risks:** Broken production asset/route paths (`B1b`/`B2` pending); dual lockfiles (`yarn.lock` removal pending `B1c`); `26` npm audit vulnerabilities reported on install (`2` low, `6` moderate, `16` high, `2` critical — review before production release); browser storage eviction/schema corruption risk for local-first progress; Pyodide cold-start size (`~10+ MB`) in Phase 4. (See [docs/quality/RISK_REGISTER.md](docs/quality/RISK_REGISTER.md).)
- **Deferred to Phase 7:** User authentication/accounts, cloud sync, PostgreSQL persistence, admin CRUD & submission review, shared leaderboards, authoritative server-side code grading.

---

## 6. Outstanding Decisions Requiring Owner Approval

1. **B1b Authorization:** Approve starting Batch `B1b` (asset, CSS, and `index.html` fixes) after reviewing `B1a`.
2. **B1c Cleanup Authorization:** Approve `git rm yarn.lock` (`ADR-008`) and removal of tracked `vite.config.js.timestamp-1727963987215-6f395ff868feb.mjs` in Batch `B1c`.
3. **Later-Phase ADRs (`ADR-005`, `ADR-006`, `ADR-009`, `ADR-010`):** Remain `Proposed` until their respective phases (`Phase 2–7`).
4. **CourseWork Quiz Reconciliation:** Decide (for Phase 3 / R2) whether to review and import the 3 uncommitted Python quizzes from `CourseWork\Syp\Code And Learn` or author fresh content.
5. **Open-Source / Project `LICENSE`:** Choose an explicit license (no `LICENSE` file created without owner selection).
6. **Git Remote:** Approve configuring a private/public Git remote backup for `CodeNLearn`.
