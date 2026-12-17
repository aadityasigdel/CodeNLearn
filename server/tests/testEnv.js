import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function databaseName(url) {
    try {
        return new URL(url).pathname.replace(/^\//, "");
    } catch {
        return "";
    }
}

// Prepares process.env for the test run. config/env.js validates it when app code is first imported,
// so this must run before any test file imports src/.
//
//  - TEST_DATABASE_URL comes from the shell or from server/.env.test (never committed; see .env.test.example).
//  - Safety guard: the suite TRUNCATES every table, so the database name must contain "test".
//  - JWT secrets are random per process and never written anywhere: no secret is hardcoded for tests either.
export function loadTestEnv() {
    const envFile = path.join(serverRoot, ".env.test");
    // loadEnvFile never overrides variables that are already set in the shell.
    if (existsSync(envFile)) process.loadEnvFile(envFile);

    const url = process.env.TEST_DATABASE_URL;
    if (!url) {
        throw new Error(
            "TEST_DATABASE_URL is not set. Copy server/.env.test.example to server/.env.test and point it at a disposable PostgreSQL database.",
        );
    }
    if (!/test/i.test(databaseName(url))) {
        throw new Error('Refusing to run: the database name in TEST_DATABASE_URL must contain "test" because the suite truncates every table.');
    }

    process.env.NODE_ENV = "test";
    process.env.DATABASE_URL = url;
    process.env.JWT_ACCESS_SECRET = randomBytes(48).toString("base64");
    process.env.JWT_REFRESH_SECRET = randomBytes(48).toString("base64");
    process.env.ACCESS_TOKEN_TTL = "15m";
    process.env.REFRESH_TOKEN_TTL = "7d";
    process.env.CORS_ORIGIN = "http://localhost:5173";
    process.env.TRUST_PROXY = "0";
    delete process.env.COOKIE_DOMAIN;
}
