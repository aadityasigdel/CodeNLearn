import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { createLoginAccountLimiter, createRefreshLimiter } from "../middleware/rateLimit.js";
import { requireTrustedCookieOrigin } from "../middleware/security.js";
import { validate } from "../middleware/validate.js";
import { forgotPasswordBody, loginBody, resetPasswordBody, signupBody } from "../schemas/auth.schemas.js";

// Responses on these routes carry credentials, so no cache or proxy may store them.
function noStore(req, res, next) {
    res.set("Cache-Control", "no-store");
    next();
}

export function createAuthRouter({
    authLimiter,
    refreshLimiter = createRefreshLimiter(),
    loginAccountLimiter = createLoginAccountLimiter(),
}) {
    const router = Router();
    router.use(noStore);

    router.post("/signup", authLimiter, validate({ body: signupBody }), authController.signup);
    router.post("/login", authLimiter, validate({ body: loginBody }), loginAccountLimiter, authController.login);
    router.post("/refresh", refreshLimiter, requireTrustedCookieOrigin, authController.refresh);
    router.post("/logout", refreshLimiter, requireTrustedCookieOrigin, authController.logout);
    router.post("/forgot-password", authLimiter, validate({ body: forgotPasswordBody }), authController.forgotPassword);
    router.post("/reset-password", authLimiter, validate({ body: resetPasswordBody }), authController.resetPassword);

    return router;
}
