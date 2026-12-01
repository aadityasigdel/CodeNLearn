/**
 * Centralized API environment boundary for Code N Learn.
 * Standalone local-first mode is active whenever VITE_API_URL is unset or blank.
 */

export function getApiBaseUrl() {
    const raw = import.meta.env?.VITE_API_URL;
    if (typeof raw !== "string") return "";
    return raw.trim().replace(/\/+$/, "");
}

export function isBackendConfigured() {
    return getApiBaseUrl().length > 0;
}

export function buildApiUrl(path) {
    const base = getApiBaseUrl();
    if (!base) return "";
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    return `${base}${normalizedPath}`;
}
