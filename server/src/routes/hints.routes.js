import { Router } from "express";
import * as hintsController from "../controllers/hints.controller.js";
import { requireAuth } from "../middleware/auth.js";

export function createHintsRouter() {
    const router = Router();
    router.get("/", requireAuth, hintsController.getTokens);
    router.post("/consume", requireAuth, hintsController.consumeToken);
    return router;
}
