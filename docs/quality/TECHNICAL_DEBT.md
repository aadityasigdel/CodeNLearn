# Technical Debt Register

Verified structural and codebase technical debt in `D:\drive\OneDrive\Documents\Projects\Academic\CodeNLearn` at baseline `ec18826`.

---

| ID | Area | Description & Verified Evidence | Severity | Target Resolution |
|---|---|---|---|---|
| **TD-01** | **Legacy Admin Dead Code / Formatting** | `src/Admin/ChallangesAd.jsx:323` had misleading `)}` closing indentation (fixed in B1a; did not block `vite build`), while duplicated `fetchData` and unreachable `activeTab` submissions handlers/state remain preserved for later behavior cleanup. | **Medium** | B1a formatting & lint done; behavior cleanup in Phase 1/7 |
| **TD-02** | **Backend Coupling** | 7 modules hardcode `http://localhost:5000/api/*` (plus relative `/api/admin/submissions` in `ChallangesAd.jsx:31,57,133,143`) with no backend in repo. | **Critical** | Phase 1 (B2 standalone fallback) & Phase 2 (`apiConfig.js`) |
| **TD-03** | **Access Control** | `/admin/*` (`src/App.jsx:26`) has no auth/role guard; admin requests send no token (`ChallangesAd.jsx`, `manageUser.jsx`), while `SubmissionsReview.jsx:58` uses `credentials: "include"`. | **Critical** | Phase 1 (B2 deferred notice) & Phase 7 (server RBAC) |
| **TD-04** | **Assets & Build Portability** | Case mismatch `./assets/userpic.svg` vs `Userpic.svg` (`Landing.jsx:6`); un-imported `"src/assets/CodeNLearnLogo.jpeg"` (`Navigation.jsx:15`); Tailwind `bg-[url('/src/assets/...')]` (`Login.jsx:46`, `SignUp.jsx:38`); missing `/default-profile.jpg` (`Profile.jsx:125`). | **High** | Phase 1 (B1b) |
| **TD-05** | **Curriculum Duplication & Stubs** | 14 separate JSX files in `src/Python/` duplicate layout/quiz logic; `PyLesson3Quiz`–`5Quiz.jsx` are empty 9-line stubs; `PyLesson1Quiz.jsx:108` calls `window.location.reload()` wiping `feedbackMessage`. | **High** | Phase 1 (B2) & Phase 3 (content-driven refactor) |
| **TD-06** | **Dependencies & Lockfiles** | Both `package-lock.json` and `yarn.lock` exist; 4 runtime deps (`codemirror`, `@codemirror/basic-setup`, `@codemirror/lang-python`, `framer-motion`) are unused; `axios` used only in `SignUp.jsx`; `eslint-plugin-react-hooks` pinned to RC `^5.1.0-rc.0`. | **Medium** | Phase 1 (B1c lockfile policy) & Phase 2/4 |
| **TD-07** | **Routing Gaps** | Dead links `/forgot-password` (`Login.jsx:132`), `/create-user` (`manageUser.jsx:50`), `/python/pylesson6` (`PyLesson5.jsx:9`); missing `/python` and `/admin` index routes; no `*` 404 route; `PyLesson2.jsx:9` navigates backward to `pylesson1quiz`. | **High** | Phase 1 (B2) |
| **TD-08** | **UI/UX & Accessibility** | Undefined `.spinner` class (`Challenges.jsx:144`); invalid Tailwind `border-1` / `img-cover` (`Landing.jsx`); `10/12` grid sum (`Leaderboard.jsx:86-90`); fixed `w-64` non-collapsible `pyNav.jsx`; missing `alt`/`htmlFor`/`aria-*` attributes; `window.alert()` usage. | **Medium** | Phase 1 (B1b/B2) & Phase 3 |
| **TD-09** | **Testing** | Zero unit, component, or E2E tests and no test runner installed. | **High** | Phase 2 (R1/B3) |
| **TD-10** | **Repo Hygiene** | Committed `vite.config.js.timestamp-1727963987215-6f395ff868feb.mjs` containing old local paths; 0-byte `src/App.css`; unused `src/assets/react.svg`. | **Low** | Phase 1 (B1c) |
