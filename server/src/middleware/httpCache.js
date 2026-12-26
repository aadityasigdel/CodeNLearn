import { createHash } from "node:crypto";

export function computeWeakEtag(payload) {
    const serialized = typeof payload === "string" ? payload : JSON.stringify(payload);
    const digest = createHash("sha256").update(serialized).digest("hex").slice(0, 24);
    return `W/"${digest}"`;
}

function matchesIfNoneMatch(headerValue, etag) {
    if (typeof headerValue !== "string" || !headerValue.trim()) return false;
    if (headerValue.trim() === "*") return true;
    const normalized = etag.replace(/^W\//, "");
    return headerValue
        .split(",")
        .map((candidate) => candidate.trim())
        .some((candidate) => candidate === etag || candidate.replace(/^W\//, "") === normalized);
}

// Sends JSON with deterministic ETag, Vary, Cache-Control, and 304 Not Modified short-circuiting.
export function sendCacheableJson(
    req,
    res,
    payload,
    { maxAgeSeconds = 15, staleWhileRevalidateSeconds = 30, isPublic = true } = {},
) {
    const etag = computeWeakEtag(payload);
    const visibility = isPublic ? "public" : "private";
    res.setHeader("ETag", etag);
    res.setHeader(
        "Cache-Control",
        `${visibility}, max-age=${maxAgeSeconds}, stale-while-revalidate=${staleWhileRevalidateSeconds}`,
    );
    res.vary("Origin");
    if (!isPublic) res.vary("Authorization");

    if (matchesIfNoneMatch(req.get("if-none-match"), etag)) {
        res.status(304).end();
        return;
    }

    res.json(payload);
}
