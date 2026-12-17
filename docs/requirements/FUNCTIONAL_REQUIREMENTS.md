# Functional Requirements

Traceable functional requirements (`FR-*`) derived from approved product requirements (`PR-01`–`PR-11` in [REQUIREMENTS.md](../../REQUIREMENTS.md)).

---

## 1. Public Access & Navigation (`PR-01`, `PR-02`)

| ID | Requirement | Acceptance Criteria | Phase |
|---|---|---|---|
| **FR-001** | Core navigation & landing | Landing (`/`) and Home (`/home`) render with HTTP 200 and zero uncaught errors without auth tokens/redirects, and expose working `<Link>` controls to Learning Academy (`/python`), Coding Practice (`/challenges`), Interview Academy (`/interview` once delivered in R4/Phase 5), and My Study Space (`/study` once delivered in R2/Phase 3). | Phase 1–2 (R1) |
| **FR-002** | Standalone startup | Application starts, builds, and navigates across all routes when no backend server is running and `VITE_API_URL` is unset. | Phase 1 |
| **FR-003** | Predictable routing & 404 | Unknown routes render a 404 page with navigation back to `/` and `/home`; `/python` and `/admin` resolve index routes cleanly. | Phase 1 |
| **FR-004** | Honest deferred states | When `VITE_API_URL` is unset, backend-dependent routes (`/login`, `/signup`, `/profile`, `/leaderboard`, `/admin/*`, and legacy API submit) render a visible standalone/deferred status notice, issue zero failing `localhost:5000` fetches, and throw zero uncaught exceptions. | Phase 1 (R1) |
| **FR-005** | Responsive navigation | Desktop and mobile viewports (down to `375px`) provide collapsible navigation menus for top bar and course sidebars. | Phase 1–3 |

---

## 2. Learning Academy (`PR-03`, `PR-04`)

| ID | Requirement | Acceptance Criteria | Phase |
|---|---|---|---|
| **FR-006** | Structured lesson schema | Courses, modules, lessons, and quizzes load from validated structured data files decoupled from React JSX. | Phase 2–3 |
| **FR-007** | Repaired Python curriculum | All 6 Python lessons (Intro + Lessons 1–5) and all 6 quizzes render cleanly with accurate forward/backward navigation and normalized code formatting. | Phase 1, 3 |
| **FR-008** | Lesson metadata & code copy | Each lesson displays learning objectives, prerequisites, and syntax-highlighted code snippets with a one-click copy action. | Phase 3 |
| **FR-009** | Reusable quiz engine | `<QuizRunner>` supports radio selection, submission validation, instant score + per-question feedback without page reload, and retake reset. | Phase 3 |
| **FR-010** | Per-lesson progress | Completing a lesson or quiz records status and best score under that item's stable ID (never overwriting a single global key). | Phase 2–3 |
| **FR-011** | Curriculum schema validation | Automated test verifies unique IDs, valid quiz answer indices, and non-empty required fields across all data files. | Phase 2–3 |

---

## 3. Coding Practice (`PR-06`, `PR-07`)

| ID | Requirement | Acceptance Criteria | Phase |
|---|---|---|---|
| **FR-012** | Code editor & starter code | Challenge workspace renders CodeMirror 6 with starter code, reset-to-starter button, and hints/explanation toggle. | Phase 4 |
| **FR-013** | Common execution contract | All language runners implement the same request/status/result/cancel interface. | Phase 4 |
| **FR-014** | JavaScript runner (first) | Executes JS code inside a Web Worker against visible test cases, reporting pass/fail, expected vs. actual output, logs, and errors. | Phase 4A |
| **FR-015** | Python runner (second) | Lazy-loads Pyodide inside a Web Worker and executes Python challenges with visible loading state, timeouts, and cancellation. | Phase 4B |
| **FR-016** | TypeScript runner (later) | Transpiles TS in-browser and executes via the controlled JS worker runner. | Phase 4C |

---

## 4. Interview Academy (`PR-05`)

