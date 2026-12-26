import { z } from "zod";

// Request schemas for /api/auth/*. Every body schema is `.strict()`: unknown keys (for example a
// client trying to send `role: "admin"`) are rejected with 400 instead of being silently ignored.

const email = z.string().trim().toLowerCase().email("must be a valid email address").max(254);

const username = z
    .string()
    .trim()
    .min(3, "must be at least 3 characters")
    .max(32, "must be at most 32 characters")
    .regex(/^[A-Za-z0-9_.-]+$/, "may only contain letters, numbers, dots, underscores and hyphens");

// Password policy (not specified in the docs; chosen here and flagged for owner review):
// 10-128 characters with at least one letter and one number. The upper bound also caps hashing work.
const newPassword = z
    .string()
    .min(10, "must be at least 10 characters")
    .max(128, "must be at most 128 characters")
    .regex(/[A-Za-z]/, "must contain at least one letter")
    .regex(/\d/, "must contain at least one number");

export const signupBody = z.object({ username, email, password: newPassword }).strict();

export const loginBody = z
    .object({
        email,
        password: z.string().min(1, "is required").max(128, "must be at most 128 characters"),
    })
    .strict();

export const forgotPasswordBody = z.object({ email }).strict();

export const resetPasswordBody = z
    .object({
        token: z.string().trim().min(16, "is invalid").max(256),
        password: newPassword,
    })
    .strict();
