import { Router } from "express";
import * as usersController from "../controllers/users.controller.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { auditLogsQuery } from "../schemas/users.schemas.js";

export function createAuditLogsRouter() {
    const router = Router();
    router.get("/", requireAuth, requireAdmin, validate({ query: auditLogsQuery }), usersController.listAuditLogs);
    return router;
}
