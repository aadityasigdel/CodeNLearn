import { cache } from "../src/cache/index.js";
import { prisma } from "../src/db/client.js";
import { hashPassword } from "../src/utils/password.js";

export { prisma };

// Fixture password for test accounts only. It satisfies the signup password policy.
export const TEST_PASSWORD = "Password123";

// Wipes every table and clears cache/rate-limit buckets between tests. Guarded twice:
// testEnv.js already refuses a non-"test" database, and this re-checks the URL Prisma will use.
export async function resetDatabase() {
    const name = new URL(process.env.DATABASE_URL).pathname.replace(/^\//, "");
    if (!/test/i.test(name)) {
        throw new Error('Refusing to truncate a database whose name does not contain "test"');
    }
    await cache.clearAll();
    await prisma.$executeRawUnsafe(
        "TRUNCATE TABLE password_reset_tokens, audit_logs, study_space_snapshots, refresh_tokens, submissions, challenges, users RESTART IDENTITY CASCADE",
    );
}

// Creates an account directly in the database (skipping the HTTP layer), for tests that need an existing user.
export async function createUser({
    username = "learner1",
    email = "learner1@example.com",
    password = TEST_PASSWORD,
    role = "learner",
} = {}) {
    return prisma.user.create({
        data: { username, email, role, passwordHash: await hashPassword(password) },
    });
}
