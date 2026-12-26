import { z } from "zod";

const uuid = z.string().uuid();

export const challengeSubmissionParams = z.object({ id: uuid }).strict();

export const submitBody = z
    .object({
        submitted_code: z
            .string()
            .min(1)
            .max(64 * 1024)
            .refine((value) => value.trim().length > 0, "must not be empty"),
    })
    .strict();

export const submissionsQuery = z
    .object({
        page: z.coerce.number().int().min(1).max(100_000).optional(),
        pageSize: z.coerce.number().int().min(1).max(100).optional(),
    })
    .strict();

export const reviewParams = z.object({ id: uuid }).strict();

export const reviewBody = z
    .object({
        approved: z.boolean(),
        feedback: z.string().trim().min(1).max(2000),
    })
    .strict();