| ID | Requirement | Acceptance Criteria | Phase |
|---|---|---|---|
| **FR-017** | Nine technical tracks | Supports JS, TS, React, Node.js/Express, HTTP/REST, Databases, Backend Security, Git/DevOps, and System Design across staged 5A–5C releases. | Phase 5 |
| **FR-018** | Theory & practical examples | Each track renders schema-validated conceptual guides where every concept entry contains explanatory prose, at least one formatted code or architecture example block, and at least one common-pitfall note. | Phase 5 (R4) |
| **FR-019** | Q&A bank with active reveal | Interview questions support filtering by track/difficulty, hidden-until-revealed model answers, and follow-up prompts. | Phase 5 |
| **FR-020** | Track assessments | Each track offers conceptual assessment quizzes and calculates track readiness/completion %. | Phase 5 |

---

## 5. My Study Space & Learning Intelligence (`PR-08`, `PR-09`, `PR-10`)

| ID | Requirement | Acceptance Criteria | Phase |
|---|---|---|---|
| **FR-021** | Local progress persistence | Lesson completion, quiz scores, interview track progress, and coding attempt history persist across browser reloads. | Phase 2–4 |
| **FR-022** | Personal notes | Learners can create, edit, and delete plain-text/Markdown notes attached to any lesson or interview topic ID. | Phase 3 |
| **FR-023** | Bookmarks & saved questions | Learners can bookmark/unbookmark lessons, challenges, and interview questions and view them in My Study Space. | Phase 3, 5 |
| **FR-024** | JSON data export | Learners can export all Study Space data as a timestamped, schema-versioned `.json` file. | Phase 2–3 |
| **FR-025** | Schema-validated JSON import | Importing a backup validates schema version and structure before applying, rejecting malformed files safely without corrupting existing state. | Phase 2–3 |
| **FR-026** | Client-side search | Instant search filters across lessons, challenges, and interview Q&As by keyword and track. | Phase 6 |
| **FR-027** | Flashcards & confidence rating | Learners can drill interview Q&As as flashcards and record confidence (`Again` / `Hard` / `Good` / `Easy`). | Phase 6 |
| **FR-028** | Spaced repetition & weak topics | Deterministic scheduler queues due review items and surfaces low-confidence/low-score weak topics. | Phase 6 |
| **FR-029** | Timed mock interviews | Learners can select one or more tracks, question count, and countdown duration; an active timer decrements without blocking UI, concludes the session automatically on timeout (or manual finish), and outputs a summary showing attempted vs. unattempted questions and self-rated/revealed results. | Phase 6 (R5) |

---

## 6. Public Platform Expansion — Deferred (`PR-11`)

| ID | Requirement | Acceptance Criteria | Phase |
|---|---|---|---|
| **FR-030** | Accounts & server auth | Optional registration/login, profile management, and admin routes use server-verified access tokens, rotating refresh cookies, and server-side RBAC. | Phase 7 (implemented; disposable-database integration tests pass; release gates pending) |
| **FR-031** | Cloud sync | Users explicitly opt in to synchronize their validated Study Space snapshot across devices; versioned revisions prevent silent overwrites, and users can restore, upload, merge, resolve conflicts, or delete the cloud copy while retaining local data. | Phase 7 (implemented; PostgreSQL tests pass against disposable database; operational gates pending) |
| **FR-032** | Submissions, leaderboard & admin | Human-reviewed challenge submissions feed the shared leaderboard; admin routes are gated server-side. Automated grading is explicitly deferred to a separate security design/ADR. | Phase 7 (API/UI implemented; disposable-database integration tests pass; release gates pending) |

---

## 7. Individual Functional Requirement Verification Mapping

