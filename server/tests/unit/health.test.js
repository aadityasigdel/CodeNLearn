import { describe, expect, it, vi } from "vitest";
import request from "supertest";

vi.mock("../../src/config/env.js", () => ({
    env: {
        TRUST_PROXY: 0,
        CORS_ORIGIN: "http://localhost:5173",
    },
}));

vi.mock("../../src/db/client.js", () => ({
    prisma: { $queryRaw: vi.fn() },
}));

const { prisma } = await import("../../src/db/client.js");
const { createApp } = await import("../../src/app.js");

describe("health endpoints", () => {
    it("returns a liveness response without requiring the database", async () => {
        const response = await request(createApp()).get("/health");

        expect(response.status).toBe(200);
        expect(response.body).toEqual({ status: "ok" });
        expect(response.headers["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/);
    });

    it("returns ready when the database responds", async () => {
        prisma.$queryRaw.mockResolvedValueOnce([{ 1: 1 }]);

        const response = await request(createApp()).get("/ready");

        expect(response.status).toBe(200);
        expect(response.body).toEqual({ status: "ready" });
    });

    it("returns an error when the database is unavailable", async () => {
        prisma.$queryRaw.mockRejectedValueOnce(new Error("database unavailable"));

        const response = await request(createApp()).get("/ready");

        expect(response.status).toBe(503);
    });
});
