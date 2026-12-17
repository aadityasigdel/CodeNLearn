import * as leaderboardService from "../services/leaderboard.service.js";

export async function list(_req, res) {
    const users = await leaderboardService.listLeaderboard();
    res.json(users);
}
