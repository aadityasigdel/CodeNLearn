# Technical Debt Register

Verified structural and codebase technical debt in `D:\drive\OneDrive\Documents\Projects\Academic\CodeNLearn` at baseline `ec18826`.

---

| ID | Area | Description & Verified Evidence | Severity | Target Resolution |
|---|---|---|---|---|
| **TD-01** | **Legacy Admin Dead Code / Formatting** | `src/Admin/ChallangesAd.jsx:323` had misleading `)}` closing indentation (fixed in B1a; did not block `vite build`), while duplicated `fetchData` and unreachable `activeTab` submissions handlers/state remain preserved for later behavior cleanup. | **Medium** | B1a formatting & lint done; behavior cleanup in Phase 1/7 |
| **TD-02** | **Backend Coupling** | Legacy modules hardcoded `http://localhost:5000/api/*`; isolated behind `apiConfig.js` & standalone fallbacks in B2/B3. | **Low** | Done for R1 (`apiConfig.js`); cloud API in Phase 7 |
| **TD-03** | **Access Control** | `/admin/*` has no server auth; standalone notice added in B2, real RBAC requires Phase 7 backend. | **Medium** | Deferred to Phase 7 (R6) |
| **TD-04** | **Assets & Build Portability** | Resolved in B1b (`Userpic.svg` casing, ES imports for `Navigation`/`Login`/`SignUp`, `Profile` avatar fallback). | **Resolved** | Completed in B1b |
| **TD-05** | **Curriculum Duplication & Stubs** | Resolved in R2 (`pythonFundamentals.js` + `LessonRenderer` + `QuizRunner` power all 6 lessons and 6 quizzes; superseded legacy `src/Python/PythonIntro*.jsx` and `PyLesson*.jsx` files are unrouted pending optional cleanup). | **Resolved (Active Path)** | Optional removal of unrouted legacy JSX files |
| **TD-06** | **Dependencies & Lockfiles** | `yarn.lock` removed in `B1c` (`package-lock.json` retained); `4` unused runtime deps (`codemirror`, `@codemirror/basic-setup`, `@codemirror/lang-python`, `framer-motion`), `axios` (`SignUp.jsx` only), and `29` `npm audit` vulnerabilities (`6` runtime) remain. | **Medium** | Phase 2/4 dependency audit & cleanup |
| **TD-07** | **Routing Gaps** | Resolved in B2 (`*` 404, `/python` & `/admin` index routes, dead links removed, `PyLesson2`/`5` links fixed). | **Resolved** | Completed in B2 |
| **TD-08** | **UI/UX & Accessibility** | Resolved B1b/B2 items (spinner, Tailwind classes, `Leaderboard` grid, collapsible `pyNav`, mobile nav ARIA, `alert`/`confirm` removal); form `htmlFor`/`id` and full contrast audit remain for Phase 3. | **Low** | Phase 3 a11y pass |
| **TD-09** | **Testing** | Vitest + RTL + `user-event` installed and 12 unit/component tests passing in B3; expand coverage across Phase 2–4 features. | **Low** | Phase 2–4 ongoing |
| **TD-10** | **Repo Hygiene** | `vite.config.js.timestamp-1727963987215-6f395ff868feb.mjs` removed in `B1c`; 0-byte `src/App.css` and unused `src/assets/react.svg` remain. | **Low** | Optional cleanup |
