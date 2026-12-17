import { prisma } from "../db/client.js";
import { notFound } from "../utils/errors.js";

export async function listChallenges(difficulty) {
    const challenges = await prisma.challenge.findMany({
        where: difficulty ? { difficulty } : undefined,
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    });
    return challenges;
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
        for (const submission of approved) {
            await tx.user.update({
                where: { id: submission.userId },
                data: { score: { decrement: 1 } },
            });
        }
        await tx.challenge.delete({ where: { id } });
    });
}
