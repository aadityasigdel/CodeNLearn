import { randomBytes, randomUUID } from "node:crypto";
import { env } from "../config/env.js";
import { prisma } from "../db/client.js";
import { invalidateUserAuthCache } from "../middleware/auth.js";
import { AppError, conflict, unauthenticated } from "../utils/errors.js";
import { parseDurationMs } from "../utils/duration.js";
import { hashPassword, verifyAgainstDummyHash, verifyPassword } from "../utils/password.js";
import {
    getExpiryDate,
    hashesMatch,
    hashToken,
    signAccessToken,
    signRefreshToken,
    verifyRefreshToken,
} from "../utils/tokens.js";
import { recordAuditEvent } from "./audit.service.js";

// Business logic for FR-033 to FR-036. Controllers stay thin; everything that touches the database
// or a token lives here.

const invalidCredentials = () => unauthenticated("Invalid email or password");

export function accessTokenLifetimeSeconds() {
    return Math.floor(parseDurationMs(env.ACCESS_TOKEN_TTL) / 1000);
}

// FR-033. Never issues a session: the caller must log in separately.
export async function signup({ username, email, password }, auditContext = {}) {
    const existing = await prisma.user.findFirst({
        where: { OR: [{ email }, { username: { equals: username, mode: "insensitive" } }] },
        select: { id: true },
    });
    if (existing) throw conflict("Username or email is already in use");

    const passwordHash = await hashPassword(password);
    try {
        const user = await prisma.user.create({ data: { username, email, passwordHash } });
        await recordAuditEvent({
            eventType: "AUTH_SIGNUP",
            actorId: user.id,
            targetType: "user",
            targetId: user.id,
            ...auditContext,
        });
        return user;
    } catch (error) {
        if (error?.code === "P2002") throw conflict("Username or email is already in use");
        throw error;
    }
}

async function createRefreshToken(client, userId) {
    const id = randomUUID();
    const token = signRefreshToken({ userId, tokenId: id });
    await client.refreshToken.create({
        data: { id, userId, tokenHash: hashToken(token), expiresAt: getExpiryDate(token) },
    });
    return { id, token };
}

async function revokeTokenFamily(rootId) {
    await prisma.$executeRaw`
        WITH RECURSIVE family AS (
            SELECT id, replaced_by_id FROM refresh_tokens WHERE id = ${rootId}::uuid
            UNION
            SELECT r.id, r.replaced_by_id FROM refresh_tokens r JOIN family f ON r.id = f.replaced_by_id
        )
        UPDATE refresh_tokens
        SET revoked_at = now()
        WHERE id IN (SELECT id FROM family) AND revoked_at IS NULL`;
}

function verifyRefreshOrThrow(rawToken) {
    if (typeof rawToken !== "string" || rawToken.length === 0 || rawToken.length > 2048) {
        throw unauthenticated();
    }
    try {
        const claims = verifyRefreshToken(rawToken);
        if (typeof claims.jti !== "string" || typeof claims.sub !== "string") throw new Error("malformed claims");
        return claims;
    } catch {
        throw unauthenticated();
    }
}

async function loadStoredToken(rawToken) {
    const claims = verifyRefreshOrThrow(rawToken);
    const stored = await prisma.refreshToken.findUnique({
        where: { id: claims.jti },
        include: { user: { select: { id: true, role: true, deletedAt: true } } },
    });
    if (!stored || stored.userId !== claims.sub || !hashesMatch(stored.tokenHash, hashToken(rawToken))) {
        throw unauthenticated();
    }
    return stored;
}

// FR-034
export async function login({ email, password }, auditContext = {}) {
    const user = await prisma.user.findFirst({ where: { email, deletedAt: null } });
    if (!user) {
        await verifyAgainstDummyHash(password);
        await recordAuditEvent({
            eventType: "AUTH_LOGIN_FAILED",
            warn: true,
            metadata: { reason: "unknown_or_deleted" },
            ...auditContext,
        });
        throw invalidCredentials();
    }
    if (!(await verifyPassword(user.passwordHash, password))) {
        await recordAuditEvent({
            eventType: "AUTH_LOGIN_FAILED",
            actorId: user.id,
            targetType: "user",
            targetId: user.id,
            warn: true,
            metadata: { reason: "invalid_password" },
            ...auditContext,
        });
        throw invalidCredentials();
    }

    const refresh = await createRefreshToken(prisma, user.id);
    await recordAuditEvent({
        eventType: "AUTH_LOGIN_SUCCESS",
        actorId: user.id,
        targetType: "user",
        targetId: user.id,
        ...auditContext,
    });
    return {
        user,
        accessToken: signAccessToken(user),
        expiresIn: accessTokenLifetimeSeconds(),
        refreshToken: refresh.token,
    };
}

