import { Router } from "express";
import * as controller from "../controllers/courses.controller.js";
import { requireInstructor, requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { courseBody, courseIdParams, courseQuery } from "../schemas/courses.schemas.js";

export function createCoursesRouter() {
    const router = Router();
    router.get("/", validate({ query: courseQuery }), controller.list);
    router.get("/mine", requireAuth, controller.mine);
    router.get("/:id", validate({ params: courseIdParams }), controller.get);
    router.post("/:id/enroll", requireAuth, validate({ params: courseIdParams }), controller.enroll);
    router.post("/", requireAuth, requireInstructor, validate({ body: courseBody }), controller.create);
    router.put("/:id", requireAuth, requireInstructor, validate({ params: courseIdParams, body: courseBody }), controller.update);
    return router;
}
