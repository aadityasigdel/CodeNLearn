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

async function createChallenge(token, overrides = {}) {
    let call = request(app).post("/api/challenges");
    if (token) call = call.set("Authorization", `Bearer ${token}`);
    return call.send({
            title: "Array totals",
            description: "Sum the values in an array.",
            difficulty: "Beginner",
            ...overrides,
        });
}

beforeEach(async () => {
    await resetDatabase();
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe("profile and user management", () => {
    it("returns and updates only the authenticated user's allowlisted profile", async () => {
        await createUser();
        const token = await tokenFor("learner1@example.com");

        const profile = await request(app).get("/api/users/me").set("Authorization", `Bearer ${token}`);
        expect(profile.status).toBe(200);
        expect(profile.body.user).toMatchObject({
            username: "learner1",
            email: "learner1@example.com",
            profile_picture: null,
        });
        expect(JSON.stringify(profile.body)).not.toMatch(/passwordHash|password_hash|argon2/i);

        const updated = await request(app)
            .put("/api/users/me")
            .set("Authorization", `Bearer ${token}`)
            .send({ company: "Code N Learn", bio: "Learning.", profile_picture: "https://example.test/avatar.png" });
        expect(updated.status).toBe(200);
        expect(updated.body.user).toMatchObject({
            company: "Code N Learn",
            bio: "Learning.",
            profile_picture: "https://example.test/avatar.png",
        });
    });

    it("rejects unsafe profile image URLs and unknown fields without writing", async () => {
        await createUser();
        const token = await tokenFor("learner1@example.com");

        const response = await request(app)
            .put("/api/users/me")
            .set("Authorization", `Bearer ${token}`)
            .send({ profile_picture: "javascript:alert(1)" });

        expect(response.status).toBe(400);
        expect(response.body.error.code).toBe("VALIDATION_ERROR");
        expect((await prisma.user.findUnique({ where: { email: "learner1@example.com" } })).profilePicture).toBeNull();
    });

    it("requires admin role, searches active users, paginates, and soft-deletes with refresh revocation", async () => {
        await createUser();
        await createUser({ username: "learner2", email: "learner2@example.com" });
        const admin = await createUser({ username: "admin1", email: "admin@example.com", role: "admin" });
        const learnerToken = await tokenFor("learner1@example.com");
        const learner2Token = await tokenFor("learner2@example.com");
        const adminToken = await tokenFor("admin@example.com");

        expect((await request(app).get("/api/users")).status).toBe(401);
        expect(
            (await request(app).get("/api/users").set("Authorization", `Bearer ${learnerToken}`)).status,
        ).toBe(403);

        const listed = await request(app)
            .get("/api/users?search=learner&page=1&pageSize=1")
            .set("Authorization", `Bearer ${adminToken}`);
        expect(listed.status).toBe(200);
        expect(listed.body).toMatchObject({ page: 1, page_size: 1, total: 2 });
        expect(listed.body.users).toHaveLength(1);

        const deleted = await request(app)
            .delete(`/api/users/${admin.id}`)
            .set("Authorization", `Bearer ${adminToken}`);
        expect(deleted.status).toBe(409);

        const disabled = await request(app)
            .delete(`/api/users/${(await prisma.user.findUnique({ where: { email: "learner2@example.com" } })).id}`)
            .set("Authorization", `Bearer ${adminToken}`);
        expect(disabled.status).toBe(200);
        expect(await prisma.user.count({ where: { email: "learner2@example.com", deletedAt: { not: null } } })).toBe(1);
        const learner2 = await prisma.user.findUnique({ where: { email: "learner2@example.com" } });
        expect(await prisma.refreshToken.count({ where: { userId: learner2.id, revokedAt: { not: null } } })).toBe(1);
        expect(
            (await request(app).get("/api/users/me").set("Authorization", `Bearer ${learner2Token}`)).status,
        ).toBe(401);
    });
});

describe("challenge administration", () => {
    it("enforces admin access and validates create/update/filter/delete operations", async () => {
        const learner = await createUser();
        const admin = await createUser({ username: "admin1", email: "admin@example.com", role: "admin" });
        const learnerToken = await tokenFor(learner.email);
        const adminToken = await tokenFor(admin.email);

        expect((await createChallenge(null)).status).toBe(401);
        expect((await createChallenge(learnerToken)).status).toBe(403);
        expect((await createChallenge(adminToken, { difficulty: "impossible" })).status).toBe(400);

        const created = await createChallenge(adminToken);
        expect(created.status).toBe(201);
        expect(created.body.challenge).toMatchObject({ title: "Array totals", difficulty: "Beginner" });

        const filtered = await request(app).get("/api/challenges?difficulty=Beginner");
        expect(filtered.status).toBe(200);
        expect(filtered.body).toHaveLength(1);
        const versioned = await request(app).get("/api/v1/challenges?difficulty=Beginner");
        expect(versioned.status).toBe(200);
        expect(versioned.body).toHaveLength(1);
        const paginated = await request(app).get("/api/challenges?difficulty=Beginner&page=1&pageSize=1");
        expect(paginated.status).toBe(200);
        expect(paginated.body).toMatchObject({ page: 1, pageSize: 1, total: 1, totalPages: 1 });
        expect(paginated.body.items).toHaveLength(1);
        const changed = await request(app)
            .put(`/api/challenges/${created.body.challenge.id}`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ title: "Updated totals", description: "Updated prompt.", difficulty: "Intermediate" });
        expect(changed.status).toBe(200);
        expect(changed.body.challenge.title).toBe("Updated totals");

        expect(
            (await request(app)
                .delete(`/api/challenges/${created.body.challenge.id}`)
                .set("Authorization", `Bearer ${adminToken}`)).status,
        ).toBe(204);
    });
});

describe("submission lifecycle and leaderboard", () => {
    const snapshotData = () => ({
        schemaVersion: 2,
        updatedAt: new Date().toISOString(),
        progress: { lessons: {}, quizzes: {}, interview: {} },
        notes: {},
        bookmarks: [],
        codingAttempts: {},
        reviewSchedule: {},
        mockInterviewHistory: [],
        preferences: { theme: "light", editorFontSize: 14 },
    });

    it("accepts, resubmits, reviews, scores, and lists approved work without executing code", async () => {
        const learner = await createUser();
        const admin = await createUser({ username: "admin1", email: "admin@example.com", role: "admin" });
        const learnerToken = await tokenFor(learner.email);
        const adminToken = await tokenFor(admin.email);
        const challenge = await createChallenge(adminToken);
        const challengeId = challenge.body.challenge.id;

        expect((await request(app).get("/api/challenges/me/completed")).status).toBe(401);
        expect(
            (await request(app).get("/api/submissions").set("Authorization", `Bearer ${learnerToken}`)).status,
        ).toBe(403);
        expect(
            (await request(app)
                .post(`/api/challenges/${challengeId}/submissions`)
                .send({ submitted_code: "not authenticated" })).status,
        ).toBe(401);
        expect(
            (await request(app)
                .post(`/api/challenges/${challengeId}/submissions`)
                .set("Authorization", `Bearer ${learnerToken}`)
                .send({ submitted_code: "  " })).status,
        ).toBe(400);

        const first = await request(app)
            .post(`/api/challenges/${challengeId}/submissions`)
            .set("Authorization", `Bearer ${learnerToken}`)
            .send({ submitted_code: "function solve() { return 1; }" });
        expect(first.status).toBe(201);
        expect(first.body.submission.status).toBe("pending");

        const revised = await request(app)
            .post(`/api/challenges/${challengeId}/submissions`)
            .set("Authorization", `Bearer ${learnerToken}`)
            .send({ submitted_code: "function solve() { return 2; }" });
        expect(revised.status).toBe(200);
        expect(revised.body.submission.id).toBe(first.body.submission.id);
        expect(await prisma.submission.count()).toBe(1);

        const queue = await request(app).get("/api/submissions").set("Authorization", `Bearer ${adminToken}`);
        expect(queue.status).toBe(200);
        expect(queue.body[0]).toMatchObject({ username: "learner1", title: "Array totals", status: "pending" });
        expect(
            (await request(app)
                .post(`/api/submissions/${first.body.submission.id}/review`)
                .set("Authorization", `Bearer ${learnerToken}`)
                .send({ approved: true, feedback: "No." })).status,
        ).toBe(403);

        const reviewed = await request(app)
            .post(`/api/submissions/${first.body.submission.id}/review`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ approved: true, feedback: "Looks good." });
        expect(reviewed.status).toBe(200);
        expect(await prisma.user.findUnique({ where: { id: learner.id } }).then((user) => user.score)).toBe(1);
        expect(
            (await request(app)
                .post(`/api/submissions/${first.body.submission.id}/review`)
                .set("Authorization", `Bearer ${adminToken}`)
                .send({ approved: true, feedback: "Reviewed again." })).status,
        ).toBe(409);

        const completed = await request(app)
            .get("/api/challenges/me/completed")
            .set("Authorization", `Bearer ${learnerToken}`);
        expect(completed.status).toBe(200);
        expect(completed.body.map((item) => item.challenge_id)).toContain(challengeId);

        expect(
            (await request(app)
                .post(`/api/challenges/${challengeId}/submissions`)
                .set("Authorization", `Bearer ${learnerToken}`)
                .send({ submitted_code: "changed after approval" })).status,
        ).toBe(409);

        const leaderboard = await request(app).get("/api/leaderboard");
        expect(leaderboard.status).toBe(200);
        expect(leaderboard.body[0]).toMatchObject({ username: "learner1", score: 1 });

        const deletedChallenge = await request(app)
            .delete(`/api/challenges/${challengeId}`)
            .set("Authorization", `Bearer ${adminToken}`);
        expect(deletedChallenge.status).toBe(204);
        expect(await prisma.user.findUnique({ where: { id: learner.id } }).then((user) => user.score)).toBe(0);
    });

    describe("cloud Study Space snapshots", () => {
        const snapshotData = () => ({
            schemaVersion: 2,
            updatedAt: new Date().toISOString(),
            progress: { lessons: {}, quizzes: {}, interview: {} },
            notes: {},
            bookmarks: [],
            codingAttempts: {},
            reviewSchedule: {},
            mockInterviewHistory: [],
            preferences: { theme: "light", editorFontSize: 14 },
        });

        it("requires authentication and uses revision preconditions without cross-user access", async () => {
            const firstUser = await createUser();
            const secondUser = await createUser({ username: "learner2", email: "learner2@example.com" });
            const firstToken = await tokenFor(firstUser.email);
            const secondToken = await tokenFor(secondUser.email);

            expect((await request(app).get("/api/study-space")).status).toBe(401);
            expect(
                (await request(app).get("/api/study-space").set("Authorization", `Bearer ${firstToken}`)).status,
            ).toBe(404);
            expect(
                (
                    await request(app)
                        .put("/api/study-space")
                        .set("Authorization", `Bearer ${firstToken}`)
                        .send({ schema_version: 2, data: snapshotData() })
                ).status,
            ).toBe(428);

            const created = await request(app)
                .put("/api/study-space")
                .set("Authorization", `Bearer ${firstToken}`)
                .set("If-None-Match", "*")
                .send({ schema_version: 2, data: snapshotData() });
            expect(created.status).toBe(200);
            expect(created.body.snapshot).toMatchObject({ schema_version: 2, revision: 1 });
            expect(created.headers["cache-control"]).toContain("no-store");

            expect(
                (await request(app).get("/api/study-space").set("Authorization", `Bearer ${secondToken}`)).status,
            ).toBe(404);

            const updated = await request(app)
                .put("/api/study-space")
                .set("Authorization", `Bearer ${firstToken}`)
                .set("If-Match", '"1"')
                .send({ schema_version: 2, data: { ...snapshotData(), bookmarks: ["py-intro"] } });
            expect(updated.status).toBe(200);
            expect(updated.body.snapshot).toMatchObject({ revision: 2, data: { bookmarks: ["py-intro"] } });

            const staleWrite = await request(app)
                .put("/api/study-space")
                .set("Authorization", `Bearer ${firstToken}`)
                .set("If-Match", '"1"')
                .send({ schema_version: 2, data: snapshotData() });
            expect(staleWrite.status).toBe(409);
            expect(staleWrite.body.error.code).toBe("SYNC_CONFLICT");
            expect(staleWrite.body.snapshot).toBeUndefined();
        });

        it("deletes only the caller's snapshot and removes snapshots during admin soft-delete", async () => {
            const learner = await createUser();
            const secondLearner = await createUser({ username: "learner2", email: "learner2@example.com" });
            const admin = await createUser({ username: "admin1", email: "admin@example.com", role: "admin" });
            const learnerToken = await tokenFor(learner.email);
            const secondToken = await tokenFor(secondLearner.email);
            const adminToken = await tokenFor(admin.email);

            for (const token of [learnerToken, secondToken]) {
                const response = await request(app)
                    .put("/api/study-space")
                    .set("Authorization", `Bearer ${token}`)
                    .set("If-None-Match", "*")
                    .send({ schema_version: 2, data: snapshotData() });
                expect(response.status).toBe(200);
            }

            expect((await request(app).delete("/api/study-space").set("Authorization", `Bearer ${learnerToken}`)).status).toBe(204);
            expect(await prisma.studySpaceSnapshot.findUnique({ where: { userId: learner.id } })).toBeNull();
            expect(await prisma.studySpaceSnapshot.findUnique({ where: { userId: secondLearner.id } })).not.toBeNull();

            const deleteUser = await request(app)
                .delete(`/api/users/${secondLearner.id}`)
                .set("Authorization", `Bearer ${adminToken}`);
            expect(deleteUser.status).toBe(200);
            expect(await prisma.studySpaceSnapshot.findUnique({ where: { userId: secondLearner.id } })).toBeNull();
        });
    });

    it("keeps rejected submissions out of the leaderboard and lets learners resubmit them", async () => {
        const learner = await createUser();
        const admin = await createUser({ username: "admin1", email: "admin@example.com", role: "admin" });
        const learnerToken = await tokenFor(learner.email);
        const adminToken = await tokenFor(admin.email);
        const challenge = await createChallenge(adminToken);
        const submitted = await request(app)
            .post(`/api/challenges/${challenge.body.challenge.id}/submissions`)
            .set("Authorization", `Bearer ${learnerToken}`)
            .send({ submitted_code: "attempt one" });

        const rejected = await request(app)
            .post(`/api/submissions/${submitted.body.submission.id}/review`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ approved: false, feedback: "Please revise." });
        expect(rejected.status).toBe(200);
        expect(await prisma.user.findUnique({ where: { id: learner.id } }).then((user) => user.score)).toBe(0);

        const resubmitted = await request(app)
            .post(`/api/challenges/${challenge.body.challenge.id}/submissions`)
            .set("Authorization", `Bearer ${learnerToken}`)
            .send({ submitted_code: "attempt two" });
        expect(resubmitted.status).toBe(200);
        expect(resubmitted.body.submission.status).toBe("pending");
    });

    it("supports ETag/304 caching with write invalidation, paginated submissions, audit logs, metrics, and DB indexes", async () => {
        const learner = await createUser();
        const admin = await createUser({ username: "admin1", email: "admin@example.com", role: "admin" });
        const learnerToken = await tokenFor(learner.email);
        const adminToken = await tokenFor(admin.email);

        const c1 = await createChallenge(adminToken, { title: "Challenge One" });
        const firstChallenges = await request(app).get("/api/challenges");
        expect(firstChallenges.status).toBe(200);
        expect(firstChallenges.headers.etag).toMatch(/^W\//);
        expect(firstChallenges.body).toHaveLength(1);

        const cached304 = await request(app)
            .get("/api/challenges")
            .set("If-None-Match", firstChallenges.headers.etag);
        expect(cached304.status).toBe(304);

        const c2 = await createChallenge(adminToken, { title: "Challenge Two" });
        const afterCreate = await request(app).get("/api/challenges");
        expect(afterCreate.status).toBe(200);
        expect(afterCreate.body).toHaveLength(2);
        expect(afterCreate.headers.etag).not.toBe(firstChallenges.headers.etag);

        await request(app)
            .post(`/api/challenges/${c1.body.challenge.id}/submissions`)
            .set("Authorization", `Bearer ${learnerToken}`)
            .send({ submitted_code: "code 1" });
        await request(app)
            .post(`/api/challenges/${c2.body.challenge.id}/submissions`)
            .set("Authorization", `Bearer ${learnerToken}`)
            .send({ submitted_code: "code 2" });

        const pagedQueue = await request(app)
            .get("/api/submissions?page=1&pageSize=1")
            .set("Authorization", `Bearer ${adminToken}`);
        expect(pagedQueue.status).toBe(200);
        expect(pagedQueue.body).toMatchObject({ page: 1, pageSize: 1, total: 2, totalPages: 2 });
        expect(pagedQueue.body.items).toHaveLength(1);

        const leaderboard1 = await request(app).get("/api/leaderboard");
        expect(leaderboard1.status).toBe(200);
        expect(leaderboard1.body[0].score).toBe(0);

        await request(app)
            .post(`/api/submissions/${pagedQueue.body.items[0].id}/review`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ approved: true, feedback: "Great work." });

        const leaderboard2 = await request(app).get("/api/leaderboard");
        expect(leaderboard2.status).toBe(200);
        expect(leaderboard2.body[0].score).toBe(1);

        expect((await request(app).get("/api/audit-logs").set("Authorization", `Bearer ${learnerToken}`)).status).toBe(403);
        const auditRes = await request(app)
            .get("/api/audit-logs?event_type=SUBMISSION_REVIEWED")
            .set("Authorization", `Bearer ${adminToken}`);
        expect(auditRes.status).toBe(200);
        expect(auditRes.body.total).toBeGreaterThanOrEqual(1);
        expect(auditRes.body.items[0].event_type).toBe("SUBMISSION_REVIEWED");

        expect((await request(app).get("/metrics")).status).toBe(401);
        expect((await request(app).get("/metrics").set("Authorization", `Bearer ${learnerToken}`)).status).toBe(403);
        const metricsRes = await request(app).get("/metrics").set("Authorization", `Bearer ${adminToken}`);
        expect(metricsRes.status).toBe(200);
        expect(metricsRes.body.cache).toMatchObject({ mode: "memory" });
        expect(metricsRes.body.cache.hits).toBeGreaterThanOrEqual(1);

        const v1Snapshot = await request(app)
            .put("/api/v1/study-space")
            .set("Authorization", `Bearer ${learnerToken}`)
            .set("If-None-Match", "*")
            .send({ schema_version: 2, data: snapshotData() });
        expect(v1Snapshot.status).toBe(200);

        const indexes = await prisma.$queryRaw`
            SELECT indexname FROM pg_indexes WHERE schemaname = 'public'
        `;
        const indexNames = indexes.map((row) => row.indexname);
        expect(indexNames).toEqual(
            expect.arrayContaining([
                "users_leaderboard_active_idx",
                "users_username_lower_key",
                "users_email_lower_key",
                "submissions_pending_queue_idx",
                "submissions_user_approved_idx",
                "audit_logs_created_at_idx",
            ]),
        );
    });

    it("enforces server-side 3/3 daily hint tokens with atomic decrement and daily reset", async () => {
        const learner = await createUser();
        const token = await tokenFor(learner.email);

        expect((await request(app).get("/api/hints")).status).toBe(401);

        const initial = await request(app).get("/api/hints").set("Authorization", `Bearer ${token}`);
        expect(initial.status).toBe(200);
        expect(initial.body).toMatchObject({ remaining: 3, max: 3 });

        for (const expectedRemaining of [2, 1, 0]) {
            const consumed = await request(app)
                .post("/api/hints/consume")
                .set("Authorization", `Bearer ${token}`);
            expect(consumed.status).toBe(200);
            expect(consumed.body.remaining).toBe(expectedRemaining);
        }

        const exhausted = await request(app)
            .post("/api/hints/consume")
            .set("Authorization", `Bearer ${token}`);
        expect(exhausted.status).toBe(429);
        expect(exhausted.body.error.code).toBe("HINT_TOKENS_EXHAUSTED");

        // Simulate yesterday's reset date so the next GET refreshes back to 3/3.
        await prisma.user.update({
            where: { id: learner.id },
            data: { hintTokensResetDate: "2020-01-01" },
        });
        const refreshed = await request(app).get("/api/hints").set("Authorization", `Bearer ${token}`);
        expect(refreshed.status).toBe(200);
        expect(refreshed.body.remaining).toBe(3);

        // Self-service account deletion revokes access immediately.
        const selfDelete = await request(app).delete("/api/users/me").set("Authorization", `Bearer ${token}`);
        expect(selfDelete.status).toBe(200);
        expect((await request(app).get("/api/users/me").set("Authorization", `Bearer ${token}`)).status).toBe(401);
    });
});
