import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { MockApiError } = vi.hoisted(() => ({
    MockApiError: class extends Error {
        constructor(message, { status = 0, code = "NETWORK_ERROR" } = {}) {
            super(message);
            this.status = status;
            this.code = code;
        }
    },
}));

vi.mock("../services/apiConfig", () => ({
    getApiBaseUrl: () => "https://api.example.test",
    isBackendConfigured: () => true,
    isRuntimeApiOverride: () => false,
    subscribeBackendConfig: () => () => {},
}));
vi.mock("../services/apiClient", () => ({
    ApiError: MockApiError,
    apiRequest: vi.fn(),
    refreshAccessToken: vi.fn().mockResolvedValue(null),
    setAccessToken: vi.fn(),
}));

import { AuthProvider, useAuth } from "../context/AuthContext";
import { StudySpaceProvider } from "../context/StudySpaceContext";
import StudySpace from "../pages/StudySpace";
import { apiRequest } from "../services/apiClient";
import {
    saveCloudSyncPreference,
    setLastAuthenticatedAccountId,
} from "../services/cloudSync";
import { saveNote } from "../services/storage";

function SignInControl() {
    const { login } = useAuth();
    return (
        <button
            type="button"
            onClick={() => login({ email: "learner@example.test", password: "Password123" })}
        >
            Test sign in
        </button>
    );
}

function renderStudySpace() {
    return render(
        <MemoryRouter>
            <AuthProvider>
                <StudySpaceProvider>
                    <SignInControl />
                    <StudySpace />
                </StudySpaceProvider>
            </AuthProvider>
        </MemoryRouter>,
    );
}

function cloudSnapshot(revision, notes = {}) {
    return {
        schema_version: 2,
        revision,
        updated_at: new Date().toISOString(),
        data: {
            schemaVersion: 2,
            updatedAt: new Date().toISOString(),
            progress: { lessons: {}, quizzes: {}, interview: {} },
            notes,
            bookmarks: [],
            codingAttempts: {},
            reviewSchedule: {},
            mockInterviewHistory: [],
            preferences: { theme: "light", editorFontSize: 14 },
        },
    };
}

