CREATE TYPE "execution_job_status" AS ENUM ('queued', 'running', 'completed', 'failed', 'timed_out');
CREATE TABLE "execution_jobs" ("id" UUID NOT NULL DEFAULT gen_random_uuid(), "user_id" UUID NOT NULL, "language" TEXT NOT NULL, "source" TEXT NOT NULL, "status" "execution_job_status" NOT NULL DEFAULT 'queued', "stdout" TEXT, "stderr" TEXT, "exit_code" INTEGER, "error_code" TEXT, "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "started_at" TIMESTAMPTZ(3), "finished_at" TIMESTAMPTZ(3), CONSTRAINT "execution_jobs_pkey" PRIMARY KEY ("id"));
CREATE INDEX "execution_jobs_user_created_idx" ON "execution_jobs"("user_id", "created_at" DESC, "id");
CREATE INDEX "execution_jobs_status_created_idx" ON "execution_jobs"("status", "created_at" ASC, "id");
ALTER TABLE "execution_jobs" ADD CONSTRAINT "execution_jobs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
