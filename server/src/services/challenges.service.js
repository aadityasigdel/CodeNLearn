import { cache } from "../cache/index.js";
import { env } from "../config/env.js";
import { prisma } from "../db/client.js";
import { notFound } from "../utils/errors.js";
import { recordAuditEvent } from "./audit.service.js";
import { invalidateLeaderboardCache } from "./leaderboard.service.js";

async function invalidateChallengesCache() {
    await cache.bumpNamespaceVersion("challenges");
}

export async function listChallenges({ difficulty, page, pageSize } = {}) {
    const version = await cache.getNamespaceVersion("challenges");
    const cacheKey = `challenges:v${version}:${difficulty ?? "all"}:${page ?? "none"}:${pageSize ?? "none"}`;
    const ttlMs = env.CACHE_TTL_MS ?? 30_000;

    return cache.getOrSet(cacheKey, ttlMs, async () => {
        const where = difficulty ? { difficulty } : undefined;
        if (!page && !pageSize) {
            return prisma.challenge.findMany({ where, orderBy: [{ createdAt: "desc" }, { id: "asc" }] });
        }

        const resolvedPage = page ?? 1;
        const resolvedPageSize = pageSize ?? 20;
        const [items, total] = await prisma.$transaction([
            prisma.challenge.findMany({
                where,
                skip: (resolvedPage - 1) * resolvedPageSize,
                take: resolvedPageSize,
                orderBy: [{ createdAt: "desc" }, { id: "asc" }],
            }),
            prisma.challenge.count({ where }),
        ]);
        return {
            items,
            page: resolvedPage,
            pageSize: resolvedPageSize,
            total,
            totalPages: Math.ceil(total / resolvedPageSize),
        };
    });
}

export async function createChallenge(input, createdBy, auditContext = {}) {
    const created = await prisma.challenge.create({ data: { ...input, createdBy } });
    await invalidateChallengesCache();
    await recordAuditEvent({
        eventType: "CHALLENGE_CREATED",
        actorId: createdBy,
        targetType: "challenge",
        targetId: created.id,
        metadata: { difficulty: created.difficulty },
        ...auditContext,
    });
    return created;
}

export async function updateChallenge(id, input, actorId = null, auditContext = {}) {
    const result = await prisma.challenge.updateMany({ where: { id }, data: input });
    if (result.count !== 1) throw notFound("Challenge not found");
    const updated = await prisma.challenge.findUnique({ where: { id } });
    await invalidateChallengesCache();
    await recordAuditEvent({
        eventType: "CHALLENGE_UPDATED",
        actorId,
        targetType: "challenge",
        targetId: id,
        metadata: { difficulty: updated?.difficulty },
        ...auditContext,
    });
    return updated;
}

export async function deleteChallenge(id, actorId = null, auditContext = {}) {
    let hadApproved = false;
    await prisma.$transaction(async (tx) => {
        const challenge = await tx.challenge.findUnique({
            where: { id },
            select: { id: true },
        });
        if (!challenge) throw notFound("Challenge not found");

        const approved = await tx.submission.findMany({
            where: { challengeId: id, status: "approved" },
            select: { userId: true },
        });
        if (approved.length > 0) {
            hadApproved = true;
            await tx.user.updateMany({
                where: { id: { in: approved.map(({ userId }) => userId) } },
                data: { score: { decrement: 1 } },
            });
        }
        await tx.challenge.delete({ where: { id } });
    });

    await invalidateChallengesCache();
    if (hadApproved) await invalidateLeaderboardCache();
    await recordAuditEvent({
        eventType: "CHALLENGE_DELETED",
        actorId,
        targetType: "challenge",
        targetId: id,
        metadata: { hadApproved },
        ...auditContext,
    });
}
