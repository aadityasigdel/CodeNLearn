import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { loadTestEnv, serverRoot } from "./testEnv.js";

// Runs once per `vitest run`, in the main process, before any test file.
// Applies the committed Prisma migrations to the disposable test database with `prisma migrate deploy`
// (the same command production uses), and runs it a second time: it must be a harmless no-op (NFR-B03).
export default function globalSetup() {
    loadTestEnv();

    // Resolved by path rather than through `npx`, so it behaves the same on Windows and Linux.
    const prismaCli = path.join(serverRoot, "node_modules", "prisma", "build", "index.js");
    if (!existsSync(prismaCli)) {
        throw new Error("Prisma CLI not found. Run `npm install` inside server/ first.");
    }

    for (const attempt of [1, 2]) {
        console.log(`[globalSetup] prisma migrate deploy (run ${attempt} of 2)`);
        execFileSync(process.execPath, [prismaCli, "migrate", "deploy"], {
            cwd: serverRoot,
            stdio: "inherit",
            env: process.env,
        });
    }
}
