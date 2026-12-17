import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../services/apiConfig", () => ({
    buildApiUrl: (path) => `https://api.example.test${path}`,
    isBackendConfigured: () => true,
}));

import { apiRequest, refreshAccessToken, setAccessToken } from "../services/apiClient";

function response(status, data = null) {
    return {
        status,
        ok: status >= 200 && status < 300,
        text: async () => (data === null ? "" : JSON.stringify(data)),
    };
}

describe("apiClient", () => {
    beforeEach(() => {
        setAccessToken(null);
        vi.stubGlobal("fetch", vi.fn());
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("uses the in-memory access token and sends credentialed requests", async () => {
        setAccessToken("short-lived-access-token");
        fetch.mockResolvedValue(response(200, { ok: true }));

        await expect(apiRequest("/api/users/me")).resolves.toEqual({ ok: true });

        const [, options] = fetch.mock.calls[0];
        expect(options.credentials).toBe("include");
        expect(new Headers(options.headers).get("Authorization")).toBe("Bearer short-lived-access-token");
    });

    it("refreshes once after an expired access token and retries the request", async () => {
        fetch
            .mockResolvedValueOnce(response(401, { error: { code: "UNAUTHENTICATED", message: "Expired" } }))
            .mockResolvedValueOnce(response(200, { access_token: "rotated-access-token" }))
            .mockResolvedValueOnce(response(200, { user: { id: "u1" } }));

        await expect(apiRequest("/api/users/me")).resolves.toEqual({ user: { id: "u1" } });

        expect(fetch).toHaveBeenCalledTimes(3);
        expect(fetch.mock.calls[1][0]).toBe("https://api.example.test/api/auth/refresh");
        expect(new Headers(fetch.mock.calls[2][1].headers).get("Authorization")).toBe(
            "Bearer rotated-access-token",
        );
    });

    it("does not attempt refresh for failed authentication requests", async () => {
        fetch.mockResolvedValue(response(401, { error: { code: "UNAUTHENTICATED", message: "Invalid credentials" } }));

        await expect(apiRequest("/api/auth/login", { method: "POST", body: { email: "x", password: "y" } }))
            .rejects.toMatchObject({ status: 401, message: "Invalid credentials" });

        expect(fetch).toHaveBeenCalledTimes(1);
    });

    it("treats a missing refresh cookie as an unauthenticated session", async () => {
        fetch.mockResolvedValue(response(401, { error: { code: "UNAUTHENTICATED", message: "Missing cookie" } }));

        await expect(refreshAccessToken()).resolves.toBeNull();
        expect(fetch).toHaveBeenCalledTimes(1);
    });

    it("surfaces non-JSON server failures instead of returning a success-shaped value", async () => {
        fetch.mockResolvedValue({ ...response(503), statusText: "Unavailable" });

        await expect(apiRequest("/api/users/me")).rejects.toMatchObject({
            status: 503,
            code: "REQUEST_FAILED",
        });
    });
});
