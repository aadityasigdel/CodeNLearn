import { prisma } from "../db/client.js";
import { AppError, notFound } from "../utils/errors.js";

export const MAX_HINT_TOKENS = 3;

function todayKey(now = new Date()) {
    return now.toISOString().slice(0, 10);
}

async function ensureTodayQuota(tx, userId, today) {
    const user = await tx.user.findFirst({
        where: { id: userId, deletedAt: null },
        select: { id: true, hintTokensRemaining: true, hintTokensResetDate: true },
    });
    if (!user) throw notFound("User not found");

    if (user.hintTokensResetDate !== today) {
        await tx.user.updateMany({
            where: { id: userId, deletedAt: null },
            data: { hintTokensRemaining: MAX_HINT_TOKENS, hintTokensResetDate: today },
        });
        return { remaining: MAX_HINT_TOKENS, max: MAX_HINT_TOKENS, lastRefreshedDate: today };
    }

    return {
        remaining: Math.max(0, Math.min(MAX_HINT_TOKENS, user.hintTokensRemaining)),
        max: MAX_HINT_TOKENS,
        lastRefreshedDate: today,
    };
}

export async function getHintTokens(userId, now = new Date()) {
    const today = todayKey(now);
    return prisma.$transaction((tx) => ensureTodayQuota(tx, userId, today));
}

export async function consumeHintToken(userId, now = new Date()) {
    const today = todayKey(now);
    return prisma.$transaction(async (tx) => {
        await ensureTodayQuota(tx, userId, today);

        const claimed = await tx.user.updateMany({
            where: {
                id: userId,
                deletedAt: null,
                hintTokensRemaining: { gt: 0 },
            },
            data: {
                hintTokensRemaining: { decrement: 1 },
            },
        });

        if (claimed.count !== 1) {
            throw new AppError(
                429,
                "HINT_TOKENS_EXHAUSTED",
                "No hint tokens left today (0/3). Tokens refresh daily.",
            );
        }

        const updated = await tx.user.findFirst({
            where: { id: userId, deletedAt: null },
            select: { hintTokensRemaining: true },
        });

        return {
            remaining: Math.max(0, updated?.hintTokensRemaining ?? 0),
            max: MAX_HINT_TOKENS,
            lastRefreshedDate: today,
        };
    });
}
