# Content Architecture

Defines how **Code N Learn** separates educational content from React presentation components ([ADR-004](ADR/ADR-004-content-separated-from-ui.md), `PR-04`).

---

## 1. Problem & Principle

Currently (`ec18826`), Python lessons and quizzes are hardcoded inside 14 separate JSX components (`PythonIntro.jsx`, `PyLesson1`–`5.jsx`, `PythonIntroQuiz.jsx`, `PyLesson1Quiz`–`5Quiz.jsx`), causing massive duplication, broken navigation links, and empty stub files.

**Core Rule:** Educational content is **structured data**; React components are **reusable renderers**. Adding a new lesson, quiz, coding challenge, or interview track must require authoring data—not duplicating JSX page boilerplate.

---

## 2. Stable Identifier Convention

All content entities use immutable, URL-safe, lowercase kebab-case IDs so learner progress, notes, and bookmarks never break when titles or order change:

- **Course ID:** `python-fundamentals`
- **Lesson IDs:** `py-intro`, `py-01-basics`, `py-02-control-flow`, `py-03-functions`, `py-04-error-handling`, `py-05-libraries`
- **Quiz IDs:** `quiz-py-intro`, `quiz-py-01`, ...
- **Challenge IDs:** `js-sum-array`, `python-sum-list`, ...
- **Interview Track IDs (9 Approved):** `javascript`, `typescript`, `react`, `node-express`, `http-rest`, `databases`, `backend-security`, `git-devops`, `system-design`
- **Interview Item IDs:** `javascript-q-closure`, `react-q-state-snapshot`, ...

---

## 3. Target Content Schemas (Phase 2–5)

### 3.1 Lesson Schema (`src/data/courses/<courseId>/`)
- `schemaVersion: 1`
- `id`, `courseId`, `order`, `slug`, `title`, `estimatedMinutes`
- `objectives: string[]` (measurable learning outcomes)
- `prerequisites: string[]` (lesson IDs)
- `blocks[]`: typed content blocks (`paragraph`, `heading`, `list`, `callout`, `code` with `{ language, code, caption }`, `exercise` with `{ prompt, hint }`)
- `quizId: string | null`

### 3.2 Quiz Schema
- `schemaVersion: 1`, `id`, `lessonId` (or `trackId`), `title`, `passingScore`
- `questions[]`: `{ id, prompt, options: string[], correctIndex: number, explanation: string }`

### 3.3 Challenge Schema (Phase 4)
- `schemaVersion: 1`, `id`, `title`, `difficulty` (`beginner` | `intermediate` | `advanced`), `language` (`javascript` | `python` | `typescript`), `prompt`, `starterCode`, `entryFunction`, `hints: string[]`, `explanation`, `visibleTests: [{ id, name, input, expected, assertionType }]`

### 3.4 Interview Track & Q&A Schema (Phase 5)
- Track metadata: `{ schemaVersion: 1, id, title, stage ("5A"|"5B"|"5C"), category, description, sources[], concepts[], questions[], assessment }`
- Concept guide: `{ id, title, summary, exampleLanguage, example, pitfall, tags[] }`
- Q&A entry: `{ id, prompt, difficulty, tags[], answer: { summary, rationale, tradeoffs }, followUps[] }`
- Assessment: `{ id, title, passingScore, questions: [{ id, prompt, options[], correctIndex, explanation }] }`

---

## 4. Content Versioning & Validation

- Every content bundle carries `schemaVersion` so renderers fail cleanly if an unexpected format is encountered.
- **Build/Test-Time Validation:** Curriculum, practice, and interview schema validators run in frontend tests; the build-time content script rejects invalid course, challenge, or interview data before production builds. Interview validation enforces supported schema version, all nine stable track IDs, unique interview content IDs, HTTPS references, required explanations/examples/pitfalls, calibrated follow-ups, and valid assessment bounds.
  - Curriculum validation checks required course/lesson/quiz fields, identifier relationships, and quiz answer bounds.
  - Practice validation checks required challenge fields, supported languages, reference solutions, named-test counts, and hint/explanation content.
