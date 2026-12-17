# Technical Debt Register

Verified structural and codebase technical debt in `D:\drive\OneDrive\Documents\Projects\Academic\CodeNLearn` at baseline `ec18826`.

---

| ID | Area | Description & Verified Evidence | Severity | Target Resolution |
|---|---|---|---|---|
| **TD-01** | **Legacy Admin Dead Code / Formatting** | `src/Admin/ChallangesAd.jsx:323` had misleading `)}` closing indentation (fixed in B1a; did not block `vite build`), while duplicated `fetchData` and unreachable `activeTab` submissions handlers/state remain preserved for later behavior cleanup. | **Medium** | B1a formatting & lint done; behavior cleanup in Phase 1/7 |
| **TD-02** | **Backend Coupling** | Legacy modules hardcoded `http://localhost:5000/api/*`; isolated behind `apiConfig.js`, a shared API client, and standalone fallbacks. | **Low** | API/frontend integration implemented; operational release verification remains |
| **TD-03** | **Access Control** | Server-side auth and RBAC are implemented for protected Phase 7 routes; UI checks remain UX only. PostgreSQL integration tests pass against the disposable test database. | **Medium** | Complete security and deployment gates |
| **TD-04** | **Assets & Build Portability** | Resolved in B1b (`Userpic.svg` casing, ES imports for `Navigation`/`Login`/`SignUp`, `Profile` avatar fallback). | **Resolved** | Completed in B1b |
| **TD-05** | **Curriculum Duplication & Stubs** | Resolved in R2 (`pythonFundamentals.js` + `LessonRenderer` + `QuizRunner` power all 6 lessons and 6 quizzes; superseded legacy `src/Python/PythonIntro*.jsx` and `PyLesson*.jsx` files are unrouted pending optional cleanup). | **Resolved (Active Path)** | Optional removal of unrouted legacy JSX files |
| **TD-06** | **Dependencies & Lockfiles** | `yarn.lock` removed in `B1c`; frontend audit currently reports 6 production vulnerabilities (1 moderate, 4 high, 1 critical); server audit reports 5 high findings. Unused dependencies also remain. | **High** | Owner-approved dependency review/remediation; do not apply breaking upgrades without approval |
| **TD-07** | **Routing Gaps** | Resolved in B2 (`*` 404, `/python` & `/admin` index routes, dead links removed, `PyLesson2`/`5` links fixed). | **Resolved** | Completed in B2 |
| **TD-08** | **UI/UX & Accessibility** | Resolved B1b/B2 items (spinner, Tailwind classes, `Leaderboard` grid, collapsible `pyNav`, mobile nav ARIA, `alert`/`confirm` removal); form `htmlFor`/`id` and full contrast audit remain for Phase 3. | **Low** | Phase 3 a11y pass |
| **TD-09** | **Testing** | Frontend tests/build and backend unit/integration suites pass; PostgreSQL tests run only against disposable `codenlearn_test`. | **Low** | Keep CI configured with a disposable test database |
| **TD-11** | **Cloud Sync Verification** | The opt-in versioned-snapshot model, migration, API, frontend reconciliation, and PostgreSQL integration tests are implemented and verified against disposable `codenlearn_test`; production privacy-provider controls remain unverified. | **Medium** | Review retention and provider controls before deployment |
| **TD-10** | **Repo Hygiene** | `vite.config.js.timestamp-1727963987215-6f395ff868feb.mjs` removed in `B1c`; 0-byte `src/App.css` and unused `src/assets/react.svg` remain. | **Low** | Optional cleanup |
