# Technical Debt Register

Verified structural and codebase technical debt in `D:\drive\OneDrive\Documents\Projects\Academic\CodeNLearn` at baseline `ec18826`.

---

| ID | Area | Description & Verified Evidence | Severity | Target Resolution |
|---|---|---|---|---|
| **TD-01** | **Legacy Admin Dead Code / Formatting** | `src/Admin/ChallangesAd.jsx:323` had misleading `)}` closing indentation (fixed in B1a; did not block `vite build`), while duplicated `fetchData` and unreachable `activeTab` submissions handlers/state remain preserved for later behavior cleanup. | **Medium** | B1a formatting & lint done; behavior cleanup in Phase 1/7 |
| **TD-02** | **Backend Coupling** | Legacy modules hardcoded `http://localhost:5000/api/*`; isolated behind `apiConfig.js` & standalone fallbacks in B2/B3. | **Low** | Done for R1 (`apiConfig.js`); cloud API in Phase 7 |
| **TD-03** | **Access Control** | `/admin/*` has no server auth; standalone notice added in B2, real RBAC requires Phase 7 backend. | **Medium** | Deferred to Phase 7 (R6) |
| **TD-04** | **Assets & Build Portability** | Resolved in B1b (`Userpic.svg` casing, ES imports for `Navigation`/`Login`/`SignUp`, `Profile` avatar fallback). | **Resolved** | Completed in B1b |
| **TD-05** | **Curriculum Duplication & Stubs** | `PyLesson1Quiz` reload fixed (`B2`) & `storage.js` wired (`B3`); `PyLesson3Quiz`–`5Quiz` show coming-soon UI; 14-file JSX duplication remains for Phase 3 data migration. | **Medium** | Phase 3 (content-driven refactor) |
| **TD-06** | **Dependencies & Lockfiles** | Both `package-lock.json` and `yarn.lock` exist; 4 runtime deps (`codemirror`, `@codemirror/basic-setup`, `@codemirror/lang-python`, `framer-motion`) are unused; `axios` used only in `SignUp.jsx`; `eslint-plugin-react-hooks` pinned to RC `^5.1.0-rc.0`. | **Medium** | Phase 1 (B1c lockfile policy) & Phase 2/4 |
| **TD-07** | **Routing Gaps** | Resolved in B2 (`*` 404, `/python` & `/admin` index routes, dead links removed, `PyLesson2`/`5` links fixed). | **Resolved** | Completed in B2 |
| **TD-08** | **UI/UX & Accessibility** | Resolved B1b/B2 items (spinner, Tailwind classes, `Leaderboard` grid, collapsible `pyNav`, mobile nav ARIA, `alert`/`confirm` removal); form `htmlFor`/`id` and full contrast audit remain for Phase 3. | **Low** | Phase 3 a11y pass |
| **TD-09** | **Testing** | Vitest + RTL + `user-event` installed and 12 unit/component tests passing in B3; expand coverage across Phase 2–4 features. | **Low** | Phase 2–4 ongoing |
| **TD-10** | **Repo Hygiene** | Committed `vite.config.js.timestamp-1727963987215-6f395ff868feb.mjs` containing old local paths; 0-byte `src/App.css`; unused `src/assets/react.svg`. | **Low** | Phase 1 (B1c) |
