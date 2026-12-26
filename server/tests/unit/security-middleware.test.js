import express from "express";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";

vi.hoisted(() => {
    process.env.NODE_ENV ??= "test";
    process.env.DATABASE_URL ??= "postgresql://u:p@localhost:5432/codenlearn_test";
    process.env.JWT_ACCESS_SECRET ??= "a".repeat(32);
    process.env.JWT_REFRESH_SECRET ??= "b".repeat(32);
    process.env.CORS_ORIGIN ??= "http://localhost:5173";
    process.env.METRICS_TOKEN ??= "metrics-super-secret-token";
});

vi.mock("../../src/db/client.js", () => ({
    prisma: {
        auditLog: { create: vi.fn() },
        user: { findFirst: vi.fn() },
    },
}));

const { sendCacheableJson } = await import("../../src/middleware/httpCache.js");
const { requireMetricsAuth, requireTrustedCookieOrigin, sanitizeQueryParams } = await import(
    "../../src/middleware/security.js"
);
const { createErrorHandler } = await import("../../src/middleware/errorHandler.js");
const { recordAuditEvent } = await import("../../src/services/audit.service.js");
const { parseEnv } = await import("../../src/config/env.js");
const { prisma } = await import("../../src/db/client.js");

describe("security and HTTP cache middleware", () => {
    it("allows trusted Origin on cookie mutations and blocks untrusted or cross-site origins", async () => {
        const app = express();
        app.post("/cookie-action", requireTrustedCookieOrigin, (_req, res) => res.json({ ok: true }));
        app.use(createErrorHandler());

        expect((await request(app).post("/cookie-action").set("Origin", "http://localhost:5173")).status).toBe(200);
        expect((await request(app).post("/cookie-action").set("Origin", "https://evil.example")).status).toBe(403);
        expect((await request(app).post("/cookie-action").set("Sec-Fetch-Site", "cross-site")).status).toBe(403);
    });

    it("rejects HTTP parameter pollution arrays and prototype keys", async () => {
        const app = express();
        app.get("/items", sanitizeQueryParams, (_req, res) => res.json({ ok: true }));
        app.use(createErrorHandler());

        expect((await request(app).get("/items?difficulty=Beginner")).status).toBe(200);
        expect((await request(app).get("/items?difficulty=Beginner&difficulty=Advanced")).status).toBe(403);
    });

    it("serves weak ETags and 304 Not Modified for cacheable JSON responses", async () => {
        const app = express();
        app.get("/leaderboard", (req, res) => {
            sendCacheableJson(req, res, [{ username: "alice", score: 10 }], { maxAgeSeconds: 15 });
        });

        const first = await request(app).get("/leaderboard");
        expect(first.status).toBe(200);
        expect(first.headers.etag).toMatch(/^W\/"[0-9a-f]{24}"$/);
        expect(first.headers["cache-control"]).toContain("public, max-age=15");

        const second = await request(app).get("/leaderboard").set("If-None-Match", first.headers.etag);
        expect(second.status).toBe(304);
    });

    it("guards /metrics with constant-time METRICS_TOKEN check", async () => {
        const app = express();
        app.get("/metrics", requireMetricsAuth, (_req, res) => res.json({ ok: true }));
        app.use(createErrorHandler());

        expect((await request(app).get("/metrics")).status).toBe(403);
        expect((await request(app).get("/metrics").set("Authorization", "Bearer wrong-token")).status).toBe(403);
        expect(
            (await request(app).get("/metrics").set("Authorization", "Bearer metrics-super-secret-token")).status,
        ).toBe(200);
    });

    it("redacts sensitive keys before writing audit logs", async () => {
        prisma.auditLog.create.mockResolvedValueOnce({ id: "a1" });
        await recordAuditEvent({
            eventType: "TEST_EVENT",
            actorId: "u1",
            metadata: { password: "secret", accessToken: "tok", difficulty: "Beginner" },
        });

        expect(prisma.auditLog.create).toHaveBeenCalledWith({
            data: expect.objectContaining({
                eventType: "TEST_EVENT",
                metadata: { difficulty: "Beginner" },
            }),
        });
    });

    it("validates REDIS_URL and METRICS_TOKEN bounds in parseEnv", () => {
        const valid = {
            DATABASE_URL: "postgresql://u:p@localhost:5432/codenlearn",
            JWT_ACCESS_SECRET: "a".repeat(32),
            JWT_REFRESH_SECRET: "b".repeat(32),
            CORS_ORIGIN: "http://localhost:5173",
        };
        expect(parseEnv({ ...valid, REDIS_URL: "rediss://cache.example.com:6379/0" }).REDIS_URL).toBe(
            "rediss://cache.example.com:6379/0",
        );
        expect(() => parseEnv({ ...valid, REDIS_URL: "http://not-redis" })).toThrow();
        expect(() => parseEnv({ ...valid, METRICS_TOKEN: "short" })).toThrow();
        expect(parseEnv({ ...valid, NODE_ENV: "production", COOKIE_SAME_SITE: "none" }).COOKIE_SAME_SITE).toBe("none");
        expect(() => parseEnv({ ...valid, NODE_ENV: "development", COOKIE_SAME_SITE: "none" })).toThrow();
    });
});
