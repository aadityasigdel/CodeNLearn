import { z } from "zod";

// Fail-fast environment validation (BACKEND_ARCHITECTURE.md section 5, SEC-001).
// Nothing here has an insecure fallback: a missing or malformed secret stops the process at boot.
// Error output lists variable NAMES and rules only, never values.

const ttl = z.string().regex(/^\d+[smhd]$/, "must look like 15m, 12h or 7d");

function parseOriginList(value) {
    return value
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean);
}

function isValidOriginList(value) {
    const origins = parseOriginList(value);
    if (origins.length === 0) return false;
    return origins.every((origin) => {
        try {
            const url = new URL(origin);
            return (url.protocol === "http:" || url.protocol === "https:") && url.origin === origin;
        } catch {
            return false;
        }
    });
}

const optionalTrimmed = z
    .string()
    .optional()
    .transform((value) => (value && value.trim() ? value.trim() : undefined));

const envSchema = z
    .object({
        NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
        PORT: z.coerce.number().int().min(1).max(65535).default(4000),
        DATABASE_URL: z
            .string()
            .refine((value) => /^postgres(ql)?:\/\//.test(value), "must be a PostgreSQL connection URL (postgresql://...)"),
        JWT_ACCESS_SECRET: z.string().min(32, "must be at least 32 characters"),
        JWT_REFRESH_SECRET: z.string().min(32, "must be at least 32 characters"),
        JWT_ISSUER: z.string().trim().min(1).max(120).default("codenlearn-api"),
        JWT_AUDIENCE: z.string().trim().min(1).max(120).default("codenlearn-client"),
        ACCESS_TOKEN_TTL: ttl.default("15m"),
        REFRESH_TOKEN_TTL: ttl.default("7d"),
        CORS_ORIGIN: z
            .string()
            .refine(
                isValidOriginList,
                "must be a comma-separated list of exact origins such as https://app.example.com (no path, no trailing slash, no wildcard)",
            )
            .transform(parseOriginList),
        COOKIE_DOMAIN: optionalTrimmed,
        COOKIE_SAME_SITE: z.enum(["strict", "lax", "none"]).default("strict"),
        TRUST_PROXY: z.coerce.number().int().min(0).max(10).default(0),
        REDIS_URL: optionalTrimmed.refine(
            (value) => !value || /^rediss?:\/\//.test(value),
            "must use redis:// or rediss://",
        ),
        CLOUDINARY_CLOUD_NAME: optionalTrimmed,
        CLOUDINARY_API_KEY: optionalTrimmed,
        CLOUDINARY_API_SECRET: optionalTrimmed,
        CACHE_MAX_ENTRIES: z.coerce.number().int().min(50).max(100_000).default(1000),
        CACHE_TTL_MS: z.coerce.number().int().min(1000).max(3_600_000).default(30_000),
        DB_POOL_MAX: z.coerce.number().int().min(2).max(100).default(10),
        DB_STATEMENT_TIMEOUT_MS: z.coerce.number().int().min(500).max(60_000).default(10_000),
        REQUEST_TIMEOUT_MS: z.coerce.number().int().min(1000).max(120_000).default(15_000),
        METRICS_TOKEN: optionalTrimmed.refine(
            (value) => !value || value.length >= 16,
            "must be at least 16 characters when configured",
        ),
    })
    .superRefine((value, ctx) => {
        if (value.JWT_ACCESS_SECRET === value.JWT_REFRESH_SECRET) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ["JWT_REFRESH_SECRET"],
                message: "must differ from JWT_ACCESS_SECRET",
            });
        }
        if (value.COOKIE_SAME_SITE === "none" && value.NODE_ENV !== "production") {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ["COOKIE_SAME_SITE"],
                message: "requires NODE_ENV=production so Secure cookies can be set",
            });
        }
    });

export class EnvValidationError extends Error {
    constructor(problems) {
        super(`Invalid environment configuration: ${problems.join("; ")}`);
        this.name = "EnvValidationError";
        this.problems = problems;
    }
}

export function parseEnv(source = process.env) {
    const result = envSchema.safeParse(source);
    if (!result.success) {
        throw new EnvValidationError(result.error.issues.map((issue) => `${issue.path.join(".") || "(env)"}: ${issue.message}`));
    }
    return result.data;
}

function loadEnvOrExit() {
    try {
        return Object.freeze(parseEnv(process.env));
    } catch (error) {
        if (error instanceof EnvValidationError) {
            console.error(`Invalid environment configuration:\n${error.problems.map((problem) => `  - ${problem}`).join("\n")}`);
            process.exit(1);
        }
        throw error;
    }
}

export const env = loadEnvOrExit();
