import { sendCacheableJson } from "../middleware/httpCache.js";
import * as leaderboardService from "../services/leaderboard.service.js";

export async function list(req, res) {
    const users = await leaderboardService.listLeaderboard();
    sendCacheableJson(req, res, users, { maxAgeSeconds: 15, staleWhileRevalidateSeconds: 30, isPublic: true });
}
