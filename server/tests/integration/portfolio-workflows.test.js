import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { createUser, prisma, resetDatabase, TEST_PASSWORD } from "../db.js";

const app = createApp({ rateLimits: { general: { limit: 10_000 }, auth: { limit: 10_000 } } });

async function tokenFor(email) {
    const response = await request(app).post("/api/auth/login").send({ email, password: TEST_PASSWORD });
    expect(response.status).toBe(200);
    return response.body.access_token;
}

beforeEach(async () => resetDatabase());
afterAll(async () => prisma.$disconnect());

describe("portfolio backend workflows", () => {
    it("enforces instructor ownership and learner enrollment/progress", async () => {
        const instructor = await createUser({ username: "instructor1", email: "instructor@example.com", role: "instructor" });
        const learner = await createUser();
        const instructorToken = await tokenFor(instructor.email);
        const learnerToken = await tokenFor(learner.email);
        const body = { slug: "backend-basics", title: "Backend Basics", description: "A practical backend fundamentals course.", status: "published", modules: [{ slug: "module-one", title: "Module One", position: 1, lessons: [{ slug: "lesson-one", title: "Lesson One", summary: "Learn the basics.", content: { type: "markdown", body: "Hello" }, position: 1 }] }] };
        const created = await request(app).post("/api/v1/courses").set("Authorization", `Bearer ${instructorToken}`).send(body);
        expect(created.status).toBe(201);
        const course = await request(app).get(`/api/v1/courses/${created.body.course.id}`);
        const lessonId = course.body.course.modules[0].lessons[0].id;
        expect((await request(app).post(`/api/v1/courses/${created.body.course.id}/enroll`).set("Authorization", `Bearer ${learnerToken}`)).status).toBe(201);
        expect((await request(app).put("/api/v1/users/me/lesson-progress").set("Authorization", `Bearer ${learnerToken}`).send({ lessonId, completed: true })).status).toBe(200);
        expect((await request(app).get("/api/v1/users/me/learning-summary").set("Authorization", `Bearer ${learnerToken}`)).body.summary).toMatchObject({ coursesEnrolled: 1, completedLessons: 1, totalLessons: 1, completionPercentage: 100 });
    });

    it("scores assessment attempts and enforces retry limits", async () => {
        const admin = await createUser({ username: "admin1", email: "admin@example.com", role: "admin" });
        const learner = await createUser();
        const adminToken = await tokenFor(admin.email);
        const learnerToken = await tokenFor(learner.email);
        const created = await request(app).post("/api/v1/assessments").set("Authorization", `Bearer ${adminToken}`).send({ title: "HTTP Basics", description: "Check HTTP knowledge.", passingScore: 1, retryLimit: 1, questions: [{ prompt: "What is GET?", options: ["Read", "Write"], correctIndex: 0, explanation: "GET reads.", position: 1 }] });
        expect(created.status).toBe(201);
        const attempt = await request(app).post(`/api/v1/assessments/${created.body.assessment.id}/attempts`).set("Authorization", `Bearer ${learnerToken}`);
        expect(attempt.status).toBe(201);
        const questionId = attempt.body.attempt.assessment.questions[0].id;
        expect((await request(app).post(`/api/v1/assessments/attempts/${attempt.body.attempt.id}/submit`).set("Authorization", `Bearer ${learnerToken}`).send({ answers: [{ questionId, selectedIndex: 0 }] })).body).toMatchObject({ score: 1, passed: true });
        expect((await request(app).post(`/api/v1/assessments/${created.body.assessment.id}/attempts`).set("Authorization", `Bearer ${learnerToken}`)).status).toBe(409);
    });

    it("keeps execution jobs private to their owner", async () => {
        const first = await createUser();
        const second = await createUser({ username: "learner2", email: "learner2@example.com" });
        const firstToken = await tokenFor(first.email);
        const secondToken = await tokenFor(second.email);
        const created = await request(app).post("/api/v1/execution-jobs").set("Authorization", `Bearer ${firstToken}`).send({ language: "javascript", source: "console.log(1)" });
        expect(created.status).toBe(202);
        expect((await request(app).get(`/api/v1/execution-jobs/${created.body.job.id}`).set("Authorization", `Bearer ${secondToken}`)).status).toBe(404);
        expect((await request(app).get(`/api/v1/execution-jobs/${created.body.job.id}`).set("Authorization", `Bearer ${firstToken}`)).body.job).toMatchObject({ status: "queued", language: "javascript" });
    });

    it("has all portfolio migrations applied", async () => {
        const migrations = await prisma.$queryRawUnsafe("SELECT migration_name FROM _prisma_migrations WHERE finished_at IS NOT NULL ORDER BY migration_name");
        const names = new Set(migrations.map(({ migration_name: name }) => name));
        for (let index = 10; index <= 14; index += 1) expect([...names].some((name) => name.startsWith(`00${index}_`))).toBe(true);
    });
});
