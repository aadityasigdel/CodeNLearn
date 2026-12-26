import { cache } from "../cache/index.js";
import { env } from "../config/env.js";
import { prisma } from "../db/client.js";

const LEADERBOARD_KEY = "leaderboard:top100";

export async function invalidateLeaderboardCache() {
    await cache.del(LEADERBOARD_KEY);
}

export function listLeaderboard() {
    const ttlMs = env.CACHE_TTL_MS ?? 30_000;
    return cache.getOrSet(LEADERBOARD_KEY, ttlMs, () =>
        prisma.$queryRaw`
            SELECT leaderboard.id, leaderboard.username, leaderboard.score
            FROM leaderboard
            JOIN users ON users.id = leaderboard.id
            ORDER BY leaderboard.score DESC, users.created_at ASC, leaderboard.id ASC
            LIMIT 100
        `,
    );
}
