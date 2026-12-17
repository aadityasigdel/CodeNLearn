import { describe, expect, it } from "vitest";
import { parseDurationMs } from "../../src/utils/duration.js";
import { hashPassword, verifyPassword } from "../../src/utils/password.js";
import {
    hashesMatch,
    hashToken,
    signAccessToken,
    signRefreshToken,
    verifyAccessToken,
    verifyRefreshToken,
} from "../../src/utils/tokens.js";

const USER_ID = "7c6f0f0e-0000-4000-8000-000000000001";
const TOKEN_ID = "7c6f0f0e-0000-4000-8000-000000000002";

const base64url = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");

describe("password hashing (Argon2id)", () => {
    it("produces an Argon2id hash that verifies only the right password", async () => {
        const hash = await hashPassword("Password123");

        expect(hash).toMatch(/^\$argon2id\$/);
        expect(await verifyPassword(hash, "Password123")).toBe(true);
        expect(await verifyPassword(hash, "Password124")).toBe(false);
    });

    it("salts every hash", async () => {
        expect(await hashPassword("Password123")).not.toBe(await hashPassword("Password123"));
    });

    it("returns false instead of throwing for a malformed stored hash", async () => {
        expect(await verifyPassword("not-a-hash", "Password123")).toBe(false);
    });
});

describe("tokens", () => {
    it("round-trips an access token carrying the subject and role", () => {
        const claims = verifyAccessToken(signAccessToken({ id: USER_ID, role: "admin" }));

        expect(claims.sub).toBe(USER_ID);
        expect(claims.role).toBe("admin");
        expect(claims.exp - claims.iat).toBe(900);
    });

    it("round-trips a refresh token whose jti is the stored row id", () => {
        const claims = verifyRefreshToken(signRefreshToken({ userId: USER_ID, tokenId: TOKEN_ID }));

        expect(claims.sub).toBe(USER_ID);
        expect(claims.jti).toBe(TOKEN_ID);
    });

    it("keeps access and refresh tokens from validating as each other (separate secrets)", () => {
        const access = signAccessToken({ id: USER_ID, role: "learner" });
        const refresh = signRefreshToken({ userId: USER_ID, tokenId: TOKEN_ID });

        expect(() => verifyRefreshToken(access)).toThrow();
        expect(() => verifyAccessToken(refresh)).toThrow();
    });

    it("rejects an unsigned (alg: none) token", () => {
        const forged = `${base64url({ alg: "none", typ: "JWT" })}.${base64url({
            sub: USER_ID,
            role: "admin",
            exp: Math.floor(Date.now() / 1000) + 600,
        })}.`;

        expect(() => verifyAccessToken(forged)).toThrow();
    });

    it("rejects a token whose payload was tampered with", () => {
        const [header, , signature] = signAccessToken({ id: USER_ID, role: "learner" }).split(".");
        const tamperedPayload = base64url({ sub: USER_ID, role: "admin", exp: Math.floor(Date.now() / 1000) + 600 });

        expect(() => verifyAccessToken(`${header}.${tamperedPayload}.${signature}`)).toThrow();
    });

    it("hashes refresh tokens deterministically with SHA-256 and compares in constant time", () => {
        const hash = hashToken("some-token");

        expect(hash).toMatch(/^[0-9a-f]{64}$/);
        expect(hashToken("some-token")).toBe(hash);
        expect(hashesMatch(hash, hashToken("some-token"))).toBe(true);
        expect(hashesMatch(hash, hashToken("other-token"))).toBe(false);
    });
});

describe("parseDurationMs", () => {
    it.each([
        ["30s", 30_000],
        ["15m", 900_000],
        ["12h", 43_200_000],
        ["7d", 604_800_000],
    ])("parses %s", (input, expected) => {
        expect(parseDurationMs(input)).toBe(expected);
    });

    it("rejects an invalid duration", () => {
        expect(() => parseDurationMs("soon")).toThrow();
    });
});
