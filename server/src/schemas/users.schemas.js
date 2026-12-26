import { z } from "zod";

const uuid = z.string().uuid();

const profilePicture = z.preprocess(
    (value) => (value === "" ? null : value),
    z
        .string()
        .trim()
        .url()
        .refine((value) => ["http:", "https:"].includes(new URL(value).protocol), {
            message: "must use http or https",
        })
        .nullable(),
);

export const profileUpdateBody = z
    .object({
        company: z.string().trim().max(120).nullable().optional(),
        bio: z.string().trim().max(2000).nullable().optional(),
        phone: z.string().trim().max(40).nullable().optional(),
        profile_picture: profilePicture.optional(),
    })
    .strict()
    .refine((value) => Object.keys(value).length > 0, { message: "at least one field is required" });

export const userIdParams = z.object({ id: uuid }).strict();

export const usersQuery = z
    .object({
        search: z.string().trim().max(100).optional().default(""),
        page: z.coerce.number().int().min(1).max(100_000).optional().default(1),
        pageSize: z.coerce.number().int().min(1).max(100).optional().default(20),
    })
    .strict();

export const auditLogsQuery = z
    .object({
        event_type: z.string().trim().min(1).max(80).optional(),
        page: z.coerce.number().int().min(1).max(100_000).optional().default(1),
        pageSize: z.coerce.number().int().min(1).max(100).optional().default(50),
    })
    .strict();
