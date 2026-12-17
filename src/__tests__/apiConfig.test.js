import { afterEach, describe, expect, it, vi } from "vitest";
import { buildApiUrl, getApiBaseUrl, isBackendConfigured } from "../services/apiConfig";

describe("apiConfig", () => {
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it("defaults to standalone mode when VITE_API_URL is unset or blank", () => {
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
});
