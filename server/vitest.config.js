import { defineConfig } from "vitest/config";

// Backend test config. Deliberately separate from the frontend's root vitest.config.js (jsdom + React):
// this suite runs in plain Node against a real, disposable PostgreSQL database (BACKEND_ARCHITECTURE.md section 6).
export default defineConfig({
    test: {
        environment: "node",
        include: ["tests/**/*.test.js"],
        // Once per run, in the main process: migrate the test database (twice, to prove idempotence, NFR-B03).
        globalSetup: ["./tests/globalSetup.js"],
        // Once per test file, before it imports app code: sets the environment config/env.js validates.
        setupFiles: ["./tests/setup.js"],
        // Every integration file truncates the same database, so files must not run concurrently.
        fileParallelism: false,
        testTimeout: 20_000,
        hookTimeout: 60_000,
    },
});