describe("optional Study Space cloud sync", () => {
    beforeEach(() => {
        window.localStorage.clear();
        apiRequest.mockReset();
        apiRequest.mockImplementation(async (path, options = {}) => {
            if (path === "/api/auth/login") {
                return {
                    access_token: "in-memory-token",
                    user: { id: "user-1", username: "learner", email: "learner@example.test" },
                };
            }
            if (path === "/api/study-space" && options.method === "GET") {
                throw new MockApiError("Cloud snapshot not found", { status: 404, code: "NOT_FOUND" });
            }
            if (path === "/api/study-space" && options.method === "PUT") {
                return { snapshot: cloudSnapshot(1, options.body.data.notes) };
            }
            if (path === "/api/study-space" && options.method === "DELETE") return null;
            throw new Error(`Unexpected API request: ${path}`);
        });
    });

    it("does not upload local data before opt-in and requires an explicit first upload", async () => {
        const user = userEvent.setup();
        saveNote("py-intro", "Private local note");
        renderStudySpace();

        await user.click(screen.getByRole("button", { name: "Test sign in" }));
        await screen.findByRole("button", { name: "Enable cloud sync" });
        expect(apiRequest.mock.calls.some(([path]) => path === "/api/study-space")).toBe(false);

        await user.click(screen.getByRole("button", { name: "Enable cloud sync" }));
        await screen.findByRole("button", { name: "Use this device" });
        expect(apiRequest.mock.calls.filter(([path]) => path === "/api/study-space")).toHaveLength(1);

        await user.click(screen.getByRole("button", { name: "Use this device" }));
        await screen.findByText(/Cloud sync is on/i);
        const upload = apiRequest.mock.calls.find(([path, options]) => path === "/api/study-space" && options.method === "PUT");
        expect(upload[1].headers).toEqual({ "If-None-Match": "*" });
        expect(upload[1].body.data.notes["py-intro"].content).toBe("Private local note");
    });

    it("prompts before resolving concurrent local and cloud changes", async () => {
        const user = userEvent.setup();
        saveNote("py-intro", "Changed on this device");
        saveCloudSyncPreference("user-1", {
            enabled: true,
            revision: 1,
            syncedLocalUpdatedAt: "2020-01-01T00:00:00.000Z",
        });
        setLastAuthenticatedAccountId("user-1");
        apiRequest.mockImplementation(async (path, options = {}) => {
            if (path === "/api/auth/login") {
                return {
                    access_token: "in-memory-token",
                    user: { id: "user-1", username: "learner", email: "learner@example.test" },
                };
            }
            if (path === "/api/study-space" && options.method === "GET") {
                return { snapshot: cloudSnapshot(2, { "py-intro": { content: "Changed in cloud" } }) };
            }
            if (path === "/api/study-space" && options.method === "PUT") {
                return { snapshot: cloudSnapshot(3, options.body.data.notes) };
            }
            throw new Error(`Unexpected API request: ${path}`);
        });

        renderStudySpace();
        await user.click(screen.getByRole("button", { name: "Test sign in" }));
        await screen.findByRole("button", { name: "Merge copies" });
        expect(apiRequest.mock.calls.some(([path, options]) => path === "/api/study-space" && options.method === "PUT")).toBe(false);

        await user.click(screen.getByRole("button", { name: "Merge copies" }));
        await screen.findByText(/Cloud sync is on/i);
        const upload = apiRequest.mock.calls.find(([path, options]) => path === "/api/study-space" && options.method === "PUT");
        expect(upload[1].headers).toEqual({ "If-Match": "\"2\"" });
        await waitFor(() => {
            expect(upload[1].body.data.notes["py-intro"].content).toBe("Changed in cloud");
        });
    });

    it("refreshes the cloud copy after an optimistic concurrency conflict", async () => {
        const user = userEvent.setup();
        saveNote("py-intro", "Changed on this device");
        saveCloudSyncPreference("user-1", {
            enabled: true,
            revision: 1,
            syncedLocalUpdatedAt: "2020-01-01T00:00:00.000Z",
        });
        setLastAuthenticatedAccountId("user-1");
        let snapshotReads = 0;
        apiRequest.mockImplementation(async (path, options = {}) => {
            if (path === "/api/auth/login") {
                return {
                    access_token: "in-memory-token",
                    user: { id: "user-1", username: "learner", email: "learner@example.test" },
                };
            }
            if (path === "/api/study-space" && options.method === "GET") {
                snapshotReads += 1;
                return {
                    snapshot: cloudSnapshot(snapshotReads === 1 ? 1 : 2, {
                        "py-intro": { content: snapshotReads === 1 ? "Original cloud note" : "Latest cloud note" },
                    }),
                };
            }
            if (path === "/api/study-space" && options.method === "PUT") {
                throw new MockApiError("Cloud copy changed", { status: 409, code: "SYNC_CONFLICT" });
            }
            throw new Error(`Unexpected API request: ${path}`);
        });

        renderStudySpace();
        await user.click(screen.getByRole("button", { name: "Test sign in" }));
        await screen.findByRole("button", { name: "Merge copies" });

        expect(snapshotReads).toBe(2);
        expect(apiRequest.mock.calls.some(([path, options]) =>
            path === "/api/study-space" && options.method === "PUT"
        )).toBe(true);
    });

    it("keeps local changes pending offline and retries when connectivity returns", async () => {
        const user = userEvent.setup();
        saveNote("py-intro", "Saved while offline");
        saveCloudSyncPreference("user-1", {
            enabled: true,
            revision: 1,
            syncedLocalUpdatedAt: "2020-01-01T00:00:00.000Z",
        });
        setLastAuthenticatedAccountId("user-1");
        let uploads = 0;
        apiRequest.mockImplementation(async (path, options = {}) => {
            if (path === "/api/auth/login") {
                return {
                    access_token: "in-memory-token",
                    user: { id: "user-1", username: "learner", email: "learner@example.test" },
                };
            }
            if (path === "/api/study-space" && options.method === "GET") {
                return { snapshot: cloudSnapshot(1) };
            }
            if (path === "/api/study-space" && options.method === "PUT") {
                uploads += 1;
                if (uploads === 1) throw new MockApiError("Network unavailable");
                return { snapshot: cloudSnapshot(1, options.body.data.notes) };
            }
            throw new Error(`Unexpected API request: ${path}`);
        });

        Object.defineProperty(window.navigator, "onLine", { configurable: true, value: false });
        renderStudySpace();
        await user.click(screen.getByRole("button", { name: "Test sign in" }));
        await screen.findByText(/Offline\. Changes are saved on this device/);
        expect(screen.getByText("Saved while offline")).toBeInTheDocument();

        Object.defineProperty(window.navigator, "onLine", { configurable: true, value: true });
        window.dispatchEvent(new Event("online"));
        await screen.findByText(/Cloud sync is on/i);
        expect(uploads).toBe(2);
    });

    it("requires confirmation when a different account signs into a device with saved sync state", async () => {
        const user = userEvent.setup();
        saveNote("py-intro", "Local data from another account");
        const localUpdatedAt = JSON.parse(window.localStorage.getItem("cnl:v1:study-space")).updatedAt;
        saveCloudSyncPreference("user-1", {
            enabled: true,
            revision: 1,
            syncedLocalUpdatedAt: localUpdatedAt,
        });
        setLastAuthenticatedAccountId("previous-account");
        apiRequest.mockImplementation(async (path, options = {}) => {
            if (path === "/api/auth/login") {
                return {
                    access_token: "in-memory-token",
                    user: { id: "user-1", username: "learner", email: "learner@example.test" },
                };
            }
            if (path === "/api/study-space" && options.method === "GET") {
                return { snapshot: cloudSnapshot(1) };
            }
            if (path === "/api/study-space" && options.method === "PUT") {
                return { snapshot: cloudSnapshot(2) };
            }
            throw new Error(`Unexpected API request: ${path}`);
        });

        renderStudySpace();
        await user.click(screen.getByRole("button", { name: "Test sign in" }));
        await screen.findByRole("button", { name: "Merge copies" });
        expect(apiRequest.mock.calls.some(([path, options]) => path === "/api/study-space" && options.method === "PUT")).toBe(false);
    });
});
