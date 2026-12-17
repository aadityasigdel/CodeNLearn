# REQUIREMENTS.md — Traceable Requirements Specification

This is the top-level authoritative requirements index for **Code N Learn**. Detailed specifications live under `docs/requirements/`.

---

## 1. Product Scope & User Types

### Product Scope
Code N Learn is a **frontend-first, local-first** web application delivering structured programming courses (**Learning Academy**), browser-based coding practice (**Coding Practice**), nine technical interview tracks (**Interview Academy**), local study tools (**My Study Space**), and a responsive public catalog (**Public Platform**). Multi-user accounts, cloud sync, admin workflows, shared leaderboards, and hidden server-side grading are explicitly **out of scope until Phase 7**.

### Intended User Types
1. **Self-Directed Learner (Primary):** Students and job seekers studying programming and interview concepts without mandatory sign-up.
2. **Returning Practitioner (Primary):** Learners tracking progress, saving notes/bookmarks, and running mock/spaced-repetition reviews locally.
3. **Platform Maintainer / Curriculum Author:** Developers and educators adding validated structured content, tests, and fixes.
4. **Administrator *(Deferred — Phase 7)*:** Content/user/submission moderator once a trusted backend exists.

*(See [docs/product/PRODUCT_VISION.md](docs/product/PRODUCT_VISION.md) for detailed personas and user journeys.)*

---

## 2. Approved Product Requirements (`PR-*`)

| ID | Requirement | Priority | Target Phase | Status |
|---|---|---|---|---|
| **PR-01** | Core learning content must be accessible without registration | **P0** | Phase 1–3 | Implemented; integrated release gate pending |
| **PR-02** | The platform must support personal study and public access | **P0** | Phase 1–3 | Implemented for local-first learning; integrated release gate pending |
| **PR-03** | Existing Python material must be preserved and improved | **P1** | Phase 1, 3 | Implemented in structured curriculum |
| **PR-04** | Learning content must be data-driven and reusable | **P0** | Phase 2–3 | Implemented; build/test validation passes |
| **PR-05** | Interview Academy must support all nine selected tracks | **P1** | Phase 5 (5A–5C) | Implementation complete; content-quality and release gates pending |
| **PR-06** | Coding Practice must provide an editor and automated visible tests | **P1** | Phase 4 | Implementation complete; release gate pending |
| **PR-07** | JavaScript and Python execution come before TypeScript execution | **P1** | Phase 4 (4A→4B→4C) | Implementation complete; release gate pending |
| **PR-08** | Learners can save progress, notes and bookmarks locally | **P1** | Phase 2–3 | Implemented; integrated release gate pending |
| **PR-09** | Learners can export and restore their data | **P1** | Phase 2–3 | Implemented; integrated release gate pending |
| **PR-10** | Search, spaced repetition and mock interviews are later enhancements | **P2** | Phase 6 | Implementation complete; R5 release gate pending |
| **PR-11** | Multi-user accounts, cloud synchronization and administration require a future backend | **P3** | Phase 7 | Partial: accounts/admin/cloud-sync APIs and frontend integration are implemented; database integration verification and release gates remain |

---

## 3. Core Technical & Governance Constraints

- **TC-01:** Keep application source in **JavaScript and JSX** (React 18 + Vite 5 + Tailwind CSS 3 + React Router 7); do not migrate the app to TypeScript ([ADR-001](docs/architecture/ADR/ADR-001-retain-react18-javascript-jsx.md)).
- **TC-02:** Use stable, immutable IDs for all lessons, topics, questions, quizzes, and challenges.
- **TC-03:** Separate content, presentation, execution, and persistence boundaries.
- **TC-04:** Use versioned local storage schemas (`cnl:v1:*`) and safe schema-validated import/export.
- **TC-05:** Do not expose non-functional backend-dependent features (`Login`, `SignUp`, `Profile`, `Challenges` API submit, `Leaderboard`, `Admin`) as if they work in standalone mode.
- **TC-06:** Never treat client-side route guards as security authorization, and never treat Web Workers as a complete security sandbox.

---

## 4. Detailed Requirement Specifications Index

| Domain | ID Prefix | Authoritative Document |
|---|---|---|
| Functional Requirements | `FR-001` – `FR-032` | [docs/requirements/FUNCTIONAL_REQUIREMENTS.md](docs/requirements/FUNCTIONAL_REQUIREMENTS.md) |
| Non-Functional Requirements | `NFR-001` – `NFR-010` | [docs/requirements/NON_FUNCTIONAL_REQUIREMENTS.md](docs/requirements/NON_FUNCTIONAL_REQUIREMENTS.md) |
| Accessibility (WCAG 2.2 AA) | `A11Y-001` – `A11Y-010` | [docs/requirements/ACCESSIBILITY.md](docs/requirements/ACCESSIBILITY.md) |
| Performance Budgets | `PERF-001` – `PERF-008` | [docs/requirements/PERFORMANCE.md](docs/requirements/PERFORMANCE.md) |
| Security Requirements | `SEC-001` – `SEC-013` | [docs/requirements/SECURITY_REQUIREMENTS.md](docs/requirements/SECURITY_REQUIREMENTS.md) |

---

## 5. High-Level Traceability Matrix

| Product Req | Functional Reqs | Architecture Section | Roadmap Phase | Verification / Test Basis |
|---|---|---|---|---|
| `PR-01`, `PR-02` | `FR-001`–`FR-005` | [ARCHITECTURE.md §3, §5](ARCHITECTURE.md) | Phase 1–2 (R1) | Standalone route smoke tests (no backend) |
| `PR-03`, `PR-04` | `FR-006`–`FR-011` | [CONTENT_ARCHITECTURE.md](docs/architecture/CONTENT_ARCHITECTURE.md) | Phase 2–3 | Schema validation tests + `<QuizRunner>` RTL tests |
| `PR-05` | `FR-017`–`FR-020` | [CONTENT_ARCHITECTURE.md](docs/architecture/CONTENT_ARCHITECTURE.md) | Phase 5 (5A–5C) | Track filtering, model-answer toggle & content QA |
| `PR-06`, `PR-07` | `FR-012`–`FR-016` | [CODING_EXECUTION_ARCHITECTURE.md](docs/architecture/CODING_EXECUTION_ARCHITECTURE.md) | Phase 4 (4A–4C) | Worker timeout/cancel tests + JS/Py/TS runner tests |
| `PR-08`, `PR-09` | `FR-021`–`FR-025` | [DATA_AND_STORAGE.md](docs/architecture/DATA_AND_STORAGE.md) | Phase 2–3 | Versioned `storage.js` round-trip & malformed-import tests |
| `PR-10` | `FR-026`–`FR-029` | [SYSTEM_OVERVIEW.md](docs/architecture/SYSTEM_OVERVIEW.md) | Phase 6 | Search index, SRS interval & mock timer unit tests |
| `PR-11` | `FR-030`–`FR-032` | [API_INTEGRATION.md](docs/architecture/API_INTEGRATION.md) | Phase 7 | Integration, RBAC & server-sandbox security tests |

---

## 6. Assumptions & Explicit Out-of-Scope Items

### Assumptions
- Target learners use modern evergreen desktop or mobile browsers supporting ES modules, `localStorage`, and Web Workers.
- Pyodide and future CodeMirror bundles can be loaded lazily from static hosting/CDN without breaking offline-cached navigation once loaded.

### Out of Scope (Until Phase 7 Unless Explicitly Approved)
- User registration/login enforcement for study features.
- Shared global leaderboards, instructor submission review, and admin CRUD panels.
- Server-side hidden test cases, anti-cheat proctoring, or multi-device cloud sync.
