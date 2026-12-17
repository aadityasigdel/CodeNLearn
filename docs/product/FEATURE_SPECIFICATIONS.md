# Feature Specifications

Defines functional scope and target behavior for all five approved product modules (**A–E**), distinguishing **Current Baseline** from **Target Implementation**.

---

## Module A: Learning Academy (Phases 1–3)

- **Current State (`ec18826`):** `src/Python/` contains `PythonIntro`, `PyLesson1`–`5`, `PythonIntroQuiz`, `PyLesson1Quiz`, `PyLesson2Quiz`, and 3 empty stubs (`PyLesson3Quiz`–`5Quiz`). Navigation links between lessons/quizzes are broken (`PyLesson2.jsx:9`, `PyLesson5.jsx:9`), and `PyLesson1Quiz.jsx:108` forces `window.location.reload()`.
- **Target Specification:**
  - Structured course catalog starting with **Python Fundamentals** (repaired, all 6 lessons + 6 quizzes complete).
  - Every course/lesson defines: `id`, `title`, `objectives[]`, `prerequisites[]`, `sections[]` (prose + syntax-highlighted copyable code snippets), `exercises[]`, and linked `quizId`.
  - Shared `<LessonRenderer>` and `<QuizRunner>` replace per-lesson JSX duplication.
  - Per-lesson completion status and best/latest quiz scores persist locally per lesson ID.

---

## Module B: Coding Practice (Phase 4)

- **Current State (`ec18826`):** `src/Challenges.jsx` renders backend-fetched challenges with a plain `<textarea>` and posts to missing `http://localhost:5000/api/challenges/:id/submit`. `codemirror` and `@codemirror/lang-python` are declared in `package.json` but unused.
- **Target Specification:**
  - **Editor:** CodeMirror 6 with language mode switching, accessible ARIA labeling, starter code reset, and configurable font/tab behavior.
  - **Languages (Ordered):**
    1. **JavaScript** (Phase 4A — native JS Web Worker).
    2. **Python** (Phase 4B — lazy-loaded Pyodide Web Worker).
    3. **TypeScript** (Phase 4C — browser transpilation feeding JS Worker).
  - **Execution UX:** Run button, **Cancel** button, execution timer, resource/timeout limits, stdout/stderr panel, expected-vs-actual diff per **visible** test case, hints/explanations drawer, and local attempt history.
  - **Explicit Disclosure:** UI must clearly inform learners that browser-delivered tests are visible and for practice only (authoritative grading requires Phase 7 backend).

---

## Module C: Interview Academy (Phase 5)

- **Current State (`ec18826`):** Not implemented.
- **Target Specification — 9 Approved Tracks:**
  - **5A:** `javascript`, `typescript`, `react`
  - **5B:** `nodejs-express`, `http-rest`, `databases`, `backend-security`
  - **5C:** `git-devops`, `system-design`
- **Capabilities per Track:**
  - Structured theory lessons with practical examples and pitfalls.
  - Interview Q&A bank with difficulty tags, topic tags, expandable model answers, and follow-up questions.
  - Track assessments / active-recall drills and completion tracking.

---

## Module D: My Study Space (Phases 2–3, 6)

- **Current State (`ec18826`):** Only `localStorage.token` and global `quizCompleted`/`score` keys exist.
- **Target Specification:**
  - Unified local dashboard for: course/track progress, saved personal notes (per lesson/topic), bookmarks, saved interview questions, coding attempt history, and UI preferences.
  - **Export / Import Backup:** One-click JSON export with schema version + metadata, and schema-validated JSON import supporting safe restore or conflict warning.
  - **Phase 6 Extensions:** Global search, flashcards, confidence ratings, spaced-repetition review queue, weak-topic flags, and timed mock interviews.
  - **Phase 7 Extension:** Explicit opt-in versioned cloud sync with local/cloud conflict choices; migrations and PostgreSQL integration tests are verified against disposable `codenlearn_test`, while operational release gates remain pending.

---

## Module E: Public Platform (Phases 1–2, 7)

- **Current State (`ec18826`):** `Landing.jsx`, `Home.jsx`, `Navigation.jsx`, `Login.jsx`, `SignUp.jsx`, `Profile.jsx`, `Leaderboard.jsx`, and `Admin/*`.
- **Target Specification:**
  - **Phases 1–6 (Frontend-First):** Polished responsive Landing, Home dashboard, Course/Interview Catalog, Search (Phase 6), 404 page, and explicit "Backend Deferred" notices on legacy auth/leaderboard/admin routes (no broken fake API flows).
  - **Phase 7 (Partial):** Opt-in registration/login, profile, challenge/user administration, human submission review, shared leaderboards, and optional versioned Study Space sync have API/frontend implementations. Migrations and PostgreSQL integration tests are verified against disposable `codenlearn_test`; operational release gates remain. Automated server-side grading and account recovery remain deferred.
