import { createHash, timingSafeEqual } from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

// Access tokens and refresh tokens are signed with SEPARATE secrets (env.js enforces they differ)
// AND distinct audiences, so a token of one kind can never validate as the other.
const ALGORITHM = "HS256";
const issuer = () => env.JWT_ISSUER ?? "codenlearn-api";
const accessAudience = () => `${env.JWT_AUDIENCE ?? "codenlearn-client"}:access`;
const refreshAudience = () => `${env.JWT_AUDIENCE ?? "codenlearn-client"}:refresh`;

export function signAccessToken({ id, role }) {
    return jwt.sign({ role }, env.JWT_ACCESS_SECRET, {
        algorithm: ALGORITHM,
        issuer: issuer(),
        audience: accessAudience(),
        subject: id,
        expiresIn: env.ACCESS_TOKEN_TTL,
    });
}

export function verifyAccessToken(token) {
    return jwt.verify(token, env.JWT_ACCESS_SECRET, {
        algorithms: [ALGORITHM],
        issuer: issuer(),
        audience: accessAudience(),
    });
}

// The refresh token is a signed JWT whose `jti` is the primary key of its refresh_tokens row.
export function signRefreshToken({ userId, tokenId }) {
    return jwt.sign({}, env.JWT_REFRESH_SECRET, {
        algorithm: ALGORITHM,
        issuer: issuer(),
        audience: refreshAudience(),
        subject: userId,
        jwtid: tokenId,
        expiresIn: env.REFRESH_TOKEN_TTL,
    });
}

export function verifyRefreshToken(token, options = {}) {
    return jwt.verify(token, env.JWT_REFRESH_SECRET, {
        algorithms: [ALGORITHM],
        issuer: issuer(),
        audience: refreshAudience(),
        ...options,
    });
}

// Only the SHA-256 of a refresh token is ever stored (DATABASE_SCHEMA.md section 2).
export function hashToken(token) {
    return createHash("sha256").update(token).digest("hex");
}

export function hashesMatch(hashA, hashB) {
    const a = Buffer.from(hashA, "hex");
    const b = Buffer.from(hashB, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
}

export function getExpiryDate(token) {
    return new Date(jwt.decode(token).exp * 1000);
}

export function getLifetimeSeconds(token) {
    const { exp, iat } = jwt.decode(token);
    return exp - iat;
}
