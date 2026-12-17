import express from "express";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { createErrorHandler } from "../../src/middleware/errorHandler.js";
import { AppError, conflict } from "../../src/utils/errors.js";

// NFR-B05: every error uses { error: { code, message } } and no stack trace ever reaches the client.

function buildApp(logger = { error: vi.fn() }) {
    const app = express();
    app.get("/app-error", () => {
        throw conflict("Already exists");
    });
    app.get("/with-details", () => {
        throw new AppError(400, "VALIDATION_ERROR", "Request validation failed", [{ location: "body", path: "x", message: "bad" }]);
    });
    app.get("/crash", () => {
        throw new Error("connection to db-host-internal failed: password=hunter2");
    });
    app.get("/async-crash", async () => {
        throw new Error("async failure with secret detail");
    });
    app.get("/prisma-crash", () => {
        const error = new Error("Invalid `prisma.user.create()` invocation: passwordHash: '$argon2id$v=19$leaked'");
        error.name = "PrismaClientValidationError";
        throw error;
    });
    app.post("/json", express.json({ limit: "10b" }), (req, res) => res.json(req.body));
    app.use(createErrorHandler({ logger }));
    return { app, logger };
}

describe("errorHandler", () => {
    it("serializes an AppError with its own status and code", async () => {
        const { app } = buildApp();

        const res = await request(app).get("/app-error");

        expect(res.status).toBe(409);
        expect(res.body).toEqual({ error: { code: "CONFLICT", message: "Already exists" } });
    });

    it("includes validation details when present", async () => {
        const { app } = buildApp();

        const res = await request(app).get("/with-details");

        expect(res.body.error.details).toEqual([{ location: "body", path: "x", message: "bad" }]);
    });

    it.each(["/crash", "/async-crash"])("hides the internals of an unexpected error on %s", async (path) => {
        const { app } = buildApp();

        const res = await request(app).get(path);

        expect(res.status).toBe(500);
        expect(res.body).toEqual({ error: { code: "INTERNAL_ERROR", message: "Internal server error" } });
        const serialized = JSON.stringify(res.body);
        expect(serialized).not.toMatch(/hunter2|db-host-internal|secret detail/);
        expect(serialized).not.toMatch(/stack|\bat \w/);
    });

    it("logs unexpected errors server-side", async () => {
        const { app, logger } = buildApp();

        await request(app).get("/crash");

        expect(logger.error).toHaveBeenCalledTimes(1);
    });

    it("does not log expected (AppError) failures as server errors", async () => {
        const { app, logger } = buildApp();

        await request(app).get("/app-error");

        expect(logger.error).not.toHaveBeenCalled();
    });

    it("logs Prisma errors by name and code only, never their message", async () => {
        const { app, logger } = buildApp();

        await request(app).get("/prisma-crash");

        const logged = JSON.stringify(logger.error.mock.calls);
        expect(logged).toContain("PrismaClientValidationError");
        expect(logged).not.toContain("argon2id");
    });

    it("maps a malformed JSON body to 400 INVALID_JSON", async () => {
        const { app } = buildApp();

        const res = await request(app).post("/json").set("Content-Type", "application/json").send("{ nope");

        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe("INVALID_JSON");
    });

    it("maps an oversized body to 413 PAYLOAD_TOO_LARGE", async () => {
        const { app } = buildApp();

        const res = await request(app).post("/json").send({ big: "x".repeat(200) });

        expect(res.status).toBe(413);
        expect(res.body.error.code).toBe("PAYLOAD_TOO_LARGE");
    });
});
