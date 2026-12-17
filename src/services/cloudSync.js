import { ApiError, apiRequest } from "./apiClient";
import { APP_ID, CURRENT_SCHEMA_VERSION } from "./storage";

const SYNC_PREFERENCE_PREFIX = "cnl:v1:cloud-sync:";
const LAST_ACCOUNT_KEY = "cnl:v1:cloud-sync:last-account";
const LAST_LOGOUT_KEY = "cnl:v1:cloud-sync:last-logout";
const MAX_SNAPSHOT_BYTES = 2 * 1024 * 1024;

function preferenceKey(userId) {
    return `${SYNC_PREFERENCE_PREFIX}${userId}`;
}

export function getCloudSyncPreference(userId) {
    const raw = window.localStorage.getItem(preferenceKey(userId));
    if (!raw) return null;

    let preference;
    try {
        preference = JSON.parse(raw);
    } catch {
        throw new Error("Cloud sync settings are unreadable. Disable and re-enable sync to reset them.");
    }

    if (
        !preference ||
        typeof preference !== "object" ||
        preference.version !== 1 ||
        typeof preference.enabled !== "boolean" ||
        (preference.revision !== null && !Number.isInteger(preference.revision)) ||
        (preference.syncedLocalUpdatedAt !== null && typeof preference.syncedLocalUpdatedAt !== "string") ||
        (preference.forcePrompt !== undefined && typeof preference.forcePrompt !== "boolean")
    ) {
        throw new Error("Cloud sync settings are invalid. Disable and re-enable sync to reset them.");
    }
    return preference;
}

export function saveCloudSyncPreference(userId, preference) {
    window.localStorage.setItem(
        preferenceKey(userId),
        JSON.stringify({
            version: 1,
            enabled: preference.enabled,
            revision: preference.revision ?? null,
            syncedLocalUpdatedAt: preference.syncedLocalUpdatedAt ?? null,
            forcePrompt: preference.forcePrompt === true,
        }),
    );
}

export function removeCloudSyncPreference(userId) {
    window.localStorage.removeItem(preferenceKey(userId));
}

export function getLastAuthenticatedAccountId() {
    return window.localStorage.getItem(LAST_ACCOUNT_KEY);
}

export function setLastAuthenticatedAccountId(userId) {
    window.localStorage.setItem(LAST_ACCOUNT_KEY, userId);
}

export function getLastLogoutMarker() {
    const raw = window.localStorage.getItem(LAST_LOGOUT_KEY);
    if (!raw) return null;
    try {
        const marker = JSON.parse(raw);
        if (typeof marker?.userId === "string" && typeof marker?.updatedAt === "string") return marker;
    } catch {
        throw new Error("Cloud sync session metadata is unreadable. Disable and re-enable sync to reset it.");
    }
    throw new Error("Cloud sync session metadata is invalid. Disable and re-enable sync to reset it.");
}

export function setLastLogoutMarker(userId, updatedAt) {
    window.localStorage.setItem(LAST_LOGOUT_KEY, JSON.stringify({ userId, updatedAt }));
}

export function clearLastLogoutMarker(userId) {
    const marker = getLastLogoutMarker();
    if (marker?.userId === userId) window.localStorage.removeItem(LAST_LOGOUT_KEY);
}

export async function getCloudSnapshot() {
    try {
        const result = await apiRequest("/api/study-space", { method: "GET" });
        if (
            !result?.snapshot ||
            result.snapshot.schema_version !== CURRENT_SCHEMA_VERSION ||
            !Number.isInteger(result.snapshot.revision) ||
            !result.snapshot.data
        ) {
            throw new ApiError("The server returned an invalid cloud snapshot.", {
                code: "INVALID_RESPONSE",
            });
        }
        return result.snapshot;
    } catch (error) {
        if (error.status === 404 && error.code === "NOT_FOUND") return null;
        throw error;
    }
}

export async function putCloudSnapshot(data, revision) {
    const body = { schema_version: CURRENT_SCHEMA_VERSION, data };
    const byteLength = new TextEncoder().encode(JSON.stringify(body)).length;
    if (byteLength > MAX_SNAPSHOT_BYTES) {
        throw new ApiError("This Study Space backup exceeds the 2 MiB cloud sync limit.", {
            status: 413,
            code: "PAYLOAD_TOO_LARGE",
        });
    }

    const result = await apiRequest("/api/study-space", {
        method: "PUT",
        headers: revision === null ? { "If-None-Match": "*" } : { "If-Match": `"${revision}"` },
        body,
    });
    if (!result?.snapshot || !Number.isInteger(result.snapshot.revision)) {
        throw new ApiError("The server did not confirm the cloud snapshot revision.", {
            code: "INVALID_RESPONSE",
        });
    }
    return result.snapshot;
}

export async function deleteCloudSnapshot() {
    await apiRequest("/api/study-space", { method: "DELETE" });
}

export function toStudySpaceBackup(snapshot) {
    return {
        app: APP_ID,
        schemaVersion: snapshot.schema_version,
        exportedAt: snapshot.updated_at,
        data: snapshot.data,
    };
}
