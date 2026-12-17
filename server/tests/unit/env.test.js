import { describe, expect, it } from "vitest";
import { EnvValidationError, parseEnv } from "../../src/config/env.js";

// Fail-fast environment validation (BACKEND_ARCHITECTURE.md section 5, SEC-001).
// parseEnv is tested directly; the process-exit wrapper around it is not.

const valid = {
    DATABASE_URL: "postgresql://user:pass@localhost:5432/codenlearn",
    JWT_ACCESS_SECRET: "a".repeat(32),
    JWT_REFRESH_SECRET: "b".repeat(32),
    CORS_ORIGIN: "http://localhost:5173",
};

function problemsFor(source) {
    try {
        parseEnv(source);
    } catch (error) {
        expect(error).toBeInstanceOf(EnvValidationError);
        return error;
    }
    throw new Error("expected parseEnv to throw");
}

describe("parseEnv", () => {
    it("accepts a minimal valid environment and applies the documented defaults", () => {
        const env = parseEnv(valid);

        expect(env).toMatchObject({
            NODE_ENV: "development",
            PORT: 4000,
            ACCESS_TOKEN_TTL: "15m",
            REFRESH_TOKEN_TTL: "7d",
            TRUST_PROXY: 0,
            CORS_ORIGIN: ["http://localhost:5173"],
        });
        expect(env.COOKIE_DOMAIN).toBeUndefined();
    });

    it("parses a comma-separated CORS allowlist", () => {
        const env = parseEnv({ ...valid, CORS_ORIGIN: "http://localhost:5173, https://app.example.com" });

        expect(env.CORS_ORIGIN).toEqual(["http://localhost:5173", "https://app.example.com"]);
    });

    it.each(["JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET", "DATABASE_URL", "CORS_ORIGIN"])("refuses to boot without %s", (name) => {
        const source = { ...valid };
        delete source[name];

        expect(problemsFor(source).problems.join(" ")).toContain(name);
    });

    it("rejects a secret shorter than 32 characters without echoing its value", () => {
        const error = problemsFor({ ...valid, JWT_ACCESS_SECRET: "too-short-secret-value" });

        expect(error.message).toContain("JWT_ACCESS_SECRET");
        expect(error.message).not.toContain("too-short-secret-value");
    });

    it("rejects identical access and refresh secrets", () => {
        const same = "s".repeat(40);

        expect(problemsFor({ ...valid, JWT_ACCESS_SECRET: same, JWT_REFRESH_SECRET: same }).message).toContain("must differ");
    });

    it.each(["*", "http://localhost:5173/", "localhost:5173", "ftp://example.com", ""])("rejects the CORS origin %j", (origin) => {
        expect(problemsFor({ ...valid, CORS_ORIGIN: origin }).problems.join(" ")).toContain("CORS_ORIGIN");
    });

    it("rejects a non-PostgreSQL DATABASE_URL", () => {
        expect(problemsFor({ ...valid, DATABASE_URL: "mysql://u:p@localhost/db" }).problems.join(" ")).toContain("DATABASE_URL");
    });

    it("rejects a malformed token lifetime", () => {
        expect(problemsFor({ ...valid, ACCESS_TOKEN_TTL: "fifteen minutes" }).problems.join(" ")).toContain("ACCESS_TOKEN_TTL");
    });
});
