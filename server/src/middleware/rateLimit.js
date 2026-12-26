import { createHash } from "node:crypto";
import rateLimit from "express-rate-limit";
import { cache } from "../cache/index.js";
import { AppError } from "../utils/errors.js";

// Distributed-capable rate limiting backed by `cache` (in-memory LRU by default, Redis when REDIS_URL is set).
//   general:        100 requests / 15 minutes / IP
//   auth:             5 requests / 15 minutes / IP (shared by /auth/login and /auth/signup)
//   refresh:         30 requests / 15 minutes / IP (guards /auth/refresh and /auth/logout)
//   loginAccount:    10 failed/attempt checks / 15 minutes / normalized email hash

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

class CacheRateLimitStore {
    constructor(prefix, windowMs) {
        this.prefix = prefix;
        this.windowMs = windowMs;
        this.localKeys = false;
    }

    init(options) {
        this.windowMs = options.windowMs;
    }

    async increment(key) {
        return cache.incrementRateWindow(`${this.prefix}:${key}`, this.windowMs);
    }

    async decrement(key) {
        await cache.decrementRateKey(`${this.prefix}:${key}`);
    }

    async resetKey(key) {
        await cache.resetRateKey(`${this.prefix}:${key}`);
    }
}

function buildLimiter({ prefix, windowMs, limit, keyGenerator, skip }) {
    return rateLimit({
        windowMs,
        limit,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        passOnStoreError: true,
        store: new CacheRateLimitStore(prefix, windowMs),
        ...(keyGenerator ? { keyGenerator } : {}),
        ...(skip ? { skip } : {}),
        // Route rejections through the central error handler to preserve standard JSON error envelopes.
        handler: (_req, _res, next) =>
            next(new AppError(429, "RATE_LIMITED", "Too many requests, please try again later")),
    });
}

export function createGeneralLimiter({ windowMs = FIFTEEN_MINUTES_MS, limit = 100 } = {}) {
    return buildLimiter({ prefix: "general", windowMs, limit });
}

export function createAuthLimiter({ windowMs = FIFTEEN_MINUTES_MS, limit = 5 } = {}) {
    return buildLimiter({ prefix: "auth", windowMs, limit });
}

export function createRefreshLimiter({ windowMs = FIFTEEN_MINUTES_MS, limit = 30 } = {}) {
    return buildLimiter({ prefix: "refresh", windowMs, limit });
}

export function createLoginAccountLimiter({ windowMs = FIFTEEN_MINUTES_MS, limit = 10 } = {}) {
    return buildLimiter({
        prefix: "login-acct",
        windowMs,
        limit,
        skip: (req) => typeof req.body?.email !== "string" || req.body.email.trim().length === 0,
        keyGenerator: (req) => {
            const normalized = req.body.email.trim().toLowerCase();
            return createHash("sha256").update(normalized).digest("hex").slice(0, 32);
        },
    });
}
