import { z } from "zod";

const uuid = z.string().uuid();
const difficulty = z.enum(["Beginner", "Intermediate", "Advanced"]);

export const challengeIdParams = z.object({ id: uuid }).strict();

export const challengeQuery = z
    .object({
        difficulty: difficulty.optional(),
    })
    .strict();

export const challengeBody = z
    .object({
        title: z.string().trim().min(1).max(160),
        description: z.string().trim().min(1).max(20_000),
        difficulty,
    })
    .strict();
