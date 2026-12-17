# TESTING.md — Testing Strategy & Release Verification

> **Consolidation Note:** This file is the single authoritative testing strategy and execution specification for **Code N Learn** (incorporating the `TEST_STRATEGY` scope so testing rules are not duplicated under `docs/`).

---

## 1. Current vs. Planned Test Infrastructure

| Layer | Current Baseline (`ec18826`) | Target Stack (R1 / Phase 2+) |
|---|---|---|
| **Test Runner** | **None** (`package.json` has no `test` script) | **Vitest** (`npm test` for frontend tests under `src/`; backend tests via `npm --prefix server test`) |
| **Component / DOM Testing** | **None** | **React Testing Library** (`@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event` v14+, `jsdom`) |
| **Browser E2E Testing** | **None** | **Playwright** (`@playwright/test` with Vite `webServer` config) — Phase 3+ |
| **Lint / Static Check** | ESLint `^9.9.0` configured (`npm run lint`), **unexecuted** (`node_modules` missing) | `npm run lint` + build-time content schema validation |

*Verification disclosure: No tests exist or have been executed in the current `ec18826` baseline.*

---

## 2. Testing Philosophy & Pyramid

1. **Unit Tests (Fast, High Coverage):** Pure business logic—storage serialization/migration, JSON import validation, quiz scoring, content schema validators, spaced-repetition intervals, and execution result formatters.
2. **Component & Integration Tests (Vitest + RTL + `user-event`):** Interactive React flows using realistic user interactions (`userEvent.setup()` per [Testing Library `user-event` Docs](https://testing-library.com/docs/ecosystem-user-event/), checked `2026-12-01`)—navigation toggles, quiz submission without `reload()`, route rendering, error boundaries, and offline/backend-deferred states.
3. **End-to-End Tests (Playwright, Phase 3+):** Critical cross-page browser journeys running against `npm run dev` / `npm run preview` via Playwright's `webServer` ([Playwright `webServer` Docs](https://playwright.dev/docs/test-webserver), checked `2026-12-01`), including real Web Worker execution and local storage persistence across reloads.

---

## 3. Specialized Test Requirements

### 3.1 Standalone / Offline Verification (R1–R5 / Phases 1–6)
- Every public and learning route (`/`, `/home`, `/python/*`, `/challenges`, `/leaderboard`, `/profile`, `/login`, `/signup`, `/admin/*`, `*` 404) **must** render without uncaught exceptions when `VITE_API_URL` is unset or network requests fail.
- Mock `fetch` failure / network-offline states in RTL tests to verify graceful fallback banners rather than blank screens or `TypeError` crashes.

### 3.2 Persistence & Export/Import Tests (Phase 2–3)
- Round-trip export → clear storage → import restore produces identical learner progress, notes, and bookmarks.
- Corrupted JSON, unknown schema versions, oversized payloads, and prototype-pollution keys (`__proto__`) must fail safely without overwriting valid existing data.

### 3.3 Coding Execution Sandbox Tests (Phase 4)
- **Normal Execution:** Passing/failing visible test cases return accurate expected vs. actual output.
- **Infinite Loop / Timeout:** Worker terminates cleanly within the configured timeout without freezing the main UI thread.
- **Manual Cancellation:** Clicking Cancel immediately aborts execution and resets runner status to idle.
- **Output Flood:** Excess `console.log` / `print()` output is truncated gracefully at the configured limit.
- **Runtime Errors & Syntax Errors:** Uncaught exceptions format line/error info clearly without crashing the runner component.

### 3.4 Accessibility & Browser Compatibility Checks
- **Automated A11y Checks:** Integrate `vitest-axe` / `@axe-core/playwright` (Phase 3+) to catch missing `alt` text, unlabeled inputs, invalid ARIA roles, and contrast issues against **WCAG 2.2 AA** ([docs/requirements/ACCESSIBILITY.md](docs/requirements/ACCESSIBILITY.md)).
- **Keyboard Smoke Checks:** Verify full `Tab` / `Shift+Tab` / `Enter` / `Escape` navigation on mobile menus, quiz radios, modal dialogs, and CodeMirror editors.
- **Browser Matrix:** Latest evergreen Chromium, Firefox, and Safari/WebKit (plus 375px mobile viewport checks).

---

## 4. Test Data Management

- Use deterministic fixture factories for lessons, quizzes, interview Q&As, and challenges in `src/test/fixtures/` (Phase 2+).
- Never depend on live external APIs or real user credentials in unit/component tests.
- The backend integration suite uses a disposable PostgreSQL database. Set `TEST_DATABASE_URL` in the shell or in the ignored `server/.env.test`; its database name must contain `test`. The suite applies migrations and truncates its tables, so never point it at development or production data.
- Root `npm test` intentionally discovers only frontend tests under `src/`. Run the backend suite separately with `npm --prefix server test` when its disposable database is configured.

---

## 5. Release Verification Policy

Before any release or batch is declared complete:
1. Run `npm run lint` → 0 errors.
2. Run `npm test` → all frontend tests pass, with no skipped assertions hiding failures.
3. When backend changes are in scope and a disposable database is configured, run `npm --prefix server test` → all backend unit and integration tests pass.
4. Run `npm run build` → clean Vite production build.
5. Smoke-test `npm run preview` across affected routes without a backend running.
6. Report **only** commands actually executed after the final edit. See [docs/releases/RELEASE_CHECKLIST.md](docs/releases/RELEASE_CHECKLIST.md).
