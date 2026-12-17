CREATE TABLE "study_space_snapshots" (
    "user_id" UUID NOT NULL,
    "schema_version" INTEGER NOT NULL,
    "data" JSONB NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 1,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "study_space_snapshots_pkey" PRIMARY KEY ("user_id"),
    CONSTRAINT "study_space_snapshots_schema_version_check" CHECK ("schema_version" > 0),
    CONSTRAINT "study_space_snapshots_revision_check" CHECK ("revision" > 0),
    CONSTRAINT "study_space_snapshots_user_id_fkey"
        FOREIGN KEY ("user_id") REFERENCES "users"("id")
        ON DELETE CASCADE ON UPDATE CASCADE
);
