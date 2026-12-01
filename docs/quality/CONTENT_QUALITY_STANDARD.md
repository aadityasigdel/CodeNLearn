# Content Quality Standard

Editorial and technical quality rules for all educational material authored in **Learning Academy** (Phase 3), **Coding Practice** (Phase 4), and **Interview Academy** (Phase 5).

---

## 1. Learning Academy Lesson Standard

Every lesson must include:
1. **Clear Scope & Prerequisites:** 2–4 measurable learning objectives and accurate prerequisite lesson IDs.
2. **Accurate, Runnable Code Snippets:** Every code block must be syntactically valid, cleanly indented (fixing legacy template-literal indentation like `src/Python/PyLesson2.jsx:37-44`), and clearly show expected output.
3. **Conceptual + Practical Balance:** Explain *why* a construct exists, common beginner mistakes, and a concrete exercise.
4. **Aligned Assessment:** Linked quiz questions must test comprehension from the lesson itself without trick wording or ambiguous options, and every question must include a concise `explanation`.

---

## 2. Coding Practice Challenge Standard (Phase 4)

Every challenge must include:
1. **Unambiguous Problem Statement:** Clear input types, return value expectations, constraints, and edge cases (empty inputs, negative numbers, duplicates).
2. **Working Starter Code & Reference Solution:** Maintainers must verify that the reference solution passes 100% of `visibleTests` inside the target language Web Worker.
3. **Meaningful Visible Tests:** At least 3–5 test cases covering normal cases, boundary cases, and invalid/edge cases—with clear failure messages.
4. **Progressive Hints:** 1–2 non-spoiler hints plus a post-attempt explanation.

---

## 3. Interview Academy Standard (Phase 5 — 9 Tracks)

Covers: **JavaScript, TypeScript, React, Node.js & Express, HTTP & REST, Databases, Backend Security, Git & DevOps, System Design**.

Every track and Q&A item must satisfy:
1. **Current Technical Accuracy:** Grounded in current official language/framework/standard semantics (no outdated myths or deprecated APIs presented as current best practice).
2. **Structured Model Answers:** Concise summary answer + deeper engineering rationale + trade-offs/pitfalls (never one-line trivia without explanation).
3. **Follow-Up Readiness:** At least 1–2 realistic interviewer follow-up questions per core Q&A.
4. **Difficulty & Tag Calibration:** Tagged accurately as `Foundational`, `Intermediate`, or `Senior/System` with specific topic tags for search and weak-topic analytics.
5. **Security & Architecture Honesty:** Security and system-design answers must clearly state real trade-offs (e.g., CAP/consistency trade-offs, XSS/CSRF mitigations, indexing costs).
