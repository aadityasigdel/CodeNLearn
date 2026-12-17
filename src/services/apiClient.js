import { buildApiUrl, isBackendConfigured } from "./apiConfig";

const AUTH_PATHS = new Set([
    "/api/auth/login",
    "/api/auth/signup",
    "/api/auth/refresh",
    "/api/auth/logout",
]);

let accessToken = null;
let refreshRequest = null;

export class ApiError extends Error {
    constructor(message, { status = 0, code = "NETWORK_ERROR", details } = {}) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
        this.details = details;
    }
}

export function setAccessToken(token) {
    accessToken = typeof token === "string" && token.length > 0 ? token : null;
}

function parseResponse(response, text) {
    if (response.status === 204) return null;

    let data = null;
    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            if (response.ok) {
                throw new ApiError("The server returned an invalid response.", {
                    status: response.status,
                    code: "INVALID_RESPONSE",
                });
            }
        }
    }

    if (!response.ok) {
        throw new ApiError(data?.error?.message || `Request failed (${response.status}).`, {
            status: response.status,
            code: data?.error?.code || "REQUEST_FAILED",
            details: data?.error?.details,
        });
    }
    return data;
}

async function send(path, options, { includeAuthorization = true } = {}) {
    const url = buildApiUrl(path);
    if (!url || !isBackendConfigured()) {
        throw new ApiError("The backend is not configured.", { code: "BACKEND_UNAVAILABLE" });
    }

    const { skipRefresh, ...requestOptions } = options;
    const headers = new Headers(requestOptions.headers || {});
    headers.set("Accept", "application/json");

    let body = requestOptions.body;
    if (body && typeof body === "object" && !(body instanceof FormData)) {
        headers.set("Content-Type", "application/json");
        body = JSON.stringify(body);
    }
    if (includeAuthorization && accessToken) {
        headers.set("Authorization", `Bearer ${accessToken}`);
    }

    const response = await fetch(url, {
        ...requestOptions,
        body,
        headers,
        credentials: "include",
    });
    const text = await response.text();
    return { response, text, skipRefresh };
}

export async function refreshAccessToken() {
    if (refreshRequest) return refreshRequest;

    refreshRequest = (async () => {
        const { response, text } = await send(
            "/api/auth/refresh",
            { method: "POST", skipRefresh: true },
            { includeAuthorization: false },
        );
        if (response.status === 401) {
            setAccessToken(null);
            return null;
        }

        const data = parseResponse(response, text);
        if (typeof data?.access_token !== "string" || data.access_token.length === 0) {
            throw new ApiError("The server did not issue an access token.", {
                status: response.status,
                code: "INVALID_RESPONSE",
            });
        }
        setAccessToken(data.access_token);
        return data.access_token;
    })().finally(() => {
        refreshRequest = null;
    });

    return refreshRequest;
}

export async function apiRequest(path, options = {}) {
    let result = await send(path, options);
    const shouldRefresh =
        result.response.status === 401 &&
        !options.skipRefresh &&
        !AUTH_PATHS.has(path);

    if (shouldRefresh && (await refreshAccessToken())) {
        result = await send(path, options);
    }
    return parseResponse(result.response, result.text);
}
