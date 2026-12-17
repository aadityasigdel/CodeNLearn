import { Router } from "express";
import * as challengesController from "../controllers/challenges.controller.js";
import * as submissionsController from "../controllers/submissions.controller.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { challengeBody, challengeIdParams, challengeQuery } from "../schemas/challenges.schemas.js";
import { challengeSubmissionParams, submitBody } from "../schemas/submissions.schemas.js";

export function createChallengesRouter() {
    const router = Router();

    router.get("/", validate({ query: challengeQuery }), challengesController.list);
    router.get("/me/completed", requireAuth, submissionsController.listCompletedForUser);
    router.post(
        "/:id/submissions",
        requireAuth,
        validate({ params: challengeSubmissionParams, body: submitBody }),
        submissionsController.submit,
    );
    router.post("/", requireAuth, requireAdmin, validate({ body: challengeBody }), challengesController.create);
    router.put(
        "/:id",
        requireAuth,
        requireAdmin,
        validate({ params: challengeIdParams, body: challengeBody }),
        challengesController.update,
    );
    router.delete("/:id", requireAuth, requireAdmin, validate({ params: challengeIdParams }), challengesController.remove);

    return router;
}
