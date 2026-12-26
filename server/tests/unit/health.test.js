import { describe, expect, it, vi } from "vitest";
import request from "supertest";

vi.mock("../../src/config/env.js", () => ({
    env: {
        NODE_ENV: "test",
        TRUST_PROXY: 0,
        CORS_ORIGIN: ["http://localhost:5173"],
        CACHE_MAX_ENTRIES: 500,
        CACHE_TTL_MS: 30_000,
        REQUEST_TIMEOUT_MS: 15_000,
        JWT_ACCESS_SECRET: "a".repeat(32),
        JWT_REFRESH_SECRET: "b".repeat(32),
        JWT_ISSUER: "codenlearn-api",
        JWT_AUDIENCE: "codenlearn-client",
        METRICS_TOKEN: undefined,
    },
}));

vi.mock("../../src/db/client.js", () => ({
    prisma: { $queryRaw: vi.fn() },
    closeDatabase: vi.fn(),
}));

const { prisma } = await import("../../src/db/client.js");
const { createApp } = await import("../../src/app.js");

describe("health and observability endpoints", () => {
    it("returns a liveness response without requiring the database", async () => {
        const response = await request(createApp()).get("/health");

        expect(response.status).toBe(200);
        expect(response.body).toEqual({ status: "ok" });
        expect(response.headers["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/);
        expect(response.headers["permissions-policy"]).toContain("camera=()");
    });

    it("returns ready with latency and cache mode headers when the database responds", async () => {
        prisma.$queryRaw.mockResolvedValueOnce([{ 1: 1 }]);

        const response = await request(createApp()).get("/ready");

        expect(response.status).toBe(200);
        expect(response.body).toEqual({ status: "ready" });
        expect(response.headers["x-cache-mode"]).toBe("memory");
        expect(Number(response.headers["x-db-latency-ms"])).toBeGreaterThanOrEqual(0);
    });

    it("returns 503 when the database is unavailable", async () => {
        prisma.$queryRaw.mockRejectedValueOnce(new Error("database unavailable"));

        const response = await request(createApp()).get("/ready");

        expect(response.status).toBe(503);
    });
});
