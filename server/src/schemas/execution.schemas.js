import { z } from "zod";
export const executionJobIdParams = z.object({ id: z.string().uuid() }).strict();
export const executionJobBody = z.object({ language: z.literal("javascript"), source: z.string().min(1).max(100_000) }).strict();