// FR-035: rotation with reuse detection.
export async function refresh(rawToken, auditContext = {}) {
    const stored = await loadStoredToken(rawToken);

    if (stored.revokedAt) {
        await revokeTokenFamily(stored.id);
        await recordAuditEvent({
            eventType: "AUTH_TOKEN_REUSE",
            actorId: stored.userId,
            targetType: "refresh_token",
            targetId: stored.id,
            warn: true,
            ...auditContext,
        });
        throw unauthenticated();
    }
    if (stored.expiresAt <= new Date() || stored.user.deletedAt) throw unauthenticated();

    const next = await prisma.$transaction(async (tx) => {
        const claimed = await tx.refreshToken.updateMany({
            where: { id: stored.id, revokedAt: null },
            data: { revokedAt: new Date() },
        });
        if (claimed.count !== 1) return null;

        const created = await createRefreshToken(tx, stored.userId);
        await tx.refreshToken.update({ where: { id: stored.id }, data: { replacedById: created.id } });
        return created;
    });

    if (!next) {
        await revokeTokenFamily(stored.id);
        await recordAuditEvent({
            eventType: "AUTH_TOKEN_REUSE",
            actorId: stored.userId,
            targetType: "refresh_token",
            targetId: stored.id,
            warn: true,
            metadata: { reason: "concurrent_replay" },
            ...auditContext,
        });
        throw unauthenticated();
    }

    return {
        accessToken: signAccessToken(stored.user),
        expiresIn: accessTokenLifetimeSeconds(),
        refreshToken: next.token,
    };
}

// FR-036: revokes the presented token and anything rotated from it. Safe to call twice.
export async function logout(rawToken, auditContext = {}) {
    const stored = await loadStoredToken(rawToken);
    await revokeTokenFamily(stored.id);
    await recordAuditEvent({
        eventType: "AUTH_LOGOUT",
        actorId: stored.userId,
        targetType: "refresh_token",
        targetId: stored.id,
        ...auditContext,
    });
}

// Bounded cleanup of expired refresh tokens to prevent unbounded table growth.
export async function purgeExpiredRefreshTokens({ batchLimit = 1000 } = {}) {
    const now = new Date();
    const revokedBefore = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const stale = await prisma.refreshToken.findMany({
        where: {
            OR: [{ expiresAt: { lt: now } }, { revokedAt: { lt: revokedBefore } }],
        },
        select: { id: true },
        take: batchLimit,
    });
    if (stale.length === 0) return 0;
    const { count } = await prisma.refreshToken.deleteMany({
        where: { id: { in: stale.map((row) => row.id) } },
    });
    return count;
}

const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;

export async function requestPasswordReset({ email }, auditContext = {}) {
    const user = await prisma.user.findFirst({
        where: { email, deletedAt: null },
        select: { id: true },
    });
    if (!user) {
        return { sent: true };
    }

    const rawToken = randomBytes(32).toString("base64url");
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

    await prisma.$transaction(async (tx) => {
        await tx.passwordResetToken.updateMany({
            where: { userId: user.id, usedAt: null },
            data: { usedAt: new Date() },
        });
        await tx.passwordResetToken.create({
            data: { userId: user.id, tokenHash, expiresAt },
        });
    });

    await recordAuditEvent({
        eventType: "AUTH_PASSWORD_RESET_REQUESTED",
        actorId: user.id,
        targetType: "user",
        targetId: user.id,
        ...auditContext,
    });

    return {
        sent: true,
        ...(env.NODE_ENV !== "production" ? { devResetToken: rawToken } : {}),
    };
}

export async function resetPassword({ token, password }, auditContext = {}) {
    const tokenHash = hashToken(token);
    const now = new Date();
    const record = await prisma.passwordResetToken.findUnique({
        where: { tokenHash },
        include: { user: { select: { id: true, deletedAt: true } } },
    });

    if (!record || record.usedAt || record.expiresAt <= now || record.user.deletedAt) {
        throw new AppError(400, "INVALID_RESET_TOKEN", "Reset token is invalid or has expired");
    }

    const passwordHash = await hashPassword(password);
    await prisma.$transaction(async (tx) => {
        const claimed = await tx.passwordResetToken.updateMany({
            where: { id: record.id, usedAt: null },
            data: { usedAt: now },
        });
        if (claimed.count !== 1) {
            throw new AppError(400, "INVALID_RESET_TOKEN", "Reset token is invalid or has expired");
        }

        await tx.user.update({
            where: { id: record.userId },
            data: { passwordHash },
        });
        await tx.refreshToken.updateMany({
            where: { userId: record.userId, revokedAt: null },
            data: { revokedAt: now },
        });
    });

    await invalidateUserAuthCache(record.userId);
    await recordAuditEvent({
        eventType: "AUTH_PASSWORD_RESET_COMPLETED",
        actorId: record.userId,
        targetType: "user",
        targetId: record.userId,
        ...auditContext,
    });
}
