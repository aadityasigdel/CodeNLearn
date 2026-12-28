# Code N Learn

**Code N Learn** (`code-and-learn`) is a browser-based coding education and technical interview preparation platform built with React 18, Vite, Tailwind CSS, and React Router.

> **Current Project Status:** R2–R5 learning features and the approved Phase 7 backend scope are implemented. Frontend tests, lint, content validation, production build, Chromium browser tests, backend integration tests, CI release workflows, and the GitHub Pages deployment have passed. The backend is not deployed.

---

## Purpose & Target Scope

Code N Learn is being modernized into a **frontend-first, local-first** educational platform where core learning features work without registration or a backend server:

1. **Learning Academy (Implemented — Phases 2–3):** Structured Python fundamentals, interactive examples, quizzes, and local course progression.
2. **Coding Practice (Implemented — Phase 4):** In-browser code editor with visible tests, output/error reporting, timeouts, and cancellation for JavaScript, Python, and TypeScript. Browser tests are inspectable and are not secure grading.
3. **Interview Academy (Implemented — Phase 5):** Nine technical tracks with theory, Q&As, model answers, assessments, and active recall.
4. **My Study Space (Implemented — Phases 2–3 / 6):** Browser-local progress, notes, bookmarks, coding summaries, spaced review, mock interviews, and versioned JSON export/import.
5. **Public Platform & Multi-User Features (Partial — Phase 7):** Optional backend accounts, admin management, human-reviewed submissions, shared leaderboards, and explicit opt-in cloud sync. PostgreSQL tests pass against a disposable database; authoritative server-side grading and backend hosting are deferred.

The frontend is installable as a PWA. After one online visit and installation, cached routes, lessons, interview PDFs, and local Study Space data remain available offline. Backend-connected features and first-time Python/TypeScript runtime downloads still require connectivity.

---

## Verified Technology Stack

Verified directly against `package.json`, `package-lock.json`, and `src/`:

- **UI Runtime:** React `^18.3.1`, React DOM `^18.3.1` (JavaScript / JSX)
- **Routing:** `react-router-dom` `^7.4.0` (`BrowserRouter`)
- **Build Tool:** Vite `^8.4.5` with `@vitejs/plugin-react` `^6.4.0`
- **Styling:** Tailwind CSS `^3.4.13`, PostCSS `^8.4.47`, Autoprefixer `^10.4.20`
- **Linting:** ESLint `^9.9.0` (flat config in `eslint.config.js`)
- **HTTP Client:** Native `fetch` through the shared API client
- **Coding UI:** CodeMirror 6, Python language support, and structured practice/interview data modules
- **Optional Backend:** Node.js 22+, Express 5, Prisma `7.10.1`, PostgreSQL, and the Prisma PostgreSQL adapter (`server/package.json`)

*(Original Vite template note preserved: `@vitejs/plugin-react` uses Babel for Fast Refresh.)*

---

## Prerequisites & Local Setup

- **Node.js:** Tested environment has Node `v22.23.2` and npm `11.6.2` (LTS Node 20+ recommended).
- **Package Manager:** `package-lock.json` (`npm`) and `yarn.lock` (`yarn`) are both currently present in the repository. Standardizing on `npm` is proposed in [ADR-008](docs/architecture/ADR/ADR-008-package-manager-policy.md) (awaiting approval before removing `yarn.lock`).

### Commands Defined in `package.json`

The frontend uses the root package scripts; the optional API has an independent `server/package.json` and PostgreSQL migration workflow. Use a disposable database for server integration tests only.

For local container development, copy `server/.env.example` to `server/.env`, provide the required secrets, and set `POSTGRES_USER`, `POSTGRES_PASSWORD`, and `POSTGRES_DB` in the shell or a local compose environment file. Then run `docker compose up --build`. The compose setup is for development and verification; production hosting, backups, and monitoring still require provider-specific configuration.

The `Verify backend container` workflow builds `server/Dockerfile` on pull requests and pushes to `main`; it validates the image without publishing it.

