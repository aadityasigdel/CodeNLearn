CREATE TABLE "lesson_progress" ("id" UUID NOT NULL DEFAULT gen_random_uuid(), "user_id" UUID NOT NULL, "lesson_id" UUID NOT NULL, "completed_at" TIMESTAMPTZ(3), "updated_at" TIMESTAMPTZ(3) NOT NULL, CONSTRAINT "lesson_progress_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "lesson_progress_user_lesson_key" ON "lesson_progress"("user_id", "lesson_id");
CREATE INDEX "lesson_progress_user_updated_idx" ON "lesson_progress"("user_id", "updated_at" DESC);
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;
CREATE TABLE "learning_activities" ("id" UUID NOT NULL DEFAULT gen_random_uuid(), "user_id" UUID NOT NULL, "type" TEXT NOT NULL, "metadata" JSONB, "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "learning_activities_pkey" PRIMARY KEY ("id"));
CREATE INDEX "learning_activities_user_created_idx" ON "learning_activities"("user_id", "created_at" DESC, "id");
ALTER TABLE "learning_activities" ADD CONSTRAINT "learning_activities_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
