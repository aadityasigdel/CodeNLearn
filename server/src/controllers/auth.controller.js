import { extractClientContext } from "../middleware/security.js";
import * as authService from "../services/auth.service.js";
import { clearRefreshCookie, REFRESH_COOKIE_NAME, setRefreshCookie } from "../utils/cookies.js";
import { AppError, unauthenticated } from "../utils/errors.js";
import { serializeUser } from "../utils/serializers.js";

// Thin HTTP layer: read the request, call the service, shape the response.
// The access token travels in the response body (held in memory by the SPA); the refresh token
// only ever travels in the httpOnly cookie and is never placed in a response body.

function accessTokenBody({ accessToken, expiresIn }) {
    return { access_token: accessToken, token_type: "Bearer", expires_in: expiresIn };
}

// FR-033
export async function signup(req, res) {
    const user = await authService.signup(req.body, extractClientContext(req));
    res.status(201).json({ user: serializeUser(user) });
}

// FR-034
export async function login(req, res) {
    const result = await authService.login(req.body, extractClientContext(req));
    setRefreshCookie(res, result.refreshToken);
    res.json({ ...accessTokenBody(result), user: serializeUser(result.user) });
}

// FR-035
export async function refresh(req, res) {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!token) throw unauthenticated("Refresh token missing");

    try {
        const result = await authService.refresh(token, extractClientContext(req));
        setRefreshCookie(res, result.refreshToken);
        res.json(accessTokenBody(result));
    } catch (error) {
        // A rejected token is useless; tell the browser to stop sending it. Server faults (5xx) leave the
        // cookie alone so a transient outage does not sign the user out.
        if (error instanceof AppError && error.status === 401) clearRefreshCookie(res);
        throw error;
    }
}

// FR-036
export async function logout(req, res) {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!token) throw unauthenticated("Refresh token missing");

    try {
        await authService.logout(token, extractClientContext(req));
    } finally {
        clearRefreshCookie(res);
    }
    res.status(204).end();
}

export async function forgotPassword(req, res) {
    const result = await authService.requestPasswordReset(req.body, extractClientContext(req));
    res.json({
        message: "If an account exists for that email, a password reset link has been issued.",
        ...(result.devResetToken ? { dev_reset_token: result.devResetToken } : {}),
    });
}

export async function resetPassword(req, res) {
    await authService.resetPassword(req.body, extractClientContext(req));
    clearRefreshCookie(res);
    res.json({ message: "Password updated. Sign in with your new password." });
}
