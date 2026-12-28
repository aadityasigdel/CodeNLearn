import { Router } from "express";
import * as controller from "../controllers/assessments.controller.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { answersBody, assessmentBody, assessmentIdParams, attemptIdParams } from "../schemas/assessments.schemas.js";
export function createAssessmentsRouter() { const router = Router(); router.get("/", controller.list); router.post("/", requireAuth, requireAdmin, validate({ body: assessmentBody }), controller.create); router.post("/:id/attempts", requireAuth, validate({ params: assessmentIdParams }), controller.start); router.get("/:id/attempts", requireAuth, validate({ params: assessmentIdParams }), controller.history); router.post("/attempts/:attemptId/submit", requireAuth, validate({ params: attemptIdParams, body: answersBody }), controller.submit); return router; }
