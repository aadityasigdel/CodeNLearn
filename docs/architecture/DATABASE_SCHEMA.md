# DATABASE_SCHEMA.md — PostgreSQL Schema & Migration Plan (Phase 7 / R6)

Authoritative schema design for the Phase 7 backend ([BACKEND_ARCHITECTURE.md](BACKEND_ARCHITECTURE.md)), managed entirely through Prisma migrations ([ADR-011](ADR/ADR-011-backend-technology-stack.md)). This replaces the legacy backend's undocumented `users` / `challenges` / `user_challenges` tables (`API_INTEGRATION.md §2`, finding 1 — no SQL migration files existed for them).

---

## 1. Entity-Relationship Overview

```text
users ───< submissions >─── challenges
  │             │
  │             └── reviewed_by → users (nullable, admin who reviewed)
  │
  ├───< refresh_tokens
  └──── study_space_snapshots (one optional row per user)
```

- One user has many submissions (one per challenge, enforced unique).
- One challenge has many submissions.
- A submission is reviewed by at most one admin user.
- A user has many refresh tokens (one per active device/session, for revocation).
- A user has at most one optional Study Space snapshot; soft deletion removes it transactionally and physical deletion cascades.
- `leaderboard` is a **view**, not a table — it is derived from `users.score`, which is itself a cached counter updated on submission approval (see §4) rather than computed on every leaderboard read, to keep that public, unauthenticated, likely-hot endpoint cheap.

---

## 2. Tables

### `users`
| Column | Type | Constraints |
|---|---|---|
| `id` | `uuid` | PK, `default gen_random_uuid()` |
| `username` | `text` | unique, not null |
| `email` | `text` | unique, not null |
| `password_hash` | `text` | not null — Argon2id output, never plaintext |
| `role` | `user_role` enum (`learner`, `admin`) | not null, default `learner` |
| `company` | `text` | nullable |
| `bio` | `text` | nullable |
| `profile_picture` | `text` | nullable — validated server-side as `https:`/`http:` only (`SEC-003`) before save |
| `phone` | `text` | nullable |
| `score` | `integer` | not null, default `0` — cached, incremented on submission approval |
| `created_at` | `timestamptz` | not null, default `now()` |
| `updated_at` | `timestamptz` | not null, auto-updated on write |
| `deleted_at` | `timestamptz` | nullable — soft delete, see `BACKEND_ARCHITECTURE.md §6` |

Indexes: unique on `username`, unique on `email`, index on `deleted_at` (to cheaply filter active users).

