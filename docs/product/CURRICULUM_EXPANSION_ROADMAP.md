# Curriculum Expansion Roadmap — Beginner to Job-Ready Developer

> **Goal:** Expand Code N Learn from 28 introductory lessons into a comprehensive, multi-stage developer curriculum with structured lessons, runnable code examples, quizzes, and practice links.

---

## Current Baseline
- **7 Courses, 28 Lessons, 28 Quizzes** (verified by `scripts/validateContent.mjs`):
  - Python Fundamentals (5 lessons, 5 quizzes)
  - JavaScript, C#, Lua, C++, TypeScript, SQL (~3–4 lessons each)

---

## Expansion Phases

### Phase C1 — Python & JavaScript Mastery (Core Tracks)
Expand Python and JavaScript from 4–5 lessons each to **10 lessons + 10 quizzes each**:
1. **Object-Oriented Programming:** Classes, instances, encapsulation, composition vs. inheritance.
2. **Error Handling & Debugging:** Exceptions, custom error types, stack traces, structured logging.
3. **Modules, Packages & Tooling:** Virtual environments / npm, dependency management, linting.
4. **Asynchronous Programming:** Event loop, Promises, `async`/`await`, concurrency patterns.
5. **Testing & Clean Code:** Unit testing (`pytest` / `vitest`), assertions, mocking, refactoring.

### Phase C2 — Software Engineering Foundations (New Course)
Add a dedicated **Software Engineering Foundations** course (6 lessons + 6 quizzes):
1. **Git & Collaboration:** Branching, rebasing, pull requests, Conventional Commits.
2. **HTTP, REST APIs & JSON:** Methods, status codes, headers, pagination, idempotency.
3. **Relational Databases & SQL:** Normalization, joins, transactions, indexing.
4. **Authentication & Web Security:** Hashing, JWTs, cookies, CORS, XSS/CSRF prevention.
5. **Architecture & Clean Boundaries:** Separation of concerns, caching, rate limiting.
6. **Deployment & Observability:** Environment variables, Docker, health checks, logging.

### Phase C3 — Systems & Typed Languages (TypeScript, C#, C++)
Expand TypeScript, C#, and C++ to **8 lessons + 8 quizzes each**:
- **TypeScript:** Generics, utility types, narrowing, discriminated unions, strict mode.
- **C#:** LINQ, async/await (`Task`), interfaces, dependency injection basics.
- **C++:** Pointers & references, RAII, smart pointers, STL containers & algorithms.

### Phase C4 — SQL & Lua Specialization
- **SQL:** Window functions, CTEs, query plans (`EXPLAIN`), indexing strategies.
- **Lua:** Tables & metatables, coroutines, embedding/scripting patterns.

---

## Quality Gate for Every New Lesson
- Clear learning objectives (`objectives[]`).
- Concise conceptual explanation + at least 2 runnable `CodeBlock` examples.
- Matching 4–5 question `QuizRunner` quiz with answer explanations.
- Cross-links to `/practice` challenges and `/interview` tracks via `LearningTopicLinks`.
- Passes `node scripts/validateContent.mjs` with zero errors.
