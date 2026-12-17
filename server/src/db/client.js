import { PrismaClient } from "@prisma/client";

// Singleton Prisma client. DATABASE_URL is read by Prisma from the environment
// (validated at boot by config/env.js).
export const prisma = new PrismaClient({
    log: ["warn", "error"],
});
