import { z } from "zod";

const slug = z.string().trim().min(2).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const courseIdParams = z.object({ id: z.string().uuid() }).strict();
export const courseQuery = z.object({ status: z.enum(["published", "archived"]).default("published"), page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(20) }).strict();
export const courseBody = z.object({ slug, title: z.string().trim().min(2).max(160), description: z.string().trim().min(10).max(2000), status: z.enum(["draft", "published", "archived"]).default("draft"), modules: z.array(z.object({ slug, title: z.string().trim().min(2).max(160), position: z.number().int().min(1), lessons: z.array(z.object({ slug, title: z.string().trim().min(2).max(160), summary: z.string().trim().min(1).max(500), content: z.record(z.string(), z.unknown()), position: z.number().int().min(1) })).max(200) })).max(100).default([]) }).strict().superRefine((value, ctx) => { if (value.status === "published" && value.modules.length === 0) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["modules"], message: "published courses require at least one module" }); });
