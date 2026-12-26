-- Master-level PostgreSQL indexing, integrity constraints, and security audit log table.

-- 1. Partial covering index for leaderboard top-100 queries (enables Index-Only Scan).
CREATE INDEX IF NOT EXISTS "users_leaderboard_active_idx"
    ON "users" ("score" DESC, "created_at" ASC, "id" ASC)
    INCLUDE ("username")
    WHERE "deleted_at" IS NULL;

-- 2. Partial composite index for active-user pagination.
CREATE INDEX IF NOT EXISTS "users_active_created_idx"
    ON "users" ("created_at" ASC, "id" ASC)
    WHERE "deleted_at" IS NULL;

-- 3. Database-enforced case-insensitive uniqueness on username and email (prevents race conditions).
CREATE UNIQUE INDEX IF NOT EXISTS "users_username_lower_key"
    ON "users" (LOWER("username"));

CREATE UNIQUE INDEX IF NOT EXISTS "users_email_lower_key"
    ON "users" (LOWER("email"));

-- 4. Substring search acceleration (pg_trgm GIN indexes) when extension privilege is available.
DO $$
BEGIN
    CREATE EXTENSION IF NOT EXISTS "pg_trgm";
    CREATE INDEX IF NOT EXISTS "users_username_trgm_idx"
        ON "users" USING GIN (LOWER("username") gin_trgm_ops)
        WHERE "deleted_at" IS NULL;
    CREATE INDEX IF NOT EXISTS "users_email_trgm_idx"
        ON "users" USING GIN (LOWER("email") gin_trgm_ops)
        WHERE "deleted_at" IS NULL;
EXCEPTION
    WHEN insufficient_privilege OR undefined_file OR feature_not_supported THEN
        RAISE NOTICE 'Skipping pg_trgm indexes due to environment privileges or extension availability';
END
$$;

-- 5. Challenge listing & filtered sort indexes.
CREATE INDEX IF NOT EXISTS "challenges_created_idx"
    ON "challenges" ("created_at" DESC, "id" ASC);

CREATE INDEX IF NOT EXISTS "challenges_difficulty_created_idx"
    ON "challenges" ("difficulty", "created_at" DESC, "id" ASC);

-- 6. Submission hot-path partial & covering indexes.
CREATE INDEX IF NOT EXISTS "submissions_pending_queue_idx"
    ON "submissions" ("submitted_at" ASC, "id" ASC)
    WHERE "status" = 'pending';

CREATE INDEX IF NOT EXISTS "submissions_user_approved_idx"
    ON "submissions" ("user_id", "submitted_at" DESC, "id" ASC)
    WHERE "status" = 'approved';

CREATE INDEX IF NOT EXISTS "submissions_challenge_approved_idx"
    ON "submissions" ("challenge_id")
    INCLUDE ("user_id")
    WHERE "status" = 'approved';

-- 7. Refresh token uniqueness & active/cleanup indexes.
DROP INDEX IF EXISTS "refresh_tokens_token_hash_idx";
CREATE UNIQUE INDEX IF NOT EXISTS "refresh_tokens_token_hash_key"
    ON "refresh_tokens" ("token_hash");

CREATE INDEX IF NOT EXISTS "refresh_tokens_active_user_idx"
    ON "refresh_tokens" ("user_id", "expires_at")
    WHERE "revoked_at" IS NULL;

CREATE INDEX IF NOT EXISTS "refresh_tokens_cleanup_idx"
    ON "refresh_tokens" ("expires_at")
    WHERE "revoked_at" IS NOT NULL;

-- 8. Security & operational audit log table (append-only trail, nullable actor FK preserves history).
CREATE TABLE IF NOT EXISTS "audit_logs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "event_type" TEXT NOT NULL,
    "actor_id" UUID,
    "target_type" TEXT,
    "target_id" TEXT,
    "request_id" TEXT,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "metadata" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "audit_logs_actor_id_fkey"
        FOREIGN KEY ("actor_id") REFERENCES "users"("id")
        ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "audit_logs_created_at_idx"
    ON "audit_logs" ("created_at" DESC, "id" ASC);

CREATE INDEX IF NOT EXISTS "audit_logs_actor_created_idx"
    ON "audit_logs" ("actor_id", "created_at" DESC)
    WHERE "actor_id" IS NOT NULL;

CREATE INDEX IF NOT EXISTS "audit_logs_event_created_idx"
    ON "audit_logs" ("event_type", "created_at" DESC);