| ID | Parent `PR` | Primary Test / Verification Type | Target Phase (Release) |
|---|---|---|---|
| **FR-001** | `PR-01`, `PR-02` | Vitest + RTL route render & link assertions; `vite preview` smoke check | Phase 1–2 (`R1`) |
| **FR-002** | `PR-01`, `PR-02` | Vitest + RTL (`VITE_API_URL` unset) + `npm run build` + `vite preview` smoke check | Phase 1 (`R1`) |
| **FR-003** | `PR-01`, `PR-02` | Vitest + RTL router tests (`/unknown`, `/python`, `/admin`) | Phase 1 (`R1`) |
| **FR-004** | `PR-01`, `PR-02` | Vitest + RTL (`fetch` spy asserting 0 `localhost:5000` calls & deferred notice text) | Phase 1 (`R1`) |
| **FR-005** | `PR-01`, `PR-02` | RTL menu-toggle keyboard/ARIA tests + `375px` viewport Playwright/manual check | Phase 1–3 (`R1`–`R2`) |
| **FR-006** | `PR-03`, `PR-04` | Vitest schema loader tests + RTL `<LessonRenderer>` component tests | Phase 2–3 (`R1`–`R2`) |
| **FR-007** | `PR-03` | RTL route/navigation tests for Intro + Lessons 1–5 & Quizzes 1–6 | Phase 1, 3 (`R1`–`R2`) |
| **FR-008** | `PR-03`, `PR-04` | RTL `<LessonRenderer>` / `<CodeBlock>` clipboard-copy interaction tests | Phase 3 (`R2`) |
| **FR-009** | `PR-03`, `PR-04` | RTL + `user-event` `<QuizRunner>` submit, feedback, score & retake tests (no `reload()`) | Phase 3 (`R2`) |
| **FR-010** | `PR-03`, `PR-08` | Vitest storage unit tests + RTL quiz completion state tests per lesson ID | Phase 2–3 (`R1`–`R2`) |
| **FR-011** | `PR-04` | Vitest build/test-time curriculum schema validator tests (unique IDs, valid indices) | Phase 2–3 (`R1`–`R2`) |
| **FR-012** | `PR-06` | RTL workspace tests (starter code render, reset button, hints toggle) | Phase 4 (`R3`) |
| **FR-013** | `PR-06`, `PR-07` | Vitest contract tests across execution adapters (`run`, `cancel`, status transitions) | Phase 4 (`R3`) |
| **FR-014** | `PR-06`, `PR-07` | Vitest worker adapter tests + Playwright real Web Worker JS execution tests | Phase 4A (`R3`) |
| **FR-015** | `PR-06`, `PR-07` | Playwright lazy-load Pyodide Worker tests (progress state, timeout, cancel) | Phase 4B (`R3`) |
| **FR-016** | `PR-06`, `PR-07` | Vitest/Playwright TS transpiler-to-JS-worker tests | Phase 4C (`R3`) |
| **FR-017** | `PR-05` | Vitest track registry/schema tests verifying all 9 track IDs (`5A`–`5C`) | Phase 5 (`R4`) |
| **FR-018** | `PR-05` | Vitest concept-schema tests + RTL `<TrackViewer>` rendering tests | Phase 5 (`R4`) |
| **FR-019** | `PR-05` | RTL + `user-event` filter, model-answer reveal & follow-up toggle tests | Phase 5 (`R4`) |
| **FR-020** | `PR-05` | Vitest track-readiness calculation unit tests + RTL assessment quiz tests | Phase 5 (`R4`) |
| **FR-021** | `PR-08` | Vitest `storage.js` persistence tests + Playwright reload persistence tests | Phase 2–4 (`R1`–`R3`) |
| **FR-022** | `PR-08` | Vitest storage note CRUD tests + RTL note editor create/edit/delete tests | Phase 3 (`R2`) |
| **FR-023** | `PR-08` | Vitest bookmark toggle tests + RTL My Study Space listing tests | Phase 3, 5 (`R2`, `R4`) |
| **FR-024** | `PR-09` | Vitest JSON export payload structure & schema-version unit tests | Phase 2–3 (`R1`–`R2`) |
| **FR-025** | `PR-09` | Vitest round-trip & malformed/oversized/`__proto__` import rejection tests | Phase 2–3 (`R1`–`R2`) |
| **FR-026** | `PR-10` | Vitest search-index query/filter unit tests + RTL search input tests | Phase 6 (`R5`) |
| **FR-027** | `PR-10` | RTL + `user-event` flashcard flip & confidence rating persistence tests | Phase 6 (`R5`) |
| **FR-028** | `PR-10` | Vitest deterministic SRS interval & weak-topic ranking unit tests | Phase 6 (`R5`) |
| **FR-029** | `PR-10` | Vitest fake-timer countdown tests + RTL mock interview summary tests | Phase 6 (`R5`) |
| **FR-030** | `PR-11` | Backend API auth/session integration & RBAC authorization tests | Phase 7 (`R6`) |
| **FR-031** | `PR-11` | API sync contract & local-to-cloud merge integration tests | Phase 7 (`R6`) |
| **FR-032** | `PR-11` | Isolated server grading sandbox tests, leaderboard & admin RBAC API tests | Phase 7 (`R6`) |
