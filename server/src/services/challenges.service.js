import { prisma } from "../db/client.js";
import { notFound } from "../utils/errors.js";

export async function listChallenges({ difficulty, page, pageSize } = {}) {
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
}

export async function createChallenge(input, createdBy) {
    return prisma.challenge.create({ data: { ...input, createdBy } });
}

export async function updateChallenge(id, input) {
    const result = await prisma.challenge.updateMany({ where: { id }, data: input });
    if (result.count !== 1) throw notFound("Challenge not found");
    return prisma.challenge.findUnique({ where: { id } });
}

export async function deleteChallenge(id) {
    return prisma.$transaction(async (tx) => {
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
            await tx.user.updateMany({
                where: { id: { in: approved.map(({ userId }) => userId) } },
                data: { score: { decrement: 1 } },
            });
        }
        await tx.challenge.delete({ where: { id } });
    });
}
