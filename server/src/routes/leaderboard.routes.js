import { Router } from "express";
import * as leaderboardController from "../controllers/leaderboard.controller.js";

export function createLeaderboardRouter() {
    const router = Router();
    router.get("/", leaderboardController.list);
    return router;
}
