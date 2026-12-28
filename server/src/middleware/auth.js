import { cache } from "../cache/index.js";
import { prisma } from "../db/client.js";
import { forbidden, unauthenticated } from "../utils/errors.js";
import { verifyAccessToken } from "../utils/tokens.js";

// Server-side authentication and RBAC (SEC-011, FR-037). Nothing here trusts the client:
//  - The access token's signature, algorithm, issuer, audience and expiry are verified.
//  - Active user status and role are resolved from PostgreSQL (with a short 5s cache invalidated
//    immediately on soft-delete so deleted accounts lose access at once).

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const AUTH_CACHE_TTL_MS = 5_000;

export async function invalidateUserAuthCache(userId) {
    if (userId) await cache.del(`auth-user:${userId}`);
}

export async function requireAuth(req, _res, next) {
    const match = /^Bearer (\S+)$/i.exec(req.get("authorization") ?? "");
    if (!match) throw unauthenticated();

    let claims;
    try {
        claims = verifyAccessToken(match[1]);
    } catch {
        throw unauthenticated("Invalid or expired access token");
    }
    if (typeof claims.sub !== "string" || !UUID.test(claims.sub)) throw unauthenticated();

    const user = await cache.getOrSet(`auth-user:${claims.sub}`, AUTH_CACHE_TTL_MS, () =>
        prisma.user.findFirst({
            where: { id: claims.sub, deletedAt: null },
            select: { id: true, role: true },
        }),
    );
    if (!user) {
        await invalidateUserAuthCache(claims.sub);
        throw unauthenticated();
    }

    req.user = user;
    next();
}

// Must run after requireAuth. 401 means "who are you?", 403 means "you may not".
export function requireRole(...roles) {
    return function checkRole(req, _res, next) {
        if (!req.user) throw unauthenticated();
        if (!roles.includes(req.user.role)) throw forbidden();
        next();
    };
}

export const requireAdmin = requireRole("admin");
export const requireInstructor = requireRole("instructor", "admin");
