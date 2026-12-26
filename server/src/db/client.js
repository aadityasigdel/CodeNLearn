import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { env } from "../config/env.js";

const { Pool } = pg;

// Hardened PostgreSQL connection pool with bounded concurrency and query timeouts.
const pool = new Pool({
    connectionString: env.DATABASE_URL,
    max: env.DB_POOL_MAX ?? 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    statement_timeout: env.DB_STATEMENT_TIMEOUT_MS ?? 10_000,
    application_name: "codenlearn-api",
});

const adapter = new PrismaPg(pool);

export const prisma = new PrismaClient({
    adapter,
    log: ["warn", "error"],
});

export async function closeDatabase() {
    await prisma.$disconnect();
    await pool.end();
}
