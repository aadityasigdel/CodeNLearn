import { prisma } from "../db/client.js";

export function listLeaderboard() {
    return prisma.$queryRaw`
        SELECT leaderboard.id, leaderboard.username, leaderboard.score
        FROM leaderboard
        JOIN users ON users.id = leaderboard.id
        ORDER BY leaderboard.score DESC, users.created_at ASC, leaderboard.id ASC
        LIMIT 100
    `;
}
