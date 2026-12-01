# Known Issues

Verified defects in `D:\drive\OneDrive\Documents\Projects\Academic\CodeNLearn` at baseline `ec18826` (`master`).  
*Do not mark an issue Resolved until the fix has been committed and verified by lint/test/build.*

---

## Build, Lint & Compilation Issues

- **KI-001 (`src/Admin/ChallangesAd.jsx:167-323` — Partially Mitigated in B1a):** Baseline `npm run build` actually compiled `124` modules cleanly (`)} ` on line 323 closed `return (` + `function ChallengesAD()` rather than causing a parse error), and line 323 formatting + baseline ESLint errors (`57` → `0`) were fixed in `B1a`. However, the component still contains a duplicated `fetchData` declaration (`L22-40` vs `L46-67`) and unused/unreachable submissions-tab state & handlers (`submissions`, `setActiveTab`, `handleFeedbackChange`, `handleApprove`), preserved for dedicated behavior audit later.

## Asset & CSS Defects

- **KI-002 (`src/Landing.jsx:6`):** Imports `./assets/userpic.svg` while the tracked file is `src/assets/Userpic.svg`. Fails on case-sensitive Linux/CI builds.
- **KI-003 (`src/Navigation.jsx:15`):** Uses un-imported string `src="src/assets/CodeNLearnLogo.jpeg"`, breaking on nested routes (`/python/*`) and production builds.
- **KI-004 (`src/Login.jsx:46`, `src/SignUp.jsx:38`):** Uses `bg-[url('/src/assets/login-BG.jpg')]` and `bg-[url('/src/assets/signup-BG.jpg')]`, which fail in `vite build`.
- **KI-005 (`src/Profile.jsx:125`):** Falls back to `"/default-profile.jpg"`, which does not exist in `public/`.
- **KI-006 (`src/Challenges.jsx:144`):** Renders `<div className="spinner"></div>` with no CSS definition (`src/App.css` is 0 bytes).
- **KI-007 (`src/Landing.jsx:62,73,87,102`):** Non-standard Tailwind classes `border-1` and `img-cover` (instead of `border` and `object-cover`); missing `alt` attributes on testimonial images (`L125,142,159`); copy typos (`serviece`, `is bought me`, `descision`, `ife`).

## Routing & Navigation Defects

- **KI-008 (`src/App.jsx`):** No wildcard `*` 404 route; no index routes for `/python` (`src/Python/Python.jsx`) or `/admin` (`src/Admin/admin.jsx`).
- **KI-009 (Dead Links):**
  - `src/Login.jsx:132` links to `/forgot-password` (no route).
  - `src/Admin/manageUser.jsx:50` navigates to `/create-user` (no route).
  - `src/Python/PyLesson5.jsx:9` navigates to `/python/pylesson6` (no route).
  - `src/Home.jsx:192-195` footer links use `href="#"`.
- **KI-010 (`src/Navigation.jsx:25-60`):** Top navbar omits any link to `/python/pythonIntro` and shows no auth/login state.
- **KI-011 (`src/Admin/AdminNav.jsx:45-62`):** Mobile menu omits `"Review Submissions"` link present on desktop (`L26-31`).

## Python Curriculum & Quiz Defects

- **KI-012 (`src/Python/PyLesson2.jsx:9,128`):** Button labeled `"Proceed to Lesson 3"` navigates backward to `/python/pylesson1quiz`.
- **KI-013 (`src/Python/PyLesson3Quiz.jsx`, `PyLesson4Quiz.jsx`, `PyLesson5Quiz.jsx`):** Empty 9-line `<div></div>` stubs.
- **KI-014 (`src/Python/PyLesson1Quiz.jsx:93-94,108`):** Calls `window.location.reload()` on submit, wiping `feedbackMessage` React state (`L133`); uses un-namespaced `localStorage` keys `"quizCompleted"` and `"score"`; lacks a `"Next Lesson"` action after completion.
- **KI-015 (`src/Python/pyNav.jsx`):** Fixed `w-64` sidebar is non-collapsible on mobile and excludes quiz links.

## Backend-Dependent, Crash & Security Defects

- **KI-016 (Missing Backend):** `Login`, `SignUp`, `Profile`, `Challenges`, `Leaderboard`, and `Admin/*` call `http://localhost:5000/api/*` (and relative `/api/admin/submissions` in `ChallangesAd.jsx`), which has no server in this repo.
- **KI-017 (Null-Access Crashes):** `user.name.charAt(0)` (`src/Leaderboard.jsx:105`) and `user.username.charAt(0)` / `.toLowerCase()` (`src/Admin/manageUser.jsx:55,126`) throw `TypeError` on missing fields.
- **KI-018 (`src/Leaderboard.jsx:86-90`):** Header grid columns total `10/12` (`col-span-1` + `col-span-7` + `col-span-2`).
- **KI-019 (`src/Profile.jsx:133-139,156`):** File upload `<input type="file">` has an empty handler stub; inline `error` alert at `L156` is unreachable because `L97` returns early on `error`.
- **KI-020 (`src/Challenges.jsx:25`):** Sends `Authorization: Bearer null` when no token is in `localStorage`; uses `window.alert()`.
- **KI-021 (`src/App.jsx:26`):** `/admin/*` routes lack any authentication/role check.
