import { extractClientContext } from "../middleware/security.js";
import * as studySpaceService from "../services/studySpace.service.js";
import { AppError } from "../utils/errors.js";

function snapshotResponse(snapshot) {
    return {
        schema_version: snapshot.schemaVersion,
        revision: snapshot.revision,
        updated_at: snapshot.updatedAt.toISOString(),
        data: snapshot.data,
    };
}

function parseRevision(value) {
    if (typeof value !== "string" || !/^"?[1-9]\d*"?$/.test(value)) {
        throw new AppError(400, "INVALID_PRECONDITION", "If-Match must contain a valid snapshot revision.");
    }
    return value.replace(/^"|"$/g, "");
}

export async function getSnapshot(req, res) {
    const snapshot = await studySpaceService.getSnapshot(req.user.id);
    res.set("Cache-Control", "no-store").json({ snapshot: snapshotResponse(snapshot) });
}

export async function putSnapshot(req, res) {
    const ifMatchHeader = req.get("If-Match");
    const ifNoneMatch = req.get("If-None-Match");
    if (ifMatchHeader) parseRevision(ifMatchHeader);
    if (ifNoneMatch && ifNoneMatch !== "*") {
        throw new AppError(400, "INVALID_PRECONDITION", "If-None-Match must be '*'.");
    }
    const snapshot = await studySpaceService.putSnapshot(
        req.user.id,
        req.body,
        {
            ifMatch: ifMatchHeader ? parseRevision(ifMatchHeader) : null,
            ifNoneMatch,
        },
        extractClientContext(req),
    );
    res.set("Cache-Control", "no-store").json({ snapshot: snapshotResponse(snapshot) });
}

export async function deleteSnapshot(req, res) {
    await studySpaceService.deleteSnapshot(req.user.id, extractClientContext(req));
    res.status(204).end();
}
