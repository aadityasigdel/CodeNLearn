import { timingSafeEqual } from "node:crypto";
import helmet from "helmet";
import { env } from "../config/env.js";
import { forbidden } from "../utils/errors.js";
import { requireAdmin, requireAuth } from "./auth.js";

const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function allowedOrigins() {
    const raw = env.CORS_ORIGIN;
    if (Array.isArray(raw)) return raw;
    if (typeof raw === "string") {
        return raw
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean);
    }
    return [];
}

export function buildHelmetMiddleware() {
    return helmet({
        contentSecurityPolicy: {
            useDefaults: false,
            directives: {
                defaultSrc: ["'none'"],
                frameAncestors: ["'none'"],
                baseUri: ["'none'"],
                formAction: ["'none'"],
            },
        },
        crossOriginResourcePolicy: { policy: "cross-origin" },
        referrerPolicy: { policy: "no-referrer" },
        hsts: env.NODE_ENV === "production" ? { maxAge: 31_536_000, includeSubDomains: true } : false,
    });
}

export function extraSecurityHeaders(req, res, next) {
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
    next();
}

// Guards cookie-authenticated endpoints (/auth/refresh, /auth/logout) against cross-site CSRF.
export function requireTrustedCookieOrigin(req, _res, next) {
    const origin = req.get("origin");
    const allowlist = allowedOrigins();

    if (origin) {
        if (!allowlist.includes(origin)) {
            return next(forbidden("Untrusted request origin"));
        }
        return next();
    }

    const fetchSite = req.get("sec-fetch-site");
    if (fetchSite === "cross-site") {
        return next(forbidden("Cross-site cookie request rejected"));
    }

    return next();
}

// Rejects prototype-pollution keys and HTTP parameter pollution arrays on scalar query params.
export function sanitizeQueryParams(req, _res, next) {
    const query = req.query;
    if (query && typeof query === "object") {
        for (const [key, value] of Object.entries(query)) {
            if (UNSAFE_KEYS.has(key) || Array.isArray(value)) {
                return next(forbidden("Malformed query parameter"));
            }
        }
    }
    return next();
}

export function createRequestTimeout(timeoutMs = env.REQUEST_TIMEOUT_MS ?? 15_000) {
    return function requestTimeout(req, res, next) {
        const timer = setTimeout(() => {
            if (!res.headersSent) {
                res.status(503).json({
                    error: {
                        code: "REQUEST_TIMEOUT",
                        message: "The request took too long to process",
                    },
                });
            }
        }, timeoutMs);
        timer.unref();

        res.on("finish", () => clearTimeout(timer));
        res.on("close", () => clearTimeout(timer));
        next();
    };
}

export function extractClientContext(req) {
    return {
        requestId: typeof req.id === "string" ? req.id : null,
        ipAddress: req.ip || null,
        userAgent: typeof req.get("user-agent") === "string" ? req.get("user-agent").slice(0, 255) : null,
    };
}

function bearerMatchesSecret(authHeader, secret) {
    if (typeof authHeader !== "string" || typeof secret !== "string") return false;
    const match = /^Bearer (\S+)$/i.exec(authHeader);
    if (!match) return false;
    const provided = Buffer.from(match[1], "utf8");
    const expected = Buffer.from(secret, "utf8");
    return provided.length === expected.length && timingSafeEqual(provided, expected);
}

export async function requireMetricsAuth(req, res, next) {
    if (env.METRICS_TOKEN) {
        if (bearerMatchesSecret(req.get("authorization"), env.METRICS_TOKEN)) {
            return next();
        }
        return next(forbidden("Invalid metrics token"));
    }

    return requireAuth(req, res, (authErr) => {
        if (authErr) return next(authErr);
        return requireAdmin(req, res, next);
    });
}
