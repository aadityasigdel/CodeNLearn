import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { validate } from "../middleware/validate.js";
import { loginBody, signupBody } from "../schemas/auth.schemas.js";

// Responses on these routes carry credentials, so no cache or proxy may store them.
function noStore(req, res, next) {
    res.set("Cache-Control", "no-store");
    next();
}

// The strict auth limiter guards the two credential-guessing surfaces (login, signup) and runs before
// validation so malformed attempts count against the budget too.
export function createAuthRouter({ authLimiter }) {
    const router = Router();
    router.use(noStore);

    router.post("/signup", authLimiter, validate({ body: signupBody }), authController.signup);
    router.post("/login", authLimiter, validate({ body: loginBody }), authController.login);
    router.post("/refresh", authController.refresh);
    router.post("/logout", authController.logout);

    return router;
}
