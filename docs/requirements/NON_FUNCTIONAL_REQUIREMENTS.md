# Non-Functional Requirements

Cross-cutting quality attributes (`NFR-*`) supplementing [ACCESSIBILITY.md](ACCESSIBILITY.md), [PERFORMANCE.md](PERFORMANCE.md), and [SECURITY_REQUIREMENTS.md](SECURITY_REQUIREMENTS.md).

---

| ID | Category | Requirement | Target / Verification Criteria | Phase |
|---|---|---|---|---|
| **NFR-001** | **Maintainability** | Application source must remain **JavaScript and JSX** (`.js`/`.jsx`) without TypeScript migration. | 0 `.ts`/`.tsx` application files in `src/` ([ADR-001](../architecture/ADR/ADR-001-retain-react18-javascript-jsx.md)) | All |
| **NFR-002** | **Reliability** | Application must never fail silently or crash with uncaught `TypeError` on missing optional fields or offline network states. | Null-safe rendering, `<ErrorBoundary>` around routes/lazy chunks, and passing offline RTL tests | Phase 1–2 |
| **NFR-003** | **Compatibility** | Support current evergreen Chromium, Firefox, and Safari/WebKit browsers across desktop and mobile (`>= 375px` width). | Responsive layout checks + Playwright browser matrix (Phase 3+) | Phase 1–4 |
| **NFR-004** | **Portability / Build** | All asset imports and module paths must match exact file casing so Linux/macOS/Windows CI builds succeed identically. | Clean `npm run build` on case-sensitive filesystem | Phase 1 |
| **NFR-005** | **Data Integrity** | Local persistence must use explicit schema versioning (`version: 1`) and atomic safe writes so partial/corrupt updates never erase valid progress. | Unit tests for corrupt JSON recovery & migration | Phase 2–3 |
| **NFR-006** | **Observability (Client)** | Execution runners and API adapters must report structured error categories (`timeout`, `syntax`, `runtime`, `cancelled`, `offline`) cleanly in UI. | Unit tests for error-state formatting; no `window.alert()` | Phase 2, 4 |
| **NFR-007** | **Testability** | Critical business logic (storage, quiz scoring, schema validators, execution adapters, SRS) must be decoupled from DOM rendering for fast unit testing. | Vitest unit coverage + RTL component tests | Phase 2+ |
| **NFR-008** | **Offline Readiness** | Once loaded, Learning Academy, Interview Academy, and My Study Space operate without backend calls; full PWA offline caching is optional later. | Routes function with network disabled after load | Phase 2–3 |
| **NFR-009** | **Accessibility** | Meet **WCAG 2.2 Level AA** targets. | See [ACCESSIBILITY.md](ACCESSIBILITY.md) | Phase 1–5 |
| **NFR-010** | **Performance & Security** | Adhere to defined bundle/execution budgets and client trust boundaries. | See [PERFORMANCE.md](PERFORMANCE.md) & [SECURITY_REQUIREMENTS.md](SECURITY_REQUIREMENTS.md) | Phase 1–7 |

---

## Verification Mapping (`NFR-001`–`NFR-010`)

| ID | Verification / Test Type | Verification Criteria / Evidence | Target Phase (Release) |
|---|---|---|---|
| **NFR-001** | File-extension check / CI lint script | `0` `.ts`/`.tsx` application files under `src/` | All (`R1`–`R6`) |
| **NFR-002** | Vitest + RTL error-boundary & null-prop tests | Zero uncaught `TypeError` on missing fields or failed `fetch`; `<ErrorBoundary>` fallback renders | Phase 1–2 (`R1`) |
| **NFR-003** | Playwright cross-browser & `375px` viewport suite | Passing E2E smoke suite across Chromium, Firefox, WebKit | Phase 1–4 (`R1`–`R3`) |
| **NFR-004** | Production build (`npm run build`) + import case check | Clean Vite build with exact filename casing on case-sensitive filesystems | Phase 1 (`R1`) |
| **NFR-005** | Vitest unit tests (`storage.js`) | Passing tests for `schemaVersion: 1`, forward migration, and corrupt-JSON safe fallback | Phase 2–3 (`R1`–`R2`) |
| **NFR-006** | Vitest unit tests + RTL UI state tests | Runner/API adapters emit structured error categories (`timeout`, `syntax`, `runtime`, `cancelled`, `offline`); zero `window.alert()` calls | Phase 2, 4 (`R1`, `R3`) |
| **NFR-007** | Vitest pure-logic unit suite | Storage, quiz scoring, schema validators, execution formatters, and SRS logic execute in Node/`jsdom` without DOM coupling | Phase 2+ (`R1`–`R6`) |
| **NFR-008** | Playwright offline-network tests & RTL mocked-offline tests | Learning, Interview, and Study Space routes operate with network disabled after initial load | Phase 2–3 (`R1`–`R2`) |
| **NFR-009** | `vitest-axe` / `@axe-core/playwright` + manual keyboard walkthrough | Zero critical WCAG 2.2 AA violations across [ACCESSIBILITY.md](ACCESSIBILITY.md) (`A11Y-001`–`A11Y-010`) | Phase 1–5 (`R1`–`R4`) |
| **NFR-010** | `vite build` size audit, worker tests & security unit/review gates | Meets [PERFORMANCE.md](PERFORMANCE.md) (`PERF-001`–`PERF-008`) and [SECURITY_REQUIREMENTS.md](SECURITY_REQUIREMENTS.md) (`SEC-001`–`SEC-012`) | Phase 1–7 (`R1`–`R6`) |