The backend supports instructor-owned course drafts, publish validation, immutable course versions, and instructor/admin content permissions.

Operational procedures and production prerequisites are documented in [`docs/operations/BACKEND_RUNBOOK.md`](docs/operations/BACKEND_RUNBOOK.md).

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

Vitest + React Testing Library are installed. Run the frontend suite with `npx vitest run src/__tests__`; database-independent backend tests run from `server/` using `npx vitest run --config vitest.unit.config.js`. PostgreSQL integration tests require a separately configured disposable test database.

---

## GitHub Pages Deployment

`.github/workflows/static.yml` is the production deployment workflow. On pushes to `main`, it installs the root npm dependencies, runs frontend tests and lint, builds the Vite app under the repository path, adds an SPA `404.html` fallback, uploads only `dist/`, and deploys that artifact in a separate job. `BrowserRouter` uses Vite's `BASE_URL` so project-site deep links resolve correctly.

`.github/workflows/jekyll-gh-pages.yml` validates pull requests and manual runs only; it does not deploy. This prevents a second Pages workflow from racing the production deployment. GitHub Pages hosts the static frontend only; it does not host the optional API.

---

## Repository Structure

```text
CodeNLearn/
├── docs/                 # Product, architecture, requirements, quality, and release docs
├── public/               # Static SPA and browser-worker sandbox assets
├── scripts/              # Build-time content validation
├── server/               # Optional Express API, Prisma schema/migrations, and tests
└── src/
    ├── components/       # Shared layout, learning, practice, and UI components
    ├── context/          # Auth and local Study Space state
    ├── data/             # Structured course, practice, and interview content
    ├── pages/            # Study Space, Practice, and Interview pages
    └── services/         # Persistence, API, validation, and isolated code runners
```

---

## Current Limitations

1. **Integrated release gates:** Automated frontend, browser, backend-unit, and PostgreSQL integration gates pass locally and in the merged PR CI run; editorial review and hosted deployment remain pending.
2. **Deployment verification:** GitHub Actions run #13 successfully built and deployed the Pages artifact; backend hosting remains deferred.
3. **Security / operations:** Frontend production dependencies audit clean. Four Prisma-toolchain findings remain deferred; backend hosting, database retention/encryption controls, and provider privacy settings are not verified.
4. **Deferred product scope:** Automated server-side code grading and account recovery require separate design and approval.

See [docs/quality/KNOWN_ISSUES.md](docs/quality/KNOWN_ISSUES.md) and [docs/quality/TECHNICAL_DEBT.md](docs/quality/TECHNICAL_DEBT.md) for the complete register.

---

## Key Documentation Index

| Document | Purpose |
|---|---|
| [AGENTS.md](AGENTS.md) | Mandatory rules for AI coding agents working in this repo |
| [MEMORY.md](MEMORY.md) | Current state, recovery context & active decisions |
| [REQUIREMENTS.md](REQUIREMENTS.md) | Master requirements specification & traceability |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System architecture, boundaries & target design |
| [ROADMAP.md](ROADMAP.md) | Approved roadmap, phase status, and release gates |
| [SECURITY.md](SECURITY.md) | Threat model, trust boundaries & browser execution limits |
| [TESTING.md](TESTING.md) | Test pyramid, tooling plan & verification rules |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Branching, conventional commits & review standards |
| [docs/audits/LEGACY_AUDIT.md](docs/audits/LEGACY_AUDIT.md) | Verified audit of `CodeNLearn` and sibling recovery references |
| [docs/architecture/ADR/](docs/architecture/ADR/ADR-001-retain-react18-javascript-jsx.md) | Architecture Decision Records (`ADR-001`–`ADR-011`) |

---

## Contribution Guidance

Changes must follow the approval gates and scope in [AGENTS.md](AGENTS.md), [CONTRIBUTING.md](CONTRIBUTING.md), and [docs/development/DEVELOPMENT_WORKFLOW.md](docs/development/DEVELOPMENT_WORKFLOW.md).
