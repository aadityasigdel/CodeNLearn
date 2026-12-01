# Data and Storage Architecture

Defines the local-first persistence strategy, schema versioning, backup/restore design, and future storage migration path ([ADR-005](ADR/ADR-005-local-persistence-strategy.md)).

---

## 1. Storage Comparison: `localStorage` vs. `IndexedDB`

Evaluated against MDN Web Docs ([MDN Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API), [MDN IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API), checked `2026-12-01`):

| Criterion | `localStorage` | `IndexedDB` | Impact for Code N Learn |
|---|---|---|---|
| **Capacity** | Typically `~5 MB` per origin | Quota-based (large share of free disk space; best-effort unless persistent storage granted) | Text progress, notes, bookmarks, and SRS metadata fit comfortably under `1 MB` in `localStorage` |
| **API Model** | Synchronous key-value strings | Asynchronous structured object store | Sync `localStorage` is simple for React init; async adapter interface lets us swap to IndexedDB later |
| **Web Worker Access** | **Unavailable** in Web Workers | **Available** in Web Workers | Code runners don't write storage directly; main thread persists attempt history via `postMessage` results |
| **Security** | Same-Origin Policy; readable by any XSS payload | Same-Origin Policy; readable by any XSS payload | Never store passwords, secrets, or sensitive PII in either ([OWASP HTML5 Security](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html)) |

**Decision (`ADR-005`, Proposed):** Start with **`localStorage` (`cnl:v1:*`) behind a repository/storage adapter interface (`src/services/storage.js`)**. Keep the adapter boundary clean so large attempt histories or offline content packs can migrate to IndexedDB in Phase 4/6 without rewriting UI components.

---

## 2. Local Data Schema (`cnl:v1:study-space`)

```json
{
  "schemaVersion": 1,
  "updatedAt": "2026-12-01T00:00:00.000Z",
  "progress": {
    "lessons": {
      "py-01-basics": { "completed": true, "completedAt": "..." }
    },
    "quizzes": {
      "quiz-py-01": { "bestScore": 9, "total": 10, "lastAttemptAt": "..." }
    },
    "interview": {
      "iv-js-event-loop-01": { "confidence": "good", "nextReviewAt": "...", "repetitions": 2 }
    }
  },
  "notes": {
    "py-01-basics": { "content": "...", "updatedAt": "..." }
  },
  "bookmarks": ["py-02-control-flow", "iv-react-useeffect-02"],
  "codingAttempts": {
    "ch-js-sum-array": [{ "timestamp": "...", "language": "javascript", "passed": true, "code": "..." }]
  },
  "preferences": {
    "theme": "light",
    "editorFontSize": 14
  }
}
```

*Migration from legacy `ec18826`:* Legacy `PyLesson1Quiz.jsx:93-94` wrote un-namespaced `"quizCompleted"` and `"score"` keys. R1 namespacing moves to `cnl:v1:*` and safely ignores or migrates legacy keys without crashing.

---

## 3. Versioning, Migration, Export & Import

1. **Safe Read/Parse:** Wrap `localStorage.getItem` / `JSON.parse` in `try/catch` (handles Private Browsing restrictions, quota errors, and corrupted JSON). On corruption, preserve raw backup key if possible and fall back cleanly to default state with a user-visible warning.
2. **Forward Migrations:** `migrateStudySpace(raw)` upgrades `schemaVersion < CURRENT` sequentially via pure, unit-tested functions.
3. **JSON Export:** Downloads `code-n-learn-backup-YYYY-MM-DD.json` containing `{ app: "code-n-learn", schemaVersion, exportedAt, data }`.
4. **Safe JSON Import:**
   - Enforces file size cap (`<= 2 MB`).
   - Validates JSON syntax, `app` identifier, supported `schemaVersion`, and expected field types via an explicit allowlist validator.
   - Strips dangerous object keys (`__proto__`, `constructor`, `prototype`).
   - Rejects invalid files **before** mutating live `localStorage`.
   - Offers explicit user choice: **Replace** vs. **Merge** (keeping newer timestamps/higher quiz scores).
