import { Router } from "express";
import * as controller from "../controllers/execution.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { executionJobBody, executionJobIdParams } from "../schemas/execution.schemas.js";
export function createExecutionRouter() { const router = Router(); router.use(requireAuth); router.get("/", controller.list); router.post("/", validate({ body: executionJobBody }), controller.create); router.get("/:id", validate({ params: executionJobIdParams }), controller.get); return router; }
