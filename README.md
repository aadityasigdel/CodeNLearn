# Code N Learn

**Code N Learn** (`code-and-learn`) is a browser-based coding education and technical interview preparation platform built with React 18, Vite, Tailwind CSS, and React Router.

> **Current Project Status (2026-12-01):** **Phase 0 — Pre-Development Documentation & Baseline Recovery.**  
> The repository (`master` at `ec18826`) is a legacy second-year academic frontend prototype undergoing structured modernization. **Do not assume the application runs or builds cleanly today** (see [Known Limitations](#known-limitations) and [docs/quality/KNOWN_ISSUES.md](docs/quality/KNOWN_ISSUES.md)).

---

## Purpose & Target Scope

Code N Learn is being modernized into a **frontend-first, local-first** educational platform where core learning features work without registration or a backend server:

1. **Learning Academy:** Structured programming courses (starting with repaired and completed Python fundamentals), interactive examples, quizzes, and course progression.
2. **Coding Practice (Planned — Phase 4):** In-browser code editor with visible automated test cases, output/error reporting, timeouts, and cancellation (JavaScript first, Python second, TypeScript later).
3. **Interview Academy (Planned — Phase 5):** Nine technical tracks (JavaScript, TypeScript, React, Node.js & Express, HTTP & REST, Databases, Backend Security, Git & DevOps, System Design) with theory, Q&As, model answers, and active recall.
4. **My Study Space (Planned — Phase 2–3 / 6):** Browser-local progress tracking, personal notes, bookmarks, coding history, and versioned JSON export/import.
5. **Public Platform & Multi-User Features (Deferred — Phase 7):** Optional backend restoration, user accounts, cloud sync, admin management, shared leaderboards, and authoritative server-side grading.

---

## Verified Technology Stack

Verified directly against `package.json`, `package-lock.json`, and `src/`:

- **UI Runtime:** React `^18.3.1`, React DOM `^18.3.1` (JavaScript / JSX)
- **Routing:** `react-router-dom` `^7.4.0` (`BrowserRouter`)
- **Build Tool:** Vite `^5.4.1` with `@vitejs/plugin-react` `^4.3.1`
- **Styling:** Tailwind CSS `^3.4.13`, PostCSS `^8.4.47`, Autoprefixer `^10.4.20`
- **Linting:** ESLint `^9.9.0` (flat config in `eslint.config.js`)
- **HTTP Clients Currently in Source:** Native `fetch` and `axios` `^1.8.4` (`src/SignUp.jsx` only)
- **Declared but Currently Unused Packages:** `codemirror`, `@codemirror/basic-setup`, `@codemirror/lang-python`, `framer-motion`

*(Original Vite template note preserved: `@vitejs/plugin-react` uses Babel for Fast Refresh.)*

---

## Prerequisites & Local Setup

- **Node.js:** Tested environment has Node `v22.23.2` and npm `11.6.2` (LTS Node 20+ recommended).
- **Package Manager:** `package-lock.json` (`npm`) and `yarn.lock` (`yarn`) are both currently present in the repository. Standardizing on `npm` is proposed in [ADR-008](docs/architecture/ADR/ADR-008-package-manager-policy.md) (awaiting approval before removing `yarn.lock`).

### Commands Defined in `package.json`

> **Verification Notice:** `node_modules/` is **not installed** in the repository at the current baseline, and package installation/execution has not yet been authorized. The commands below are read from `package.json` and **have not been executed or verified in this environment**.

```bash
# Install dependencies (recommended once authorized)
npm ci

# Start local Vite development server
npm run dev

# Build production bundle into dist/
npm run build

# Preview production bundle locally
npm run preview

# Run ESLint across repository
npm run lint
```

Automated tests (`npm test`) do **not** exist yet; Vitest + React Testing Library setup is planned in **Phase 2 / Release R1** (see [TESTING.md](TESTING.md)).

---

## Repository Structure

```text
CodeNLearn/
├── README.md                  # Project overview & setup (this file)
├── AGENTS.md                  # AI coding-agent operating contract & safety rules
├── MEMORY.md                  # Concise living project memory & current state
├── REQUIREMENTS.md            # Traceable product, functional & NFR index
├── ARCHITECTURE.md            # Current vs. target technical architecture
├── ROADMAP.md                 # Eight-phase modernization roadmap & release gates
├── SECURITY.md                # Threat model, browser sandbox limits & security rules
├── TESTING.md                 # Testing strategy & release verification criteria
├── CONTRIBUTING.md            # Git workflow, commits, PR & review expectations
├── CHANGELOG.md               # Verified commit & release history
├── docs/
│   ├── product/               # Vision, personas, journeys & module specifications
│   ├── architecture/          # Deep-dive technical specs + ADR/ records
│   ├── requirements/          # Detailed FR, NFR, a11y, performance & security specs
│   ├── development/           # Dev workflow, Git workflow, code standards & DoD
│   ├── quality/               # Technical debt, risk register, known issues & content QA
│   ├── releases/              # Release strategy & pre-release checklist
│   └── audits/                # Distilled legacy codebase & recovery audit
├── public/                    # Static unbundled assets (vite.svg)
└── src/
    ├── main.jsx               # React root entry point
    ├── App.jsx                # Top-level BrowserRouter routes
    ├── Admin/                 # Legacy admin UI (unauthenticated, build-broken)
    ├── Python/                # Legacy Python lessons & quizzes (3 quizzes are stubs)
    └── assets/                # Images & SVGs
```

---

## Known Limitations (Current `ec18826` Baseline)

1. **Legacy Admin Dead Code & Lint Baseline:** `src/Admin/ChallangesAd.jsx:323` contained misleadingly indented `)}` closing `return (` + `function ChallengesAD()` (cleaned in `B1a`; did not block `vite build`), alongside unused/unreachable submissions code and `57` baseline ESLint errors (resolved in `B1a`).
2. **No Running Backend:** `Login`, `SignUp`, `Profile`, `Challenges`, `Leaderboard`, and `Admin` issue requests to `http://localhost:5000/api/*` (and relative `/api/admin/submissions`), which has no server in this repository. (A separate legacy backend copy exists in a sibling recovery folder and is intentionally deferred.)
3. **Broken Asset & Route References:** Case-sensitive `./assets/userpic.svg` import (`src/Landing.jsx:6`), un-imported `"src/assets/CodeNLearnLogo.jpeg"` (`src/Navigation.jsx:15`), production-broken Tailwind `bg-[url('/src/assets/...')]` (`Login.jsx`, `SignUp.jsx`), dead route links (`/forgot-password`, `/create-user`, `/python/pylesson6`), and missing 404 / index routes.
4. **Incomplete Python Quizzes:** `PyLesson3Quiz.jsx`–`5Quiz.jsx` are empty placeholder components; `PyLesson1Quiz.jsx` calls `window.location.reload()`, wiping feedback state.
5. **No Automated Tests:** Zero unit, component, or E2E tests exist.

See [docs/quality/KNOWN_ISSUES.md](docs/quality/KNOWN_ISSUES.md) and [docs/quality/TECHNICAL_DEBT.md](docs/quality/TECHNICAL_DEBT.md) for the complete register.

---

## Key Documentation Index

| Document | Purpose |
|---|---|
| [AGENTS.md](AGENTS.md) | Mandatory rules for AI coding agents working in this repo |
| [MEMORY.md](MEMORY.md) | Current state, recovery context & active decisions |
| [REQUIREMENTS.md](REQUIREMENTS.md) | Master requirements specification & traceability |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System architecture, boundaries & target design |
| [ROADMAP.md](ROADMAP.md) | Approved 8-phase roadmap & R1 foundation gating |
| [SECURITY.md](SECURITY.md) | Threat model, trust boundaries & browser execution limits |
| [TESTING.md](TESTING.md) | Test pyramid, tooling plan & verification rules |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Branching, conventional commits & review standards |
| [docs/audits/LEGACY_AUDIT.md](docs/audits/LEGACY_AUDIT.md) | Verified audit of `CodeNLearn` and sibling recovery references |
| [docs/architecture/ADR/](docs/architecture/ADR/ADR-001-retain-react18-javascript-jsx.md) | Architecture Decision Records (`ADR-001`–`ADR-010`) |

---

## Contribution Guidance

All code changes are currently **approval-gated** under the Phase 0 / R1 governance model. Read [AGENTS.md](AGENTS.md), [CONTRIBUTING.md](CONTRIBUTING.md), and [docs/development/DEVELOPMENT_WORKFLOW.md](docs/development/DEVELOPMENT_WORKFLOW.md) before proposing or executing changes.
