import rateLimit from "express-rate-limit";
import { AppError } from "../utils/errors.js";

// Rate limiting (BACKEND_ARCHITECTURE.md section 6, NFR-B04).
//   general: 100 requests / 15 minutes / IP, applied to every route.
//   auth:      5 requests / 15 minutes / IP, applied to /api/auth/login and /api/auth/signup.
// The auth limiter is ONE instance shared by login and signup, so the two routes draw from a single
// per-IP budget of 5. Counters are in-memory per process; a multi-instance deployment would need a shared
// store (the docs do not call for one yet).

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

function buildLimiter({ windowMs, limit }) {
    return rateLimit({
        windowMs,
        limit,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        // Route the rejection through the central error handler so it uses the standard JSON error shape.
        handler: (req, res, next) => next(new AppError(429, "RATE_LIMITED", "Too many requests, please try again later")),
    });
}

export function createGeneralLimiter({ windowMs = FIFTEEN_MINUTES_MS, limit = 100 } = {}) {
    return buildLimiter({ windowMs, limit });
}

export function createAuthLimiter({ windowMs = FIFTEEN_MINUTES_MS, limit = 5 } = {}) {
    return buildLimiter({ windowMs, limit });
}
