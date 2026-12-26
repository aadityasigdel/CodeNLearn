import { env } from "../config/env.js";
import { parseDurationMs } from "./duration.js";

export const REFRESH_COOKIE_NAME = "refresh_token";

// Scoped to the auth routes so the browser never attaches the refresh token to other API calls.
const REFRESH_COOKIE_PATH = "/api/auth";

function baseOptions() {
    const sameSite = env.COOKIE_SAME_SITE ?? "strict";
    return {
        httpOnly: true,
        // `SameSite=None` always requires `Secure`; production enforces `Secure` over HTTPS.
        secure: env.NODE_ENV === "production" || sameSite === "none",
        sameSite,
        path: REFRESH_COOKIE_PATH,
        ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
    };
}

export function setRefreshCookie(res, token) {
    res.cookie(REFRESH_COOKIE_NAME, token, { ...baseOptions(), maxAge: parseDurationMs(env.REFRESH_TOKEN_TTL) });
}

export function clearRefreshCookie(res) {
    res.clearCookie(REFRESH_COOKIE_NAME, baseOptions());
}
