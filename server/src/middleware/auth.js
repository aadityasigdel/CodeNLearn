import { prisma } from "../db/client.js";
import { forbidden, unauthenticated } from "../utils/errors.js";
import { verifyAccessToken } from "../utils/tokens.js";

// Server-side authentication and RBAC (SEC-011, FR-037). Nothing here trusts the client:
//  - The access token's signature, algorithm and expiry are verified.
//  - The user is then looked up in the database on every request, and the ROLE USED FOR AUTHORIZATION COMES
//    FROM THAT ROW, not from the token. So a soft-deleted account loses access immediately instead of when
//    its token expires, and a role change takes effect at once.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function requireAuth(req, res, next) {
    const match = /^Bearer (\S+)$/i.exec(req.get("authorization") ?? "");
    if (!match) throw unauthenticated();

    let claims;
    try {
        claims = verifyAccessToken(match[1]);
    } catch {
        throw unauthenticated("Invalid or expired access token");
    }
    if (typeof claims.sub !== "string" || !UUID.test(claims.sub)) throw unauthenticated();

    const user = await prisma.user.findFirst({
        where: { id: claims.sub, deletedAt: null },
        select: { id: true, role: true },
    });
    if (!user) throw unauthenticated();

    req.user = user;
    next();
}

// Must run after requireAuth. 401 means "who are you?", 403 means "you may not".
export function requireRole(...roles) {
    return function checkRole(req, res, next) {
        if (!req.user) throw unauthenticated();
        if (!roles.includes(req.user.role)) throw forbidden();
        next();
    };
}

export const requireAdmin = requireRole("admin");
