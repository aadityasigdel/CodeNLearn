# Frontend Architecture

Defines React 18, Vite 5, Tailwind CSS 3, and React Router 7 conventions for **Code N Learn** ([ADR-001](ADR/ADR-001-retain-react18-javascript-jsx.md)).

---

## 1. Technology Rules

- **JavaScript & JSX Only:** Write application code in `.js` and `.jsx` using React 18 (`StrictMode` in `src/main.jsx`).
- **Vite Asset Handling:**
  - Files inside `src/assets/` **must** be imported via ES module imports (`import logo from "./assets/CodeNLearnLogo.jpeg"`) so Vite hashes and bundles them reliably in production ([Vite Static Asset Handling](https://vite.dev/guide/assets.html), checked `2026-12-01`).
  - Never use un-imported `"src/assets/..."` strings or Tailwind `bg-[url('/src/assets/...')]` (both break in production builds).
  - Reserve `public/` strictly for fixed-name unbundled files (like `vite.svg` or `robots.txt`).
- **Environment Variables:** Expose public client config only via `VITE_*` variables read through `import.meta.env` ([Vite Env Docs](https://vite.dev/guide/env-and-mode.html), checked `2026-12-01`).

---

## 2. Routing & Layouts (React Router v7 Library Mode)

Code N Learn uses `react-router-dom` `^7.4.0` in **Declarative Library Mode** (`<BrowserRouter>`, `<Routes>`, `<Route>`, `<Outlet />`) ([React Router Docs](https://reactrouter.com/start/library/routing), checked `2026-12-01`).

### Target Route Hierarchy (Phases 1–5)
- `/` → `Landing` (Public marketing/intro)
- **App Layout (`<Outlet />` with shared `<Navigation />`):**
  - `/home` → `Home`
  - `/python` → index redirect to `/python/pythonIntro` + `<PythonLayout>` (`pyNav` + `<Outlet />`) for lessons & quizzes
  - `/challenges` / `/practice` → `Challenges` (repaired standalone → Phase 4 Coding Practice)
  - `/interview/*` → Phase 5 Interview Academy (9 tracks)
  - `/study` → Phase 3+ My Study Space (notes, bookmarks, progress, export/import)
  - `/leaderboard`, `/profile`, `/login`, `/signup` → Deferred-mode banners until Phase 7
- `/admin/*` → Isolated legacy admin routes (explicitly marked deferred/non-authoritative until Phase 7)
- `*` → `<NotFound />` (404 fallback)

---

## 3. Incremental Folder Evolution

- **R1 Scope Restraint:** Do **not** perform a massive folder migration of existing `src/*.jsx` files in R1 merely for aesthetics. Keep existing paths stable while introducing only concrete shared modules (`src/services/storage.js`, `src/services/apiConfig.js`, shared layout/status UI, `src/__tests__/`).
- **Phase 3–5 Expansion:** New domains (`interview/`, `practice/`, `study/`, `data/`) follow feature-grouped folders as they are authored:
  - `src/components/ui/` — Shared primitives (`Button`, `Card`, `StatusBanner`, `Spinner`, `ErrorBoundary`)
  - `src/components/learning/` — Shared educational UI (`LessonRenderer`, `CodeBlock`, `QuizRunner`, `FlashcardDeck`)
  - `src/data/` — Structured curriculum & interview data
  - `src/services/` — Storage, API config, search index, execution workers

---

## 4. Error Boundaries, Lazy Loading & State Management

- **Error Boundaries & Lazy Loading:** Wrap lazy-loaded heavy routes (Coding Practice editor, Pyodide runner, Interview tracks) in a class-based `<ErrorBoundary>` **outside** `<Suspense fallback={...}>` so both rendering errors and dynamic chunk-load network errors are caught cleanly ([React `lazy` Docs](https://react.dev/reference/react/lazy), checked `2026-12-01`).
- **State Management:** Use local `useState`/`useReducer` for component UI state and lightweight React Context (`ProgressContext` / `StudySpaceContext`) for shared local-first learner state. Do not add Redux or external state libraries.
- **No Imperative Browser Dialogs:** Replace `window.alert()`, `window.confirm()`, and `window.location.reload()` (`Challenges.jsx`, `PyLesson1Quiz.jsx`, `ChallangesAd.jsx`, `manageUser.jsx`) with React state and accessible UI dialogs/banners.
