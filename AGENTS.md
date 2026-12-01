# AGENTS.md — AI Coding Agent Governance Contract

This file defines mandatory operating rules for every AI coding agent working in `D:\drive\OneDrive\Documents\Projects\Academic\CodeNLearn` (**Code N Learn**). Compliance with these rules overrides speed or convenience.

---

## 1. Authoritative Source-of-Truth Hierarchy

When documents disagree or context is ambiguous, consult documents in this exact precedence order:

1. [REQUIREMENTS.md](REQUIREMENTS.md) — Approved product scope & requirements (`PR-*`, `FR-*`, `NFR-*`).
2. [ARCHITECTURE.md](ARCHITECTURE.md) — Approved technical design & system boundaries.
3. [ROADMAP.md](ROADMAP.md) — Approved 8-phase delivery sequence & release gates.
4. `AGENTS.md` (this file) — Operating rules and safety boundaries.
5. `docs/architecture/ADR/` — Recorded architectural decisions and statuses.
6. [MEMORY.md](MEMORY.md) — Current repository state and continuity notes.
7. Supporting specifications under `docs/`.

**Important:** Source code and verified tool output are the authority on *what currently exists*. Never assume a documented target feature already exists in `src/`.

---

## 2. Mandatory Inspection Before Any Work

Before proposing or writing code, an agent **must**:
1. Read [MEMORY.md](MEMORY.md), [ROADMAP.md](ROADMAP.md), and the relevant section of [ARCHITECTURE.md](ARCHITECTURE.md) and [REQUIREMENTS.md](REQUIREMENTS.md).
2. Run `git status` and `git branch` to confirm the active branch and working-tree cleanliness.
3. Inspect the actual target source files in `src/` (never rely solely on filenames or memory).
4. Verify exact package versions in `package.json` and lockfiles before importing or referencing libraries.

---

## 3. Core Architecture & Technology Constraints

- **Application Language:** Keep all application source code in **JavaScript and JSX** (`.js` / `.jsx`) per baseline technical constraint `TC-01` in [REQUIREMENTS.md](REQUIREMENTS.md); **do not migrate the application to TypeScript** unless explicitly approved ([ADR-001](docs/architecture/ADR/ADR-001-retain-react18-javascript-jsx.md), currently *Proposed — Pending Owner Confirmation*). TypeScript support is planned only as a future *target execution language* inside Coding Practice (Phase 4).
- **Framework Baseline:** Preserve React 18, Vite 5, Tailwind CSS 3, and React Router 7 unless an ADR explicitly approves a change.
- **Frontend-First / Local-First:** Core learning, coding practice, interview prep, notes, and bookmarks must function **without a backend or user registration**.
- **No Unnecessary Complexity:** Do not introduce Redux, heavy state frameworks, microservices, ORMs, or premature abstractions without a concrete current or immediately planned consumer.
- **Content Separation (Phase 2+):** New or migrated educational content (lessons, quizzes, interview tracks, challenges) must live in structured data modules decoupled from React UI components.
- **No Fake Backend Features:** Never leave broken `http://localhost:5000` calls masquerading as working features in standalone mode.

---

## 4. Security & Trust-Boundary Rules

Follow [SECURITY.md](SECURITY.md) and [docs/requirements/SECURITY_REQUIREMENTS.md](docs/requirements/SECURITY_REQUIREMENTS.md):

1. **Zero Secret Exposure:** Never copy, log, commit, or reproduce credentials, passwords, API keys, database strings, or JWT secrets—including any values observed in `CourseWork\Syp\BackEndCodeNLearn`.
2. **Client-Side Guards Are Not Authorization:** Never treat React route guards (`<ProtectedRoute>`, `<AdminRoute>`) or `localStorage` checks as security boundaries. Real authorization requires a trusted backend (Phase 7).
3. **Browser Execution Is Not a Secure Server Sandbox:** Web Workers protect UI responsiveness only; browser-delivered tests are inspectable by the user and must never be labeled hidden or tamper-proof.
4. **Sanitize Untrusted Content:** Never use `dangerouslySetInnerHTML` on unsanitized Markdown, HTML, user notes, or imported JSON data. Validate schemas and URL schemes (`http:`/`https:` only) on all imports and profile inputs.
5. **No Auth Token Anti-Patterns:** When Phase 7 backend auth is introduced, avoid storing long-lived sensitive session tokens in `localStorage` if `HttpOnly`, `Secure`, `SameSite` cookies are viable; never send `Authorization: Bearer null`.

