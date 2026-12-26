import { prisma } from "../db/client.js";
import { conflict, notFound } from "../utils/errors.js";
import { recordAuditEvent } from "./audit.service.js";
import { invalidateLeaderboardCache } from "./leaderboard.service.js";

const UNPAGINATED_PENDING_CAP = 200;

async function resetSubmissionForReview(client, id, submittedCode) {
    const updated = await client.submission.updateMany({
        where: { id, status: { in: ["pending", "rejected"] } },
        data: {
            submittedCode,
            status: "pending",
            feedback: null,
            reviewedBy: null,
            reviewedAt: null,
            submittedAt: new Date(),
        },
    });
    if (updated.count !== 1) throw conflict("This challenge has already been approved");
    return client.submission.findUnique({ where: { id } });
}

export async function submitSolution(userId, challengeId, submittedCode) {
    const challenge = await prisma.challenge.findUnique({
        where: { id: challengeId },
        select: { id: true },
    });
    if (!challenge) throw notFound("Challenge not found");

    const existing = await prisma.submission.findUnique({
        where: { challengeId_userId: { challengeId, userId } },
    });
    if (existing) {
        if (existing.status === "approved") throw conflict("This challenge has already been approved");
        return {
            submission: await resetSubmissionForReview(prisma, existing.id, submittedCode),
            created: false,
        };
    }

    try {
        return {
            submission: await prisma.submission.create({ data: { challengeId, userId, submittedCode } }),
            created: true,
        };
    } catch (error) {
        if (error?.code !== "P2002") throw error;

        const concurrent = await prisma.submission.findUnique({
            where: { challengeId_userId: { challengeId, userId } },
        });
        if (!concurrent || concurrent.status === "approved") {
            throw conflict("This challenge has already been approved");
        }
        return {
            submission: await resetSubmissionForReview(prisma, concurrent.id, submittedCode),
            created: false,
        };
    }
}

export async function listCompletedForUser(userId) {
    return prisma.submission.findMany({
        where: { userId, status: "approved" },
        orderBy: [{ submittedAt: "desc" }, { id: "asc" }],
    });
}

export async function listPending({ page, pageSize } = {}) {
    if (!page && !pageSize) {
        return prisma.submission.findMany({
            where: { status: "pending" },
            include: {
                challenge: { select: { title: true } },
                user: { select: { username: true } },
            },
            orderBy: [{ submittedAt: "asc" }, { id: "asc" }],
            take: UNPAGINATED_PENDING_CAP,
        });
    }

    const resolvedPage = page ?? 1;
    const resolvedPageSize = pageSize ?? 20;
    const [items, total] = await prisma.$transaction([
        prisma.submission.findMany({
            where: { status: "pending" },
            include: {
                challenge: { select: { title: true } },
                user: { select: { username: true } },
            },
            orderBy: [{ submittedAt: "asc" }, { id: "asc" }],
            skip: (resolvedPage - 1) * resolvedPageSize,
            take: resolvedPageSize,
        }),
        prisma.submission.count({ where: { status: "pending" } }),
    ]);

    return {
        items,
        page: resolvedPage,
        pageSize: resolvedPageSize,
        total,
        totalPages: Math.ceil(total / resolvedPageSize),
    };
}

export async function reviewSubmission(id, reviewerId, { approved, feedback }, auditContext = {}) {
    const reviewed = await prisma.$transaction(async (tx) => {
        const submission = await tx.submission.findUnique({ where: { id } });
        if (!submission) throw notFound("Submission not found");
        if (submission.status !== "pending") throw conflict("Submission has already been reviewed");

        const status = approved ? "approved" : "rejected";
        const updated = await tx.submission.updateMany({
            where: { id, status: "pending" },
            data: {
                status,
                feedback,
                reviewedBy: reviewerId,
                reviewedAt: new Date(),
            },
        });
        if (updated.count !== 1) throw conflict("Submission has already been reviewed");

        if (approved) {
            await tx.user.update({
                where: { id: submission.userId },
                data: { score: { increment: 1 } },
            });
        }
        return tx.submission.findUnique({ where: { id } });
    });

    if (approved) await invalidateLeaderboardCache();
    await recordAuditEvent({
        eventType: "SUBMISSION_REVIEWED",
        actorId: reviewerId,
        targetType: "submission",
        targetId: id,
        metadata: { approved, authorId: reviewed.userId },
        ...auditContext,
    });

    return reviewed;
}
