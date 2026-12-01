# Legacy Project & Recovery Audit (`LEGACY_AUDIT.md`)

**Audit Date:** 2026-12-01  
**Primary Repository:** `D:\drive\OneDrive\Documents\Projects\Academic\CodeNLearn` (`master` @ `ec18826`)  
**Mode:** Static inspection & read-only Git/filesystem verification (`node_modules` absent; no commands executed that modify files or Git state)

---

## 1. Executive Summary

**Code N Learn** (`code-and-learn` in `package.json`) is a second-year academic React 18 + Vite 5 + Tailwind CSS 3 + React Router 7 SPA (`41` files in `src/`, including `29` `.jsx` files). Static inspection confirms:
- **Misleading Admin Closing Syntax & Lint Baseline:** `src/Admin/ChallangesAd.jsx:323` contained misleadingly indented `)}` closing `return (` + `function ChallengesAD()` (not a compile blocker — baseline `vite build` succeeded — though duplicated `fetchData` and unreachable submissions state/handlers exist and baseline `eslint` failed with `57` errors).
- **No Backend in `CodeNLearn`:** `Login`, `SignUp`, `Profile`, `Challenges`, `Leaderboard`, and `Admin` hardcode `http://localhost:5000/api/*` (and relative `/api/admin/submissions`), which do not exist in `CodeNLearn`.
- **Standalone Potential:** The React 18/Vite/Tailwind foundation and Python curriculum outline are worth keeping and modernizing incrementally—no rewrite is warranted.

---

## 2. Sibling Recovery Copies Verified (Read-Only)

Inspection of the path embedded inside `vite.config.js.timestamp-1727963987215-6f395ff868feb.mjs:2` located two sibling folders under `D:\drive\OneDrive\Desktop\CourseWork\Syp\`:

1. **`Code And Learn` (Frontend Recovery Copy):**
   - Branch `main` at `ec18826`, remote `https://github.com/aadityasigdel/SYP.git`, `node_modules/` present.
   - Contains **uncommitted staged and unstaged changes across 27 files in `src/`** (`2025-03-27 17:28–17:31`), including implemented `PyLesson3Quiz.jsx`–`5Quiz.jsx`, a 368-line syntax-fixed `ChallangesAd.jsx`, and a client-side email check (`adityasigdel8@gmail.com`) in `Admin/admin.jsx`.
   - **Governance Status:** Preserved **completely untouched as a read-only recovery reference**; not cherry-picked into R1.
2. **`BackEndCodeNLearn` (Recovered Backend):**
   - Express `4.21.2` + `pg 8.13.3` (`Server.js`, 519 lines, `2025-03-27 17:00`).
   - Contains hardcoded PostgreSQL credentials and a placeholder JWT secret (`Server.js:17-25`, **redacted**), lacks SQL schema/migrations, lacks `GET /api/completed-challenges`, and lacks auth/role middleware on challenge CRUD, user management, and submission review endpoints.
   - **Governance Status:** **Deferred until Phase 7** ([ADR-002](../architecture/ADR/ADR-002-backend-deferral.md)).

---

## 3. Feature & Module Condition Summary (`CodeNLearn` at `ec18826`)

| Area | Files | Condition | Key Verified Findings |
|---|---|---|---|
| **Entry & Routing** | `src/main.jsx`, `src/App.jsx` | Partial | No `*` 404 route; no index routes for `/python` or `/admin`; dead links `/forgot-password`, `/create-user`, `/python/pylesson6`. |
| **Public Pages** | `src/Landing.jsx`, `src/Home.jsx`, `src/Navigation.jsx` | Partial | `Landing.jsx:6` case mismatch `userpic.svg` vs `Userpic.svg`; invalid classes `border-1`, `img-cover`; `Navigation.jsx:15` un-imported logo path & omits Python link; `Home.jsx` duplicates Python card twice and uses `href="#"` footer links. |
| **Auth & Profile** | `src/Login.jsx`, `src/SignUp.jsx`, `src/Profile.jsx` | Backend-Dependent | Prod-broken `bg-[url('/src/assets/...')]`; `SignUp` uses `axios`; `Login` stores JWT in `localStorage`; `Profile` missing `/default-profile.jpg` & stub file input. |
| **Challenges & Leaderboard** | `src/Challenges.jsx`, `src/Leaderboard.jsx` | Backend-Dependent | `Challenges` uses `<textarea>` (CodeMirror unused), undefined `.spinner`, `alert()`, sends `Bearer null`; `Leaderboard` `10/12` grid sum & unguarded `user.name.charAt(0)`. |
| **Python Academy** | `src/Python/*` (14 files) | Partial / Broken | Lessons 1–5 + Intro written; Quizzes 3–5 empty stubs; `PyLesson2.jsx:9` links to `pylesson1quiz`; `PyLesson5.jsx:9` links to `pylesson6`; `PyLesson1Quiz.jsx:108` reloads page wiping feedback. |
| **Admin** | `src/Admin/*` (5 files) | Broken / Insecure | `ChallangesAd.jsx:323` misleading closing indentation & dead submissions code; unguarded `/admin/*`; `SubmissionsReview.jsx:58` uses `credentials: "include"`; `AdminNav.jsx` mobile menu omits submissions. |

---

## 4. Dependency & Tooling Audit

- **Direct Dependencies (`package.json`):** `react ^18.3.1`, `react-dom ^18.3.1`, `react-router-dom ^7.4.0`, `axios ^1.8.4` (`SignUp.jsx` only), plus **4 unused runtime packages** (`codemirror ^6.0.1`, `@codemirror/basic-setup ^0.20.0`, `@codemirror/lang-python ^6.1.6`, `framer-motion ^12.4.2`).
- **DevDependencies:** `vite ^5.4.1`, `@vitejs/plugin-react ^4.3.1`, `tailwindcss ^3.4.13`, `postcss ^8.4.47`, `autoprefixer ^10.4.20`, `eslint ^9.9.0`, `@eslint/js ^9.9.0`, `eslint-plugin-react ^7.35.0`, `eslint-plugin-react-hooks ^5.1.0-rc.0`, `eslint-plugin-react-refresh ^0.4.9`, `globals ^15.9.0`, `@types/react ^18.3.3`, `@types/react-dom ^18.3.0`.
- **Lockfiles:** Both `package-lock.json` and `yarn.lock` exist and resolve identical versions for direct dependencies; standardizing on `npm` is proposed in [ADR-008](../architecture/ADR/ADR-008-package-manager-policy.md).
- **Runtime / Lint / Test Status:** **Unverified by execution** (`node_modules/` absent; installation not yet authorized).

---

## 5. Health Baseline (1–10 Summary)

| Functionality | Architecture | Code Quality | Maintainability | UI/UX | Responsiveness | Accessibility | Security | Performance | Testing | Docs (Pre-Phase 0) | Extensibility |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **2** | **3** | **3** | **3** | **4** | **5** | **3** | **2** | **5** | **1** | **1** *(now addressed)* | **2** |
