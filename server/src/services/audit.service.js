import { prisma } from "../db/client.js";
import { logger } from "../utils/logger.js";

const BLOCKED_METADATA_KEYS = new Set([
    "password",
    "passwordHash",
    "password_hash",
    "token",
    "refreshToken",
    "accessToken",
]);

function sanitizeMetadata(metadata) {
    if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) return undefined;
    const clean = {};
    for (const [key, value] of Object.entries(metadata)) {
        if (BLOCKED_METADATA_KEYS.has(key)) continue;
        clean[key] = value;
    }
    return Object.keys(clean).length > 0 ? clean : undefined;
}

export async function recordAuditEvent(
    {
        eventType,
        actorId = null,
        targetType = null,
        targetId = null,
        requestId = null,
        ipAddress = null,
        userAgent = null,
        metadata = null,
        warn = false,
    },
    client = prisma,
) {
    const safeMetadata = sanitizeMetadata(metadata);
    const logPayload = {
        audit: true,
        eventType,
        actorId,
        targetType,
        targetId,
        requestId,
        ...(safeMetadata ? { metadata: safeMetadata } : {}),
    };

    if (warn) logger.warn(logPayload, `Security event: ${eventType}`);
    else logger.info(logPayload, `Audit event: ${eventType}`);

    try {
        await client.auditLog.create({
            data: {
                eventType,
                actorId,
                targetType,
                targetId,
                requestId,
                ipAddress,
                userAgent,
                metadata: safeMetadata ?? undefined,
            },
        });
    } catch (err) {
        // Best-effort audit persistence should never turn a handled auth rejection or domain check into a 500.
        logger.warn({ err: err.message, eventType }, "Failed to persist audit log entry");
    }
}
