# Cloud Sync Design and Implementation

**Status:** Design approved and implementation authorized. The frontend, API, Prisma model, and migration are implemented. All six Prisma migrations and the PostgreSQL-backed backend test suite (`8` files / `93` tests) pass against disposable `codenlearn_test`. Production privacy/provider and other release gates remain pending. No deployment has occurred.

**Scope:** Optional, authenticated synchronization of the existing local Study Space document between a learner's devices. Standalone learning must remain fully functional without an account, backend, or network connection.

## 1. Goals and Non-Goals

### Goals
- Keep local Study Space as the working copy and preserve offline use.
- Let a learner explicitly opt in before any Study Space data is uploaded.
- Synchronize the existing validated Study Space document, currently payload schema version 2.
- Detect concurrent edits and never silently overwrite a newer cloud copy.
- Preserve the existing JSON export/import backup flow and its 2 MiB size limit.

### Non-Goals
- Sync challenge submissions, passwords, auth tokens, or server execution data.
- Execute or grade learner code on the server. Current coding-attempt history contains summaries only, not source code.
- Make login mandatory for learning features.

## 2. Data Model

The schema and migration add one `study_space_snapshots` row per user. Migration `0006_study_space_snapshots` has been applied and verified against disposable `codenlearn_test`.

| Field | Purpose |
|---|---|
| `user_id` | Primary key and foreign key to `users.id`; physical account deletion cascades |
| `schema_version` | Study Space document schema version, independent of the sync revision |
| `data` | Validated JSONB Study Space payload |
| `revision` | Monotonically increasing integer used for optimistic concurrency |
| `updated_at` | Server timestamp for diagnostics and UI status |

The server must validate the full payload against an explicit allowlist before storing it. Reject unsupported schema versions, forbidden keys, malformed values, and payloads larger than 2 MiB. The server must not render notes or other user text as HTML.

## 3. API Contract

### `GET /api/study-space` (implemented)

- Requires an authenticated user.
- Reads only that user's row.
- Returns `{ schema_version, revision, updated_at, data }`, or a clear `not_found` response if no snapshot exists.
- Never exposes another user's snapshot through an ID parameter or administrator listing.

### `PUT /api/study-space` (implemented)

- Requires an authenticated user and a validated `{ schema_version, data }` payload.
- Requires `If-Match: "<revision>"` when updating an existing snapshot; create uses `If-None-Match: *`.
- Writes atomically and increments `revision`.
- Returns `409 SYNC_CONFLICT` when the expected revision is stale. The client fetches the latest snapshot before presenting explicit resolution choices; the server never silently merges or overwrites a document.
- Returns `413` for oversized payloads and `400` for invalid schema or version.

The global Express JSON parser remains limited to 100 KiB; the sync route is mounted first with its own 2 MiB parser. The strict Zod allowlist independently enforces the serialized snapshot limit.

## 4. Client Flow and Conflict Behavior

1. Learning continues locally before, during, and after sign-in.
2. The client presents a clear opt-in explaining that notes, learning progress, bookmarks, preferences, review schedules, coding-attempt summaries, and mock-interview summaries will be stored on the service.
3. Before opt-in, no Study Space data is sent to the server.
4. On opt-in and sign-in:
   - If no cloud snapshot exists, offer to upload the current local document.
   - If a snapshot exists and the local document is empty, offer to restore the cloud document.
   - If both contain data, offer **Use this device**, **Use cloud copy**, or **Merge**. Show the cloud timestamp and do not replace either copy until the learner confirms.
5. After initial reconciliation, local updates are debounced and uploaded using the last acknowledged revision. Offline changes remain local and are marked pending.
6. On `409 SYNC_CONFLICT`, fetch the latest cloud snapshot and present the same explicit choices. Never retry by overwriting the cloud revision automatically.
7. Merge reuses the validated local merge rules in `storage.js`; the resulting document is validated before upload.
8. A separate account setting allows opting out and deleting the cloud snapshot while retaining the local copy. Soft-deleting an account removes its snapshot transactionally.

## 5. Privacy and Security Requirements

- Opt-in is explicit and revocable. Sync is disabled by default.
- All sync routes use the existing authenticated user identity; ignore any client-supplied user ID.
- Use TLS in deployment, row-level ownership checks in service logic, request validation, rate limits, and audit-safe logs. Do not log request bodies or Study Space contents.
- Enforce a strict serialized size cap and reject unknown fields rather than storing arbitrary JSON.
- Treat notes and imported local data as private user content. Define retention, account deletion, export, backup, and breach-response policies before production deployment.
- The database provider's encryption-at-rest and backup retention controls must be verified before storing user data.
- Do not store access or refresh tokens inside the Study Space snapshot.

## 6. Versioning and Migration

- Keep the existing Study Space payload's `schemaVersion` independent from the cloud `revision`.
- Validate and migrate local or cloud data through the same supported-version path used by `migrateStudySpace`.
- On a future schema change, migrate a copy and validate before persisting it. Preserve export compatibility and never discard an unsupported newer document silently.
- The Prisma model, migration, sync-specific request schemas, API routes, and frontend consent/reconciliation flows are implemented. Migrations and backend integration tests pass against disposable `codenlearn_test`.

## 7. Required Verification Before Release

- Unit tests cover payload allowlisting and size limits. The backend unit/integration suites pass against disposable `codenlearn_test`.
- Preserve integration coverage for unauthenticated access, cross-user isolation, concurrent updates, create/update preconditions, account deletion, and opt-out deletion; rerun it when the schema or sync flow changes.
- Frontend tests cover consent, offline pending/retry, first-device bootstrap, merge, conflict refresh, account switching, and no data transfer before opt-in; restore and opt-out need database-backed verification.
- Test export/import round trips across supported local and cloud schema versions.
- Run all PostgreSQL tests only against a disposable database; never use production or an unknown connection.

## 8. Decisions Still Required

1. Apply and verify future migrations only against an explicitly disposable PostgreSQL database.
2. Verify retention and provider backup policies before production deployment.
3. Confirm the current signup password policy separately; it is unrelated to this sync design.

## References

- [DATA_AND_STORAGE.md](DATA_AND_STORAGE.md) — local schema, validation, migration, and merge behavior.
- [BACKEND_ARCHITECTURE.md](BACKEND_ARCHITECTURE.md) — current Phase 7 API and security boundaries.
- [BACKEND_REQUIREMENTS.md](../requirements/BACKEND_REQUIREMENTS.md) — detailed `FR-031` / `FR-044` acceptance criteria.
