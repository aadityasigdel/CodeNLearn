ALTER TYPE "user_role" ADD VALUE IF NOT EXISTS 'instructor';
CREATE TABLE "course_versions" ("id" UUID NOT NULL DEFAULT gen_random_uuid(), "course_id" UUID NOT NULL, "version" INTEGER NOT NULL, "snapshot" JSONB NOT NULL, "created_by" UUID NOT NULL, "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "course_versions_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "course_versions_course_version_key" ON "course_versions"("course_id", "version");
CREATE INDEX "course_versions_course_created_idx" ON "course_versions"("course_id", "created_at" DESC);
ALTER TABLE "course_versions" ADD CONSTRAINT "course_versions_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "course_versions" ADD CONSTRAINT "course_versions_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
