import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
    buildApiUrl,
    clearRuntimeApiUrl,
    getApiBaseUrl,
    isBackendConfigured,
    isRuntimeApiOverride,
    probeBackendHealth,
    setRuntimeApiUrl,
    subscribeBackendConfig,
} from "../services/apiConfig";

describe("apiConfig", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    afterEach(() => {
        localStorage.clear();
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
        vi.unstubAllEnvs();
    });

    it("defaults to local-only mode when VITE_API_URL and runtime override are unset", () => {
        vi.stubEnv("VITE_API_URL", "");
        expect(getApiBaseUrl()).toBe("");
        expect(isBackendConfigured()).toBe(false);
        expect(buildApiUrl("/api/challenges")).toBe("");

        vi.stubEnv("VITE_API_URL", "   ");
        expect(isBackendConfigured()).toBe(false);
    });

    it("normalizes trailing slashes when VITE_API_URL is configured", () => {
        vi.stubEnv("VITE_API_URL", "https://api.example.com///");
        expect(getApiBaseUrl()).toBe("https://api.example.com");
        expect(isBackendConfigured()).toBe(true);
        expect(buildApiUrl("api/challenges")).toBe("https://api.example.com/api/challenges");
        expect(buildApiUrl("/api/login")).toBe("https://api.example.com/api/login");
    });

    it("supports validated runtime API URL overrides and notifies listeners", () => {
        vi.stubEnv("VITE_API_URL", "");
        const listener = vi.fn();
        const unsubscribe = subscribeBackendConfig(listener);

        expect(() => setRuntimeApiUrl("javascript:alert(1)")).toThrow();
        expect(setRuntimeApiUrl("https://api.runtime.test///")).toBe("https://api.runtime.test");
        expect(isRuntimeApiOverride()).toBe(true);
        expect(isBackendConfigured()).toBe(true);
        expect(buildApiUrl("/api/users/me")).toBe("https://api.runtime.test/api/users/me");
        expect(listener).toHaveBeenCalledWith("https://api.runtime.test");

        clearRuntimeApiUrl();
        expect(isRuntimeApiOverride()).toBe(false);
        expect(isBackendConfigured()).toBe(false);
        expect(listener).toHaveBeenLastCalledWith("");
        unsubscribe();
    });

    it("probes /health and /ready before accepting a runtime endpoint", async () => {
        vi.stubGlobal(
            "fetch",
            vi
                .fn()
                .mockResolvedValueOnce({ ok: true, status: 200 })
                .mockResolvedValueOnce({
                    ok: true,
                    status: 200,
                    headers: new Headers({ "x-cache-mode": "redis", "x-db-latency-ms": "1.20" }),
                }),
        );

        const result = await probeBackendHealth("http://localhost:4000/");
        expect(result).toEqual({
            url: "http://localhost:4000",
            healthy: true,
            ready: true,
            cacheMode: "redis",
            dbLatencyMs: "1.20",
        });

        vi.stubGlobal("fetch", vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch")));
        await expect(probeBackendHealth("https://offline.example.test")).rejects.toThrow(/Could not reach/);
    });
});
