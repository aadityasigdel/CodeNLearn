# Release Strategy

Defines how the eight-phase modernization roadmap ([ROADMAP.md](../../ROADMAP.md)) ships safely as incremental, verifiable releases.

---

## 1. Release Train (R1–R6)

> **Scope Distinction:** **R1–R5** (Phases 0–6) are frontend-first, local-first releases requiring no backend server. **R6** (Phase 7) is the optional backend/public expansion release.

| Release | Scope | Roadmap Phases | Primary Deliverable | Key Gate |
|---|---|---|---|---|
| **R1** | **Stable Foundation** | Phases 0–2 | Recoverable repo, compilable/navigable standalone SPA, Vitest suite, content schemas, storage boundary, docs & ADRs | Gate R1.1 → B1a/b/c → B2 → B3 → B4 → Phase 2 schema checks |
| **R2** | **Learning Academy** | Phase 3 | Data-driven Learning Academy, repaired/completed Python (6 lessons + 6 quizzes), notes, bookmarks, JSON export/import | Schema validation + persistence tests |
| **R3** | **Coding Practice** | Phase 4 (4A → 4B → 4C) | Browser Coding Practice: CodeMirror 6 + JS Worker (4A) → Pyodide Worker (4B) → TypeScript (4C) | Worker timeout/cancel & memory tests |
| **R4** | **Interview Academy** | Phase 5 (5A → 5B → 5C) | Interview Academy across all 9 tracks | [CONTENT_QUALITY_STANDARD.md](../quality/CONTENT_QUALITY_STANDARD.md) + a11y checks |
| **R5** | **Advanced Learning** | Phase 6 | Global search, flashcards, confidence tracking, spaced repetition, timed mock interviews | SRS & search accuracy tests + storage quota audit |
| **R6** | **Public Expansion (Optional)** | Phase 7 | Optional backend, PostgreSQL, auth/RBAC, cloud sync, server grading, shared leaderboard | Security review + API/sandbox tests |

---

## 2. Versioning & Feature Deferral Policy

- Adopt **Semantic Versioning (`v0.1.0` for R1, `v0.x.0` across pre-1.0 releases, `v1.0.0` at full Learning + Coding + Interview Academy readiness)**.
- Every release must be deployable standalone as a static bundle without breaking existing saved `cnl:v1` local user data (forward schema migrations required before altering storage shapes).
- Incomplete or backend-dependent capabilities must remain clearly labeled as **Deferred** rather than exposing broken controls.
