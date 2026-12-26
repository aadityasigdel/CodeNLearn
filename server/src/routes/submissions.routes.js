import { Router } from "express";
import * as submissionsController from "../controllers/submissions.controller.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { reviewBody, reviewParams, submissionsQuery } from "../schemas/submissions.schemas.js";

export function createSubmissionsRouter() {
    const router = Router();

    router.get("/", requireAuth, requireAdmin, validate({ query: submissionsQuery }), submissionsController.listPending);
    router.post(
        "/:id/review",
        requireAuth,
        requireAdmin,
        validate({ params: reviewParams, body: reviewBody }),
        submissionsController.review,
    );
    return router;
}
