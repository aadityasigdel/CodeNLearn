ALTER TABLE "users"
    ADD COLUMN IF NOT EXISTS "hint_tokens_remaining" INTEGER NOT NULL DEFAULT 3,
    ADD COLUMN IF NOT EXISTS "hint_tokens_reset_date" TEXT;
