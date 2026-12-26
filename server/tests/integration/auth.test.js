import jwt from "jsonwebtoken";
import request from "supertest";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app.js";
import { purgeExpiredRefreshTokens } from "../../src/services/auth.service.js";
import { hashToken, verifyAccessToken } from "../../src/utils/tokens.js";
import { createUser, prisma, resetDatabase, TEST_PASSWORD } from "../db.js";
import { cookiePair, cookieValue, findSetCookie } from "../http.js";

// Integration tests for FR-033 to FR-036 plus the cross-cutting auth-adjacent requirements
// (NFR-B01, NFR-B02, NFR-B04). They run against a real PostgreSQL test database.

// The real limiter thresholds (5 auth requests / 15 min) would make this suite fail on its own traffic,
// so most tests use a raised ceiling. The rate-limit tests below build apps with the real defaults.
const app = createApp({ rateLimits: { general: { limit: 10_000 }, auth: { limit: 10_000 } } });

const LEARNER_EMAIL = "learner1@example.com";

async function loginAs(email = LEARNER_EMAIL, password = TEST_PASSWORD) {
    return request(app).post("/api/auth/login").send({ email, password });
}

// Creates a learner, logs in, and returns the login response plus the cookie a browser would send back.
async function createAndLogin() {
    const user = await createUser();
    const res = await loginAs();
    expect(res.status).toBe(200);
    return { user, res, cookie: cookiePair(findSetCookie(res, "refresh_token")) };
}