---

## 5. Dependency & Package-Manager Policy

- Both `package-lock.json` and `yarn.lock` currently exist in the repo. **Do not delete either lockfile or switch package managers without explicit approval** ([ADR-008](docs/architecture/ADR/ADR-008-package-manager-policy.md)).
- Do not install, upgrade, or remove packages (`npm install`, `npm update`, `yarn add`, etc.) unless the current batch explicitly authorizes dependency changes.
- Major dependency upgrades (e.g., React 18→19, Vite 5→6+, Tailwind 3→4) require a separate ADR and explicit owner approval.

---

## 6. Coding & Testing Conventions

Follow [docs/development/CODE_STANDARDS.md](docs/development/CODE_STANDARDS.md) and [TESTING.md](TESTING.md):

- Use ES module imports for all static assets inside `src/assets/` (never string paths like `"src/assets/..."` or Tailwind `bg-[url('/src/assets/...')]`).
- Match exact filename casing on all imports (Windows is case-insensitive; Linux CI/hosting builds fail on case mismatches).
- Do not use `window.alert()`, `window.confirm()`, or `window.location.reload()` in new/refactored React flows; use accessible inline/modal UI and React state.
- Every new/repaired interactive feature requires corresponding unit/component tests (once Vitest + RTL are installed in R1/Phase 2).
- **Never claim tests, lint, or builds passed unless you actually executed them after your final edit and observed zero failures.**

---

## 7. Git Safety & Approval Gates

Operations are classified per [docs/development/DEVELOPMENT_WORKFLOW.md](docs/development/DEVELOPMENT_WORKFLOW.md):

- **Read-Only Operations** *(inspecting files, `git status`, `git log`, read-only checks)*: Permitted anytime within repository/authorized read-only recovery scope.
- **Reversible Operations** *(creating approved docs, editing approved files on a feature branch, adding tests)*: Permitted **only within the currently authorized batch/scope**.
- **High-Impact Operations** *(installing/removing dependencies, modifying lockfiles, changing build config, deleting source files, modifying `master`, creating commits/tags/pushes, altering auth or persistence schemas, deploying)*: **Require explicit user approval.**

### Strictly Prohibited Without Explicit Authorization

AI agents must **NEVER**:
1. Rewrite large modules or perform unapproved rewrites without evidence and batch approval.
2. Delete files without documented justification and explicit approval.
3. Modify unrelated functionality outside the active batch.
4. Expose secrets, credentials, or tokens in code, logs, or docs.
5. Assume missing backend endpoints exist or invent API responses.
6. Claim tests, lint, or builds passed without executing them.
7. Commit, tag, push, rebase, `reset --hard`, or alter Git history without explicit authorization.
8. Change package managers or delete `package-lock.json` / `yarn.lock` unprompted.
9. Copy or cherry-pick uncommitted files from `D:\drive\OneDrive\Desktop\CourseWork\Syp\Code And Learn` or `BackEndCodeNLearn` into `CodeNLearn` without explicit reconciliation approval.
10. Modify either sibling recovery directory (`Code And Learn` or `BackEndCodeNLearn`).

---

## 8. Handling Uncertainty & Documentation Updates

- **When Blocked or Uncertain:** Stop immediately, report exact verified facts vs. unknowns, and request owner/reviewer approval rather than guessing.
- **Reporting Requirements:** Every completed work batch must report: exact files created/modified, commands actually run with verbatim pass/fail results, unverified items, and remaining risks.
- **Keeping Docs Current:** After any approved milestone or batch completion, update [MEMORY.md](MEMORY.md) and [CHANGELOG.md](CHANGELOG.md), and update [docs/quality/KNOWN_ISSUES.md](docs/quality/KNOWN_ISSUES.md) / [docs/quality/TECHNICAL_DEBT.md](docs/quality/TECHNICAL_DEBT.md) if defects were resolved or newly discovered.
