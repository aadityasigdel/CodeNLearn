/**
 * Centralized API environment boundary for Code N Learn.
 * Supports build-time VITE_API_URL as well as optional runtime connection via localStorage.
 */

const RUNTIME_API_KEY = "cnl:v1:apiBaseUrl";
const listeners = new Set();

export function normalizeApiBaseUrl(raw) {
    if (typeof raw !== "string") return "";
    const trimmed = raw.trim().replace(/\/+$/, "");
    if (!trimmed) return "";
    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
        const normalizedPath = parsed.pathname.replace(/\/+$/, "");
        return `${parsed.origin}${normalizedPath}`;
    } catch {
        return "";
    }
}

export function getRuntimeApiUrl() {
    try {
        const stored = globalThis.localStorage?.getItem(RUNTIME_API_KEY);
        return normalizeApiBaseUrl(stored || "");
    } catch {
        return "";
    }
}

export function getEnvApiUrl() {
    const raw = import.meta.env?.VITE_API_URL;
    if (typeof raw !== "string") return "";
    return raw.trim().replace(/\/+$/, "");
}

export function getApiBaseUrl() {
    return getRuntimeApiUrl() || getEnvApiUrl();
}

export function isBackendConfigured() {
    return getApiBaseUrl().length > 0;
}

export function isRuntimeApiOverride() {
    return getRuntimeApiUrl().length > 0;
}

export function buildApiUrl(path) {
    const base = getApiBaseUrl();
    if (!base) return "";
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    return `${base}${normalizedPath}`;
}

function notifyListeners() {
    const current = getApiBaseUrl();
    for (const listener of listeners) {
        try {
            listener(current);
        } catch {
            // Keep other listeners running.
        }
    }
}

export function subscribeBackendConfig(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function setRuntimeApiUrl(rawUrl) {
    const normalized = normalizeApiBaseUrl(rawUrl);
    if (!normalized) {
        throw new Error("Enter a valid http:// or https:// backend URL (for example http://localhost:4000).");
    }
    try {
        globalThis.localStorage?.setItem(RUNTIME_API_KEY, normalized);
    } catch {
        throw new Error("Unable to save backend URL to browser storage.");
    }
    notifyListeners();
    return normalized;
}

export function clearRuntimeApiUrl() {
    try {
        globalThis.localStorage?.removeItem(RUNTIME_API_KEY);
    } catch {
        // Ignore storage restrictions.
    }
    notifyListeners();
}

export async function probeBackendHealth(rawUrl) {
    const normalized = normalizeApiBaseUrl(rawUrl);
    if (!normalized) {
        throw new Error("Enter a valid http:// or https:// URL before testing.");
    }

    let healthRes;
    try {
        healthRes = await fetch(`${normalized}/health`, {
            method: "GET",
            headers: { Accept: "application/json" },
        });
    } catch {
        const originHint = globalThis.location?.origin ? ` and allows ${globalThis.location.origin} in CORS_ORIGIN` : "";
        throw new Error(
            `Could not reach ${normalized}. Ensure the Phase 7 backend server is running at that URL${originHint}.`,
        );
    }
    if (!healthRes.ok) {
        throw new Error(`Health check failed with HTTP ${healthRes.status}.`);
    }

    let ready = false;
    let cacheMode = "unknown";
    let dbLatencyMs = null;
    try {
        const readyRes = await fetch(`${normalized}/ready`, {
            method: "GET",
            headers: { Accept: "application/json" },
        });
        ready = readyRes.ok;
        cacheMode = readyRes.headers.get("x-cache-mode") || "unknown";
        dbLatencyMs = readyRes.headers.get("x-db-latency-ms");
    } catch {
        ready = false;
    }

    return {
        url: normalized,
        healthy: true,
        ready,
        cacheMode,
        dbLatencyMs,
    };
}
