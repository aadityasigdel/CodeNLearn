# ADR-004: Separate Structured Educational Content from UI Components

- **ADR Number:** ADR-004
- **Title:** Data-Driven Content Architecture Independent of React UI
- **Status:** Accepted
- **Date:** 2026-12-01

## Context
In `ec18826`, the Python curriculum is duplicated across 14 JSX files (`src/Python/PythonIntro.jsx`, `PyLesson1`–`5.jsx`, `PythonIntroQuiz.jsx`, `PyLesson1Quiz`–`5Quiz.jsx`), causing inconsistent layouts, broken next-lesson URLs, and 3 empty stub files. Expanding to Coding Practice and 9 Interview Academy tracks under this pattern is unsustainable.

## Problem
How should lessons, quizzes, challenges, and interview tracks be authored and rendered?

## Decision Drivers
- `PR-04`: Content must be data-driven and reusable.
- Enable schema validation, deterministic progress tracking via stable IDs, and future client-side search (Phase 6).
- Keep R1 focused on stabilization; execute Python data migration in Phase 2–3.

## Considered Options
1. **Structured JS/JSON Data Modules + Shared Renderers (Accepted):** Store lessons, quizzes, challenges, and interview Q&As as versioned data objects rendered by `<LessonRenderer>`, `<QuizRunner>`, and `<TrackViewer>`.
2. **MDX Files Compiled per Lesson:** Author each lesson as an `.mdx` component.
3. **Continue Hardcoding JSX Pages:** Copy-paste React components per topic.

## Trade-Offs & Consequences
- **Advantages:** Single place to fix UI/accessibility/copy-code bugs; build-time Vitest validation catches broken quiz answers or duplicate IDs; trivially powers search and progress calculation.
- **Disadvantages:** Requires designing and documenting schemas upfront ([CONTENT_ARCHITECTURE.md](../CONTENT_ARCHITECTURE.md)) and migrating existing `src/Python/` prose in Phase 3.

## Security Implications
Structured plain-text/code-block schemas avoid raw HTML injection; if Markdown rendering is introduced in Phase 3–5, sanitize output or use safe AST-to-React renderers without `dangerouslySetInnerHTML`.

## References
- [docs/architecture/CONTENT_ARCHITECTURE.md](../CONTENT_ARCHITECTURE.md)
- [docs/quality/CONTENT_QUALITY_STANDARD.md](../../quality/CONTENT_QUALITY_STANDARD.md)
