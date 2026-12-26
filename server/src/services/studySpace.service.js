import { prisma } from "../db/client.js";
import { AppError, notFound } from "../utils/errors.js";
import { recordAuditEvent } from "./audit.service.js";

function syncConflict() {
    return new AppError(409, "SYNC_CONFLICT", "The cloud snapshot changed. Fetch the latest version and resolve the conflict.");
}

function requiredPrecondition() {
    return new AppError(428, "PRECONDITION_REQUIRED", "Use If-Match to update or If-None-Match: * to create a snapshot.");
}

async function lockActiveUser(tx, userId) {
    const activeUsers = await tx.$queryRaw`
        SELECT "id"
        FROM "users"
        WHERE "id" = ${userId}::uuid AND "deleted_at" IS NULL
        FOR UPDATE
    `;
    if (activeUsers.length !== 1) throw notFound("User not found");
}

export async function getSnapshot(userId) {
    return prisma.$transaction(async (tx) => {
        await lockActiveUser(tx, userId);
        const snapshot = await tx.studySpaceSnapshot.findUnique({ where: { userId } });
        if (!snapshot) throw notFound("Cloud snapshot not found");
        return snapshot;
    });
}

export async function putSnapshot(userId, input, { ifMatch, ifNoneMatch }, auditContext = {}) {
    if (!ifMatch && !ifNoneMatch) throw requiredPrecondition();

    try {
        const saved = await prisma.$transaction(async (tx) => {
            await lockActiveUser(tx, userId);
            const current = await tx.studySpaceSnapshot.findUnique({ where: { userId } });
            if (!current) {
                if (ifMatch || ifNoneMatch !== "*") throw syncConflict();
                return tx.studySpaceSnapshot.create({
                    data: {
                        userId,
                        schemaVersion: input.schema_version,
                        data: input.data,
                        revision: 1,
                    },
                });
            }

            const expectedRevision = Number(ifMatch?.replace(/^"|"$/g, ""));
            if (ifNoneMatch || !Number.isSafeInteger(expectedRevision) || expectedRevision !== current.revision) {
                throw syncConflict();
            }

            const updated = await tx.studySpaceSnapshot.updateMany({
                where: { userId, revision: expectedRevision },
                data: {
                    schemaVersion: input.schema_version,
                    data: input.data,
                    revision: { increment: 1 },
                    updatedAt: new Date(),
                },
            });
            if (updated.count !== 1) throw syncConflict();

            const next = await tx.studySpaceSnapshot.findUnique({ where: { userId } });
            if (!next) throw notFound("Cloud snapshot not found");
            return next;
        });

        await recordAuditEvent({
            eventType: "STUDY_SPACE_UPDATED",
            actorId: userId,
            targetType: "study_space",
            targetId: userId,
            metadata: { revision: saved.revision, schemaVersion: saved.schemaVersion },
            ...auditContext,
        });
        return saved;
    } catch (error) {
        if (error?.code === "P2002") throw syncConflict();
        throw error;
    }
}

export async function deleteSnapshot(userId, auditContext = {}) {
    await prisma.$transaction(async (tx) => {
        await lockActiveUser(tx, userId);
        await tx.studySpaceSnapshot.deleteMany({ where: { userId } });
    });

    await recordAuditEvent({
        eventType: "STUDY_SPACE_DELETED",
        actorId: userId,
        targetType: "study_space",
        targetId: userId,
        ...auditContext,
    });
}
