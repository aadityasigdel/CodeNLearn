# Known Issues

Verified defects in `D:\drive\OneDrive\Documents\Projects\Academic\CodeNLearn` at baseline `ec18826` (`master`).  
*Do not mark an issue Resolved until the fix has been committed and verified by lint/test/build.*

---

## Build, Lint & Compilation Issues

- **KI-001 (`src/Admin/ChallangesAd.jsx:167-323` — Partially Mitigated in B1a):** Baseline `npm run build` actually compiled `124` modules cleanly (`)} ` on line 323 closed `return (` + `function ChallengesAD()` rather than causing a parse error), and line 323 formatting + baseline ESLint errors (`57` → `0`) were fixed in `B1a`. However, the component still contains a duplicated `fetchData` declaration (`L22-40` vs `L46-67`) and unused/unreachable submissions-tab state & handlers (`submissions`, `setActiveTab`, `handleFeedbackChange`, `handleApprove`), preserved for dedicated behavior audit later.

## Asset & CSS Defects

- **KI-002 (`src/Landing.jsx` — Resolved in B1b):** Updated `./assets/userpic.svg` → `./assets/Userpic.svg` and `./assets/Learning.svg`.
- **KI-003 (`src/Navigation.jsx` — Resolved in B1b):** Replaced string path with ES import `CodeNLearnLogo.jpeg`.
- **KI-004 (`src/Login.jsx`, `src/SignUp.jsx` — Resolved in B1b):** Replaced `bg-[url('/src/assets/...')]` with ES-imported inline `backgroundImage` styles.
- **KI-005 (`src/Profile.jsx` — Resolved in B1b):** Replaced missing `/default-profile.jpg` with ES-imported `Userpic.svg` fallback + `onError` guard.
- **KI-006 (`src/Challenges.jsx` — Resolved in B1b):** Replaced undefined `.spinner` with Tailwind `animate-spin` indicator.
- **KI-007 (`src/Landing.jsx` — Partially Resolved in B1b):** Fixed `border-1` → `border`, `img-cover` → `object-cover`, and added testimonial `alt` attributes; original review copy typos remain untouched.

## Routing & Navigation Defects

- **KI-008 (`src/App.jsx` — Resolved in B2):** Added `*` `<NotFound />` route and `/python` + `/admin` index routes.
- **KI-009 (Dead Links — Resolved in B2):** Replaced `/forgot-password` (`Login.jsx`), `/create-user` (`manageUser.jsx`), `/python/pylesson6` (`PyLesson5.jsx`), and `href="#"` footer links (`Home.jsx`).
- **KI-010 (`src/Navigation.jsx` — Resolved in B2):** Added `/python` link in desktop and mobile navigation.
- **KI-011 (`src/Admin/AdminNav.jsx` — Resolved in B2):** Added `"Review Submissions"` link to mobile menu.

## Python Curriculum & Quiz Defects

- **KI-012 (`src/Python/PyLesson2.jsx` — Resolved in B2):** Fixed navigation to `/python/pylesson2quiz` with matching button text.
- **KI-013 (`src/Python/PyLesson3Quiz.jsx`–`5Quiz.jsx` — Resolved in R2):** Reconciled Quizzes 3–5 into `src/data/courses/pythonFundamentals.js` rendered through `<QuizRunner />` (note: superseded legacy `src/Python/PythonIntro*.jsx` & `PyLesson*.jsx` files are no longer routed and remain only pending optional deletion approval).
- **KI-014 (`src/Python/PyLesson1Quiz.jsx` — Resolved in B2/B3):** Removed `window.location.reload()`, added `"Proceed to Lesson 2"` action, and migrated persistence to `cnl:v1:study-space` (`storage.js`).
- **KI-015 (`src/Python/pyNav.jsx` — Resolved in B2):** Made sidebar collapsible on mobile and included all 6 lessons and 6 quiz links.

## Backend-Dependent, Crash & Security Defects

- **KI-016 (Missing Backend — Mitigated in B2/B3):** Isolated backend checks in `apiConfig.js`; standalone mode skips `fetch` and displays `<StatusBanner>` deferred notices.
- **KI-017 (Null-Access Crashes — Resolved in B2):** Added null-safe fallbacks in `Leaderboard.jsx` and `manageUser.jsx`.
- **KI-018 (`src/Leaderboard.jsx` — Resolved in B2):** Fixed grid column sum (`2 + 8 + 2 = 12`).
- **KI-019 (`src/Profile.jsx:133-139,156`):** File upload `<input type="file">` stub and connected-mode error banner behavior remain deferred until Phase 7.
- **KI-020 (`src/Challenges.jsx` — Resolved in B2):** Prevented sending `Authorization: Bearer null` and replaced `window.alert()` with inline `StatusBanner`.
- **KI-021 (`src/App.jsx:26` — Mitigated in B2):** Added standalone non-authoritative preview notice on `/admin/*`; server-side RBAC remains deferred until Phase 7 (R6).
