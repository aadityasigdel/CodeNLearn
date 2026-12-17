# ADR-005: Local Persistence Strategy (`localStorage` v1 Behind Storage Adapter)

- **ADR Number:** ADR-005
- **Title:** Versioned `localStorage` Adapter with IndexedDB Migration Path
- **Status:** Proposed
- **Date:** 2026-12-01

## Context
`PR-08` and `PR-09` require persisting lesson/quiz progress, notes, bookmarks, coding attempts, and preferences locally with export/import support. Currently only `PyLesson1Quiz.jsx:93-94` uses un-namespaced `localStorage` keys (`"quizCompleted"`, `"score"`).

## Problem
Should Code N Learn use `localStorage` or `IndexedDB` as its initial persistence engine?

## Decision Drivers
- Simplicity and reliability in R1/Phase 2 without heavy wrapper dependencies.
- Synchronous availability vs. ~5 MB storage limit (`localStorage` per MDN).
- Safe schema migration and JSON backup/restore (`NFR-005`).

## Considered Options
1. **Versioned `localStorage` (`cnl:v1:*`) Behind Adapter Interface (Proposed):** Wrap `localStorage` in `src/services/storage.js` with `schemaVersion`, `try/catch` guards, and schema-validated export/import; migrate heavy logs (e.g., large coding history) to IndexedDB only if usage approaches quota.
2. **IndexedDB Directly from R1 (e.g., `idb`):** Asynchronous object store supporting larger blobs from day one.

## Trade-Offs & Consequences
- **Advantages:** Zero external dependencies in R1; trivial JSON serialization for export/import; clean unit testing with `jsdom` in Vitest; avoids premature IndexedDB transaction/upgrade boilerplate.
- **Disadvantages:** `localStorage` is synchronous, unavailable inside Web Workers, and capped around ~5 MB per origin (so coding attempt history must cap retained snapshots per challenge).
- **Migration Implication:** Exposing repository methods (`getStudySpace`, `saveNote`, etc.) in `storage.js` allows moving to IndexedDB in Phase 4/6 with minimal UI impact.

## Security Implications
Both `localStorage` and `IndexedDB` are readable by any XSS script on the origin. Store no secrets; sanitize/validate all imported JSON payloads (`SEC-004`, `SEC-005`).

## References
- [MDN Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API) (checked `2026-12-01`)
- [MDN IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) (checked `2026-12-01`)
- [OWASP HTML5 Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html) (checked `2026-12-01`)
