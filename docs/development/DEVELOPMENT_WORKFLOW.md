# Development Workflow & Approval Model

Defines local setup, batch execution, and the three-tier operation approval model for **Code N Learn**.

---

## 1. Operation Classification & Approval Gates

| Tier | Examples | Approval Required? |
|---|---|---|
| **Read-Only** | Reading `src/`, running `git status` / `git log` / `git diff`, inspecting read-only sibling recovery copies, reviewing docs | **No** (always permitted within scope) |
| **Reversible** | Editing files on an authorized feature branch, adding unit tests, updating docs within the active batch | **Batch Authorization Required** (stay strictly inside active batch scope) |
| **High-Impact** | Installing/removing packages (`npm ci`/`install`/`uninstall`), editing lockfiles, changing `vite.config.js` / `eslint.config.js`, deleting source files, creating Git commits/tags/pushes, changing auth or storage schemas, modifying `master`, deploying | **Explicit Owner Approval Required Every Time** |

---

## 2. R1 Controlled Batch Sequence (Pending Gate R1.1)

Implementation proceeds in small, reviewable batches—never skipping ahead:

1. **B0 (Complete — Read-Only):** Preflight, repo audit, recovery discovery.
2. **Gate R1.1 (Current Hold):** Owner approves `ec18826` baseline, read-only isolation of `CourseWork\Syp`, backup tag + branch, `npm ci`, and B1a start.
3. **B1a:** Run `npm ci`, capture baseline `npm run lint` / `npm run build`, fix `ChallangesAd.jsx:323` syntax error + baseline lint errors only. Stop for review.
4. **B1b:** Fix asset imports (`Userpic.svg`, `Navigation.jsx` logo, `Login`/`SignUp` backgrounds, `Profile.jsx` fallback), Tailwind classes, `Challenges.jsx` spinner, `index.html` title. Stop for review.
5. **B1c:** Explicitly approved cleanup (`vite.config.js.timestamp-...`, `yarn.lock`, optional `App.css`). Stop for review.
6. **B2:** Fix routes (`*` 404, `/python` & `/admin` index routes, lesson/quiz transitions, `PyLesson1Quiz` reload removal, null guards, standalone backend-deferred UI).
7. **B3:** Minimal foundation (`apiConfig.js`, versioned `storage.js`, `<StatusBanner>`/`<Layout>`, Vitest + RTL setup + initial tests).
8. **B4:** Final verification (`lint`, `test`, `build`, `preview` smoke check), `MEMORY.md` / `CHANGELOG.md` update, and release report.

---

## 3. Local Commands (From `package.json`)

> **Status:** Dependencies are installed for the current development workspace. Always rerun the listed commands after the final edit and report the observed result; clean CI installs remain the authoritative reproducibility check.

- `npm ci` — Clean install strictly matching `package-lock.json`
- `npm run dev` — Start Vite dev server
- `npm run lint` — Run ESLint 9 across `.`
- `npm run build` — Production bundle into `dist/`
- `npm run preview` — Serve `dist/` locally for route/asset smoke checks
- `npm test` — *(Planned in B3)* Run Vitest suite
