import { randomUUID } from "node:crypto";
import { env } from "../config/env.js";
import { prisma } from "../db/client.js";
import { conflict, unauthenticated } from "../utils/errors.js";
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

// Business logic for FR-033 to FR-036. Controllers stay thin; everything that touches the database
// or a token lives here.

// One generic message for every login failure (wrong password, unknown email, deleted account),
// so the response never reveals which emails are registered (FR-034).
const invalidCredentials = () => unauthenticated("Invalid email or password");

export function accessTokenLifetimeSeconds() {
    return Math.floor(parseDurationMs(env.ACCESS_TOKEN_TTL) / 1000);
}

// FR-033. Never issues a session: the caller must log in separately.
export async function signup({ username, email, password }) {
    // Usernames are case-sensitive in the database (unique index on the raw text), which would let
    // "Alice" impersonate "alice". Until a case-insensitive unique index is added by a migration,
    // this check closes the gap at the application layer. Soft-deleted rows are included on purpose:
    // their unique values stay reserved.
    const existing = await prisma.user.findFirst({
        where: { OR: [{ email }, { username: { equals: username, mode: "insensitive" } }] },
        select: { id: true },
    });
    if (existing) throw conflict("Username or email is already in use");

    const passwordHash = await hashPassword(password);
    try {
        return await prisma.user.create({ data: { username, email, passwordHash } });
    } catch (error) {
        // A concurrent signup can win the race between the check above and this insert.
        if (error?.code === "P2002") throw conflict("Username or email is already in use");
        throw error;
    }
}

// Creates a refresh_tokens row and the signed token whose `jti` is that row's id.
// Only the SHA-256 of the token is stored (DATABASE_SCHEMA.md section 2).
async function createRefreshToken(client, userId) {
    const id = randomUUID();
    const token = signRefreshToken({ userId, tokenId: id });
    await client.refreshToken.create({
        data: { id, userId, tokenHash: hashToken(token), expiresAt: getExpiryDate(token) },
    });
    return { id, token };
}

// Revokes a token and every token rotated from it. Walking forward along replaced_by_id covers the
// whole live part of the chain, because everything before the presented token is already revoked.
// UNION (not UNION ALL) keeps the recursion from looping on a malformed chain.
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

// Verifies the signature, expiry and claim shape. Every failure is the same generic 401.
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

// A valid signature is not enough: the token must also match its stored row (hash and owner).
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
export async function login({ email, password }) {
    const user = await prisma.user.findFirst({ where: { email, deletedAt: null } });
    if (!user) {
        await verifyAgainstDummyHash(password);
        throw invalidCredentials();
    }
    if (!(await verifyPassword(user.passwordHash, password))) throw invalidCredentials();

    const refresh = await createRefreshToken(prisma, user.id);
    return {
        user,
        accessToken: signAccessToken(user),
        expiresIn: accessTokenLifetimeSeconds(),
        refreshToken: refresh.token,
    };
}

// FR-035: rotation with reuse detection.
export async function refresh(rawToken) {
    const stored = await loadStoredToken(rawToken);

    // A revoked token being presented again means it was stolen or replayed: kill its whole family.
    if (stored.revokedAt) {
        await revokeTokenFamily(stored.id);
        throw unauthenticated();
    }
    if (stored.expiresAt <= new Date() || stored.user.deletedAt) throw unauthenticated();

    // The conditional update is the atomic claim: of two concurrent requests presenting the same token,
    // exactly one sees count === 1 and rotates; the other is treated as reuse.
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
        throw unauthenticated();
    }

    return {
        accessToken: signAccessToken(stored.user),
        expiresIn: accessTokenLifetimeSeconds(),
        refreshToken: next.token,
    };
}

// FR-036: revokes the presented token and anything rotated from it. Safe to call twice.
export async function logout(rawToken) {
    const stored = await loadStoredToken(rawToken);
    await revokeTokenFamily(stored.id);
}
