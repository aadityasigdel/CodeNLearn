# Product Vision, Personas & User Journeys

> **Consolidation Note:** Combines product vision, user personas, and core user journeys into one authoritative product reference to prevent cross-file duplication.

---

## 1. Product Vision

**Code N Learn** exists to give students, self-taught developers, and interview candidates an immediate, zero-friction, browser-based workspace to **learn programming fundamentals, practice coding with automated feedback, and prepare systematically for full-stack technical interviews**—without requiring account registration, paid subscriptions, or server setup.

### Strategic Pillars
1. **Zero-Friction Access (`PR-01`, `PR-02`):** Every core learning module opens immediately in the browser.
2. **Local-First Ownership (`PR-08`, `PR-09`):** Progress, notes, bookmarks, and coding attempts stay in the learner's browser with clean JSON export/restore.
3. **Structured, Reusable Pedagogy (`PR-03`, `PR-04`, `PR-05`):** Clear learning objectives, code examples, active recall, and consistent track progression across Python and 9 Interview Academy domains.
4. **Honest Browser Execution (`PR-06`, `PR-07`):** Responsive Web Worker coding practice (JS → Python → TS) with visible automated tests and explicit trust-boundary transparency.

---

## 2. User Personas

### Persona 1: Maya — University CS / Bootcamp Learner
- **Background:** Second-year student or beginner building Python and JavaScript fluency.
- **Needs:** Clear step-by-step lessons, runnable examples, bite-sized quizzes with instant feedback, and a safe editor to test code without local environment setup headaches.
- **Pain Points in Legacy App:** Broken lesson navigation (`PyLesson2` linking back to `pylesson1quiz`), empty Quizzes 3–5, `PyLesson1Quiz` wiping feedback on reload, and no working code runner.

### Persona 2: Arjun — Junior-to-Mid Full-Stack Interview Candidate
- **Background:** Preparing for technical interviews across JS, TypeScript, React, Node.js/Express, SQL, HTTP/REST, security, Git/DevOps, and System Design.
- **Needs:** Structured conceptual explanations, realistic interview Q&As with hidden model answers and follow-ups, personal notes on weak areas, bookmarks, and timed mock/spaced-repetition drills.
- **Pain Points in Legacy App:** No interview preparation module exists yet; no search, notes, or bookmarks exist.

### Persona 3: Aaditya — Maintainer & Curriculum Author
- **Background:** Project owner modernizing the codebase with AI coding agents and engineering reviews.
- **Needs:** Strict governance, clean separation between React UI and lesson/interview data, automated validation/tests, and safe incremental delivery without breaking `master`.

### Persona 4: Moderator / Instructor *(Deferred — Phase 7)*
- **Background:** Future admin managing multi-user accounts, curated challenges, and reviewed submissions once a secure backend exists.

---

## 3. Core User Journeys

### Journey A: First-Time Learner in Learning Academy (Phases 1–3)
1. Arrives at `/` (`Landing`) → clicks **Get Started** or navigates directly to `/home` or `/python` (no login gate required).
2. Opens Python Beginner Track → reads learning objectives and code examples in `<LessonRenderer>`.
3. Completes interactive `<QuizRunner>` → sees immediate per-question feedback and score without page reload.
4. Bookmarks tricky sections or saves personal study notes → state persists automatically in local storage.

### Journey B: Coding Practice Session (Phase 4)
1. Opens a JavaScript or Python challenge → sees problem statement, starter code, hints, and **visible automated test cases**.
2. Edits solution in CodeMirror 6 → clicks **Run Tests**.
3. Web Worker executes code with timeout/output limits → displays pass/fail per test case, expected vs. actual output, and execution time (or lets user click **Cancel** on an infinite loop).
4. Saves attempt locally in My Study Space history.

### Journey C: Technical Interview Prep & Backup (Phases 5–6 → My Study Space)
1. Selects one of the 9 Interview Academy tracks (e.g., *Node.js & Express* or *Databases*).
2. Studies theory guide → drills Q&A cards using active recall (self-tests before revealing model answer + follow-up questions) and logs confidence rating.
3. Revisits bookmarked/weak items in My Study Space and exports a versioned JSON backup before clearing browser data or switching devices.