### `refresh_tokens`
| Column | Type | Constraints |
|---|---|---|
| `id` | `uuid` | PK |
| `user_id` | `uuid` | FK → `users.id`, not null, `on delete cascade` |
| `token_hash` | `text` | not null — SHA-256 of the raw token; the raw token is never stored, only its hash (mirrors password-hash practice so a DB leak alone doesn't grant session takeover) |
| `expires_at` | `timestamptz` | not null |
| `revoked_at` | `timestamptz` | nullable — set on logout or rotation |
| `replaced_by_id` | `uuid` | nullable, self-referencing FK — supports rotation-chain / reuse-detection |
| `created_at` | `timestamptz` | not null, default `now()` |

Indexes: index on `user_id`, index on `token_hash`, index on `expires_at` (for a scheduled cleanup job).

### `challenges`
| Column | Type | Constraints |
|---|---|---|
| `id` | `uuid` | PK |
| `title` | `text` | not null |
| `description` | `text` | not null |
| `difficulty` | `challenge_difficulty` enum (`Beginner`, `Intermediate`, `Advanced`) | not null |
| `created_by` | `uuid` | FK → `users.id`, nullable (admin who authored it) |
| `created_at` | `timestamptz` | not null, default `now()` |
| `updated_at` | `timestamptz` | not null, auto-updated on write |

Indexes: index on `difficulty` (matches the existing frontend's per-difficulty filter in `ChallangesAd.jsx`/`Challenges.jsx`).

### `submissions`
Replaces the ambiguous overlap between the legacy `user_challenges` table and the separately-fetched `/api/admin/submissions` the frontend already expects — this single table is both "my completed challenges" and "admin submissions to review."

| Column | Type | Constraints |
|---|---|---|
| `id` | `uuid` | PK |
| `challenge_id` | `uuid` | FK → `challenges.id`, not null, `on delete cascade` |
| `user_id` | `uuid` | FK → `users.id`, not null, `on delete cascade` |
| `submitted_code` | `text` | not null |
| `status` | `submission_status` enum (`pending`, `approved`, `rejected`) | not null, default `pending` |
| `feedback` | `text` | nullable — set by reviewer |
| `reviewed_by` | `uuid` | FK → `users.id`, nullable |
| `reviewed_at` | `timestamptz` | nullable |
| `submitted_at` | `timestamptz` | not null, default `now()` |

Constraints: **unique on `(challenge_id, user_id)`** — one active submission per learner per challenge; a re-submit is an `UPDATE` back to `pending` (clears `feedback`/`reviewed_by`/`reviewed_at`), not a new row. This directly fixes the legacy ambiguity flagged in `API_INTEGRATION.md` between per-challenge completion state and the admin review queue — both now read from the same row.

Indexes: index on `user_id` (for "my completed challenges"), index on `status` (admin queue, pending-first).

### `study_space_snapshots`

| Column | Type | Constraints |
|---|---|---|
| `user_id` | `uuid` | PK and FK → `users.id`, `on delete cascade`; identifies the owner without accepting a client-supplied ID |
| `schema_version` | `integer` | not null, positive; Study Space payload version, independent of sync revision |
| `data` | `jsonb` | not null; strict allowlisted Study Space schema v2, maximum 2 MiB |
| `revision` | `integer` | not null, positive, default `1`; incremented on every accepted update |
| `updated_at` | `timestamptz` | not null, server-managed timestamp |

The authenticated routes read only the caller's row. Create/update uses `If-None-Match: *` or `If-Match: "<revision>"`; stale updates return `409` and the client fetches the latest snapshot before offering conflict choices. Opt-out deletes the remote snapshot and retains local data.

---

## 3. Enums

```sql
CREATE TYPE user_role AS ENUM ('learner', 'admin');
CREATE TYPE challenge_difficulty AS ENUM ('Beginner', 'Intermediate', 'Advanced');
CREATE TYPE submission_status AS ENUM ('pending', 'approved', 'rejected');
```

(Expressed here as Prisma `enum` blocks in `schema.prisma`; Prisma generates the equivalent `CREATE TYPE` statements in the migration.)

---

## 4. `leaderboard` View

```sql
CREATE VIEW leaderboard AS
SELECT id, username, score
FROM users
WHERE deleted_at IS NULL
ORDER BY score DESC;
```

`users.score` is incremented inside the same transaction as a submission's approval (`status: pending → approved`), not recomputed from a `COUNT`/`SUM` over `submissions` on every leaderboard read — this keeps `/api/leaderboard` (public, unauthenticated, cacheable) cheap regardless of submission volume.

---

## 5. Migration Plan

Managed via `prisma migrate dev` (local) / `prisma migrate deploy` (CI/production) against `schema.prisma` as the single source of truth. Planned migration sequence:

| Migration | Contents |
|---|---|
| `0001_init` | `user_role`, `challenge_difficulty` enums; `users` table |
| `0002_refresh_tokens` | `refresh_tokens` table |
| `0003_challenges` | `challenges` table |
| `0004_submissions` | `submission_status` enum; `submissions` table + unique constraint |
| `0005_leaderboard_view` | `leaderboard` view (Prisma migrations support raw SQL for views via a migration's generated SQL file, edited before `migrate dev` applies it) |
| `0006_study_space_snapshots` | One optional versioned Study Space snapshot per user |
| `0007_master_indexing_and_audit` | Partial covering leaderboard index, active-user & case-insensitive unique email/username indexes, `pg_trgm` GIN search indexes, pending/approved submission indexes, unique `refresh_tokens.token_hash`, and `audit_logs` table |

Each migration file is committed to version control under `server/prisma/migrations/`, reviewable in the same way application code is reviewed — this is the concrete fix for the legacy backend's complete absence of migration files (`API_INTEGRATION.md §2`, finding 1).
All six migrations, including the Study Space snapshot migration, have been applied and verified against disposable `codenlearn_test`. `prisma/seed.js` is separate development-only seed data, not a migration.

## Course catalog and enrollment (Milestone A)

Migration `0010_courses_enrollments` adds published/draft/archived courses, ordered modules and lessons, and unique learner enrollments. Course publication is admin-controlled; learners can list published courses, enroll once, and list their own enrollments. Content payloads remain JSON at this boundary so the existing frontend curriculum can be migrated deliberately rather than duplicated implicitly.

Migration `0011_assessment_engine` adds administrator-authored multiple-choice assessments, ordered questions, learner-owned attempts, answer records, score/pass results, retry limits, and indexes for learner history. Correct answers are not returned by learner-facing assessment responses.

---

## 6. Data Integrity & Security Notes

- All foreign keys use `on delete cascade` where the child row is meaningless without the parent (`refresh_tokens`, `submissions`) — except `submissions.reviewed_by`, which is nullable `on delete set null` so deleting an admin account doesn't destroy submission history.
- No table stores plaintext passwords or raw refresh tokens — only Argon2id hashes and SHA-256 token hashes respectively (`SEC-001`, `SEC-005`).
- `profile_picture` is a `text` URL column; scheme validation (`https:`/`http:` only) happens in the `schemas/` Zod layer before any write, not at the database level (`SEC-003`).
- No table in this schema stores or executes submitted code server-side beyond storage as inert text in `submissions.submitted_code` — see `BACKEND_ARCHITECTURE.md §1` for the explicit scope boundary around `SEC-012`.

## References
- [BACKEND_ARCHITECTURE.md](BACKEND_ARCHITECTURE.md)
- [ADR-011](ADR/ADR-011-backend-technology-stack.md)
- [API_INTEGRATION.md](API_INTEGRATION.md)
