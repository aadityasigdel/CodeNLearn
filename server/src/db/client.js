import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Singleton Prisma client. DATABASE_URL is read by Prisma from the environment
// (validated at boot by config/env.js).
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

export const prisma = new PrismaClient({
    adapter,
    log: ["warn", "error"],
});