beforeEach(async () => {
    await resetDatabase();
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe("POST /api/auth/signup (FR-033)", () => {
    const valid = { username: "newuser", email: "new@example.com", password: TEST_PASSWORD };

    it("creates a learner and returns 201 without any credential material", async () => {
        const res = await request(app).post("/api/auth/signup").send({ ...valid, email: "New@Example.com" });

        expect(res.status).toBe(201);
        expect(res.body.user).toMatchObject({ username: "newuser", email: "new@example.com", role: "learner", score: 0 });
        const serialized = JSON.stringify(res.body);
        expect(serialized).not.toContain("password");
        expect(serialized).not.toContain("argon2");
    });

    it("never logs the new user in", async () => {
        const res = await request(app).post("/api/auth/signup").send(valid);

        expect(res.headers["set-cookie"]).toBeUndefined();
        expect(res.body.access_token).toBeUndefined();
        expect(await prisma.refreshToken.count()).toBe(0);
    });

    it("stores an Argon2id hash, never the plaintext password", async () => {
        await request(app).post("/api/auth/signup").send(valid);

        const row = await prisma.user.findUnique({ where: { email: valid.email } });
        expect(row.passwordHash).toMatch(/^\$argon2id\$/);
        expect(row.passwordHash).not.toContain(valid.password);
    });

    it("rejects a duplicate email with 409, regardless of letter case", async () => {
        await createUser({ username: "existing", email: "dupe@example.com" });

        const res = await request(app)
            .post("/api/auth/signup")
            .send({ ...valid, email: "DUPE@example.com" });

        expect(res.status).toBe(409);
        expect(res.body.error.code).toBe("CONFLICT");
        expect(await prisma.user.count()).toBe(1);
    });

    it("rejects a duplicate username with 409, regardless of letter case", async () => {
        await createUser({ username: "Alice", email: "alice@example.com" });

        const res = await request(app)
            .post("/api/auth/signup")
            .send({ ...valid, username: "alice" });

        expect(res.status).toBe(409);
        expect(await prisma.user.count()).toBe(1);
    });

    it.each([
        ["a password that is too short", { password: "Short1" }],
        ["a password with no number", { password: "NoNumbersHere" }],
        ["a password with no letter", { password: "1234567890" }],
        ["an invalid email", { email: "not-an-email" }],
        ["a username that is too short", { username: "ab" }],
        ["a username with illegal characters", { username: "bad name!" }],
        ["a missing password", { password: undefined }],
        ["an unknown key such as role escalation", { role: "admin" }],
    ])("returns 400 for %s and writes nothing", async (_label, override) => {
        const res = await request(app)
            .post("/api/auth/signup")
            .send({ ...valid, ...override });

        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe("VALIDATION_ERROR");
        expect(Array.isArray(res.body.error.details)).toBe(true);
        expect(await prisma.user.count()).toBe(0);
        if (override.password) {
            // Validation messages describe the rule, never the submitted value.
            expect(JSON.stringify(res.body)).not.toContain(override.password);
        }
    });

    it("returns 400 INVALID_JSON for a malformed body", async () => {
        const res = await request(app)
            .post("/api/auth/signup")
            .set("Content-Type", "application/json")
            .send("{ not json");

        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe("INVALID_JSON");
    });
});

describe("POST /api/auth/login (FR-034)", () => {
    it("returns a short-lived access token in the body and the refresh token only in a cookie", async () => {
        const user = await createUser();

        const res = await loginAs();

        expect(res.status).toBe(200);
        expect(res.body).toMatchObject({ token_type: "Bearer", expires_in: 900 });
        expect(res.body.user).toMatchObject({ id: user.id, email: LEARNER_EMAIL, role: "learner" });
        expect(res.body.refresh_token).toBeUndefined();

        const claims = verifyAccessToken(res.body.access_token);
        expect(claims.sub).toBe(user.id);
        expect(claims.role).toBe("learner");

        const setCookie = findSetCookie(res, "refresh_token");
        expect(setCookie).toBeDefined();
        expect(setCookie).toContain("HttpOnly");
        expect(setCookie).toContain("SameSite=Strict");
        expect(setCookie).toContain("Path=/api/auth");
        expect(res.headers["cache-control"]).toBe("no-store");
    });

    it("stores only the SHA-256 hash of the refresh token", async () => {
        const user = await createUser();

        const res = await loginAs();
        const raw = cookieValue(findSetCookie(res, "refresh_token"));

        const rows = await prisma.refreshToken.findMany({ where: { userId: user.id } });
        expect(rows).toHaveLength(1);
        expect(rows[0].tokenHash).toBe(hashToken(raw));
        expect(rows[0].tokenHash).not.toBe(raw);
        expect(rows[0].tokenHash).toMatch(/^[0-9a-f]{64}$/);
    });

    it("gives the identical generic 401 for a wrong password and an unknown email (no user enumeration)", async () => {
        await createUser();

        const wrongPassword = await loginAs(LEARNER_EMAIL, "WrongPassword9");
        const unknownEmail = await loginAs("nobody@example.com", TEST_PASSWORD);

        expect(wrongPassword.status).toBe(401);
        expect(unknownEmail.status).toBe(401);
        expect(unknownEmail.body).toEqual(wrongPassword.body);
        expect(wrongPassword.headers["set-cookie"]).toBeUndefined();
    });

    it("treats a soft-deleted account like an unknown one", async () => {
        const user = await createUser();
        await prisma.user.update({ where: { id: user.id }, data: { deletedAt: new Date() } });

        const res = await loginAs();

        expect(res.status).toBe(401);
        expect(res.body.error.message).toBe("Invalid email or password");
    });

    it("returns 400 for a missing password", async () => {
        const res = await request(app).post("/api/auth/login").send({ email: LEARNER_EMAIL });

        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe("VALIDATION_ERROR");
    });

    it("never leaks password_hash on success or failure (NFR-B02)", async () => {
        await createUser();

        const ok = await loginAs();
        const bad = await loginAs(LEARNER_EMAIL, "WrongPassword9");

        for (const res of [ok, bad]) {
            const serialized = JSON.stringify(res.body);
            expect(serialized).not.toContain("password_hash");
            expect(serialized).not.toContain("passwordHash");
            expect(serialized).not.toContain("argon2");
        }
    });
});

describe("POST /api/auth/refresh (FR-035)", () => {
    it("rotates the refresh token and issues a new access token", async () => {
        const { user, res: login, cookie } = await createAndLogin();

        const res = await request(app).post("/api/auth/refresh").set("Cookie", cookie);

        expect(res.status).toBe(200);
        expect(verifyAccessToken(res.body.access_token).sub).toBe(user.id);
        expect(res.body.refresh_token).toBeUndefined();

        const nextCookie = findSetCookie(res, "refresh_token");
        expect(nextCookie).toBeDefined();
        expect(cookieValue(nextCookie)).not.toBe(cookieValue(findSetCookie(login, "refresh_token")));

        // Old row revoked and chained to the new one; the new row is live.
        const oldRow = await prisma.refreshToken.findFirst({ where: { tokenHash: hashToken(cookie.split("=")[1]) } });
        const newRow = await prisma.refreshToken.findFirst({ where: { tokenHash: hashToken(cookieValue(nextCookie)) } });
        expect(oldRow.revokedAt).not.toBeNull();
        expect(oldRow.replacedById).toBe(newRow.id);
        expect(newRow.revokedAt).toBeNull();
    });

    it("lets the rotated token be used again", async () => {
        const { cookie } = await createAndLogin();
        const first = await request(app).post("/api/auth/refresh").set("Cookie", cookie);

        const second = await request(app)
            .post("/api/auth/refresh")
            .set("Cookie", cookiePair(findSetCookie(first, "refresh_token")));

        expect(second.status).toBe(200);
    });

    it("revokes the whole token family when a rotated token is replayed (reuse detection)", async () => {
        const { cookie: original } = await createAndLogin();
        const rotated = await request(app).post("/api/auth/refresh").set("Cookie", original);
        const current = cookiePair(findSetCookie(rotated, "refresh_token"));

        const replay = await request(app).post("/api/auth/refresh").set("Cookie", original);
        expect(replay.status).toBe(401);

        // The legitimate, newest token is now dead too: the family was revoked.
        const afterReplay = await request(app).post("/api/auth/refresh").set("Cookie", current);
        expect(afterReplay.status).toBe(401);

        const rows = await prisma.refreshToken.findMany();
        expect(rows).toHaveLength(2);
        expect(rows.every((row) => row.revokedAt !== null)).toBe(true);
    });

    it("returns 401 when the cookie is missing", async () => {
        const res = await request(app).post("/api/auth/refresh");

        expect(res.status).toBe(401);
        expect(res.body.error.code).toBe("UNAUTHENTICATED");
    });

    it("returns 401 for a garbage cookie and tells the browser to drop it", async () => {
        const res = await request(app).post("/api/auth/refresh").set("Cookie", "refresh_token=not-a-real-token");

        expect(res.status).toBe(401);
        expect(findSetCookie(res, "refresh_token")).toContain("Expires=Thu, 01 Jan 1970");
    });

    it("rejects an access token presented as a refresh token (separate signing secrets)", async () => {
        const { res: login } = await createAndLogin();

        const res = await request(app)
            .post("/api/auth/refresh")
            .set("Cookie", `refresh_token=${login.body.access_token}`);

        expect(res.status).toBe(401);
    });

    it("rejects the refresh token of a soft-deleted user", async () => {
        const { user, cookie } = await createAndLogin();
        await prisma.user.update({ where: { id: user.id }, data: { deletedAt: new Date() } });

        const res = await request(app).post("/api/auth/refresh").set("Cookie", cookie);

        expect(res.status).toBe(401);
    });
});

describe("POST /api/auth/logout (FR-036)", () => {
    it("revokes the refresh token, clears the cookie, and the token can never refresh again", async () => {
        const { cookie } = await createAndLogin();

        const res = await request(app).post("/api/auth/logout").set("Cookie", cookie);

        expect(res.status).toBe(204);
        expect(findSetCookie(res, "refresh_token")).toContain("Expires=Thu, 01 Jan 1970");

        const rows = await prisma.refreshToken.findMany();
        expect(rows).toHaveLength(1);
        expect(rows[0].revokedAt).not.toBeNull();

        const after = await request(app).post("/api/auth/refresh").set("Cookie", cookie);
        expect(after.status).toBe(401);
    });

    it("also revokes tokens that were rotated from the presented one", async () => {
        const { cookie: original } = await createAndLogin();
        const rotated = await request(app).post("/api/auth/refresh").set("Cookie", original);
        const current = cookiePair(findSetCookie(rotated, "refresh_token"));

        // Logging out with a stale token must not leave the live descendant usable.
        await request(app).post("/api/auth/logout").set("Cookie", original);

        const res = await request(app).post("/api/auth/refresh").set("Cookie", current);
        expect(res.status).toBe(401);
    });

    it("returns 401 when the cookie is missing", async () => {
        const res = await request(app).post("/api/auth/logout");

        expect(res.status).toBe(401);
    });

    it("returns 401 for a garbage cookie", async () => {
        const res = await request(app).post("/api/auth/logout").set("Cookie", "refresh_token=garbage");

        expect(res.status).toBe(401);
    });
});

describe("rate limiting (NFR-B04)", () => {
    it("returns 429 on login after 5 requests from one IP, using the real default threshold", async () => {
        const strictApp = createApp({ rateLimits: { general: { limit: 10_000 } } });
        const attempt = () =>
            request(strictApp).post("/api/auth/login").send({ email: "nobody@example.com", password: TEST_PASSWORD });

        for (let i = 0; i < 5; i += 1) {
            expect((await attempt()).status).toBe(401);
        }
        const blocked = await attempt();

        expect(blocked.status).toBe(429);
        expect(blocked.body.error.code).toBe("RATE_LIMITED");
    });

    it("shares one auth budget between login and signup", async () => {
        const strictApp = createApp({ rateLimits: { general: { limit: 10_000 } } });

        for (let i = 0; i < 3; i += 1) {
            await request(strictApp).post("/api/auth/login").send({ email: "nobody@example.com", password: TEST_PASSWORD });
        }
        for (let i = 0; i < 2; i += 1) {
            await request(strictApp).post("/api/auth/signup").send({});
        }
        const blocked = await request(strictApp)
            .post("/api/auth/login")
            .send({ email: "nobody@example.com", password: TEST_PASSWORD });

        expect(blocked.status).toBe(429);
    });

    it("applies the general limiter independently to routes outside login and signup", async () => {
        const tightApp = createApp({ rateLimits: { general: { limit: 2 }, auth: { limit: 10_000 } } });

        expect((await request(tightApp).post("/api/auth/refresh")).status).toBe(401);
        expect((await request(tightApp).post("/api/auth/refresh")).status).toBe(401);
        const blocked = await request(tightApp).post("/api/auth/refresh");

        expect(blocked.status).toBe(429);
        expect(blocked.body.error.code).toBe("RATE_LIMITED");
    });
});

describe("app-wide behaviour", () => {
    it("returns the standard JSON error shape for an unknown route", async () => {
        const res = await request(app).get("/api/does-not-exist");

        expect(res.status).toBe(404);
        expect(res.body).toEqual({ error: { code: "NOT_FOUND", message: "Route not found" } });
    });

    it("allows credentialed CORS only from the configured origin", async () => {
        const allowed = await request(app)
            .options("/api/auth/login")
            .set("Origin", "http://localhost:5173")
            .set("Access-Control-Request-Method", "POST");
        const foreign = await request(app)
            .options("/api/auth/login")
            .set("Origin", "https://evil.example")
            .set("Access-Control-Request-Method", "POST");

        expect(allowed.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
        expect(allowed.headers["access-control-allow-credentials"]).toBe("true");
        expect(foreign.headers["access-control-allow-origin"]).toBeUndefined();

        const pnaAllowed = await request(app)
            .options("/api/auth/signup")
            .set("Origin", "http://localhost:5173")
            .set("Access-Control-Request-Method", "POST")
            .set("Access-Control-Request-Private-Network", "true");
        expect(pnaAllowed.headers["access-control-allow-private-network"]).toBe("true");

        const pnaForeign = await request(app)
            .options("/api/auth/signup")
            .set("Origin", "https://evil.example")
            .set("Access-Control-Request-Method", "POST")
            .set("Access-Control-Request-Private-Network", "true");
        expect(pnaForeign.headers["access-control-allow-private-network"]).toBeUndefined();
    });

    it("sets security headers via helmet", async () => {
        const res = await request(app).get("/api/does-not-exist");

        expect(res.headers["x-content-type-options"]).toBe("nosniff");
        expect(res.headers["x-powered-by"]).toBeUndefined();
        expect(res.headers["permissions-policy"]).toContain("camera=()");
    });

    it("rejects untrusted Origins and cross-site Sec-Fetch-Site on refresh and logout cookies", async () => {
        const { cookie } = await createAndLogin();

        const evilRefresh = await request(app)
            .post("/api/auth/refresh")
            .set("Origin", "https://evil.example")
            .set("Cookie", cookie);
        expect(evilRefresh.status).toBe(403);

        const crossSiteLogout = await request(app)
            .post("/api/auth/logout")
            .set("Sec-Fetch-Site", "cross-site")
            .set("Cookie", cookie);
        expect(crossSiteLogout.status).toBe(403);

        const trustedRefresh = await request(app)
            .post("/api/auth/refresh")
            .set("Origin", "http://localhost:5173")
            .set("Cookie", cookie);
        expect(trustedRefresh.status).toBe(200);
    });

    it("rejects access tokens with mismatched JWT issuer or audience", async () => {
        const user = await createUser();
        const wrongAudience = jwt.sign({ role: user.role }, process.env.JWT_ACCESS_SECRET, {
            algorithm: "HS256",
            issuer: "codenlearn-api",
            audience: "wrong-audience",
            subject: user.id,
            expiresIn: "15m",
        });

        const res = await request(app).get("/api/users/me").set("Authorization", `Bearer ${wrongAudience}`);
        expect(res.status).toBe(401);
    });

    it("enforces per-account login rate limit and records security audit events", async () => {
        await createUser();
        const acctLimitedApp = createApp({
            rateLimits: { general: { limit: 10_000 }, auth: { limit: 10_000 }, loginAccount: { limit: 2 } },
        });

        expect((await request(acctLimitedApp).post("/api/auth/login").send({ email: LEARNER_EMAIL, password: "WrongPassword9" })).status).toBe(401);
        expect((await request(acctLimitedApp).post("/api/auth/login").send({ email: LEARNER_EMAIL.toUpperCase(), password: "WrongPassword9" })).status).toBe(401);
        const blocked = await request(acctLimitedApp).post("/api/auth/login").send({ email: LEARNER_EMAIL, password: TEST_PASSWORD });
        expect(blocked.status).toBe(429);

        const logs = await prisma.auditLog.findMany({ where: { eventType: "AUTH_LOGIN_FAILED" } });
        expect(logs.length).toBeGreaterThanOrEqual(2);
    });

    it("purges expired and aged revoked refresh tokens while preserving live tokens", async () => {
        const user = await createUser();
        const now = Date.now();
        await prisma.refreshToken.create({
            data: {
                userId: user.id,
                tokenHash: "a".repeat(64),
                expiresAt: new Date(now - 60_000),
            },
        });
        await prisma.refreshToken.create({
            data: {
                userId: user.id,
                tokenHash: "b".repeat(64),
                expiresAt: new Date(now + 60_000),
                revokedAt: new Date(now - 2 * 24 * 60 * 60 * 1000),
            },
        });
        await prisma.refreshToken.create({
            data: {
                userId: user.id,
                tokenHash: "c".repeat(64),
                expiresAt: new Date(now + 60_000),
            },
        });

        const purged = await purgeExpiredRefreshTokens();
        expect(purged).toBe(2);
        const remaining = await prisma.refreshToken.findMany();
        expect(remaining).toHaveLength(1);
        expect(remaining[0].tokenHash).toBe("c".repeat(64));
    });

    it("supports password reset token issuance, one-time consumption, and refresh revocation", async () => {
        const { cookie } = await createAndLogin();

        const unknown = await request(app)
            .post("/api/auth/forgot-password")
            .send({ email: "nobody@example.com" });
        expect(unknown.status).toBe(200);
        expect(unknown.body.dev_reset_token).toBeUndefined();

        const issued = await request(app)
            .post("/api/auth/forgot-password")
            .send({ email: LEARNER_EMAIL });
        expect(issued.status).toBe(200);
        expect(typeof issued.body.dev_reset_token).toBe("string");

        const resetRes = await request(app)
            .post("/api/auth/reset-password")
            .send({ token: issued.body.dev_reset_token, password: "NewPassword99" });
        expect(resetRes.status).toBe(200);

        // Old refresh cookie is revoked and old password fails; new password works.
        expect((await request(app).post("/api/auth/refresh").set("Cookie", cookie)).status).toBe(401);
        expect((await loginAs(LEARNER_EMAIL, TEST_PASSWORD)).status).toBe(401);
        expect((await loginAs(LEARNER_EMAIL, "NewPassword99")).status).toBe(200);

        // Reusing the reset token is rejected.
        const replay = await request(app)
            .post("/api/auth/reset-password")
            .send({ token: issued.body.dev_reset_token, password: "AnotherPassword99" });
        expect(replay.status).toBe(400);
        expect(replay.body.error.code).toBe("INVALID_RESET_TOKEN");
    });
});
