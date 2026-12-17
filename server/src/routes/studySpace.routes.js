import { Router } from "express";
import * as studySpaceController from "../controllers/studySpace.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { studySpaceBody } from "../schemas/studySpace.schemas.js";

export function createStudySpaceRouter() {
    const router = Router();

    router.get("/", requireAuth, studySpaceController.getSnapshot);
    router.put("/", requireAuth, validate({ body: studySpaceBody }), studySpaceController.putSnapshot);
    router.delete("/", requireAuth, studySpaceController.deleteSnapshot);

    return router;
}
