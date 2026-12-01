# Code Standards

Coding conventions for **Code N Learn** aligned with React 18, Vite 5, Tailwind CSS 3, and `eslint.config.js`.

---

## 1. Language & Module Standards

- **JavaScript & JSX Only:** Write source files in `.js` / `.jsx` using ESM (`import` / `export`) ([ADR-001](../architecture/ADR/ADR-001-retain-react18-javascript-jsx.md)).
- **Naming Conventions (For New/Refactored Files):**
  - React components: `PascalCase.jsx` (e.g., `NotFound.jsx`, `QuizRunner.jsx`).
  - Utilities/services/hooks: `camelCase.js` (e.g., `storage.js`, `useProgress.js`).
  - Content data modules: `kebab-case.js` or `kebab-case.json` matching stable IDs.
  - Legacy typos (`ChallangesAd.jsx`, `manageUser.jsx`, `pyNav.jsx`, `admin.jsx`) should only be renamed in dedicated, route-verified cleanup steps so imports don't break mid-batch.

---

## 2. React & Vite Rules

- **Assets:** Always ES-import files from `src/assets/` with **exact case matching** (`./assets/Userpic.svg`, never `./assets/userpic.svg` or `"src/assets/..."`).
- **No Unnecessary `import React`:** `eslint.config.js` enables `react/jsx-runtime`; avoid unused `React` default imports unless calling `React.*` directly.
- **Null-Safe Rendering:** Guard optional API/storage fields (`user?.name?.charAt(0) ?? "?"`).
- **No Imperative Browser Hacks:** Avoid `window.alert()`, `window.confirm()`, and `window.location.reload()` in UI flows.
- **Error Boundaries & Cleanup:** Clean up timers, listeners, and Web Workers in `useEffect` return callbacks.

---

## 3. Styling & Accessibility Standards

- Use valid Tailwind v3 utility classes only (avoid nonexistent classes like `border-1`, `img-cover`, or unreferenced `.spinner`).
- Every form control must pair `<label htmlFor="...">` with `id="..."`.
- Never remove focus rings (`focus:outline-none`) without providing visible `focus-visible:ring-*` styling.
- Keep `prefers-reduced-motion` support on animations.

---

## 4. Linting Discipline

- Target zero ESLint errors and resolve `react/no-unescaped-entities`, `no-unused-vars`, and `react/prop-types` warnings cleanly according to `eslint.config.js`.
- Never add blanket `/* eslint-disable */` file headers to silence real defects.
