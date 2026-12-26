import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../services/apiConfig", () => ({
    getApiBaseUrl: () => "",
    isBackendConfigured: () => false,
    subscribeBackendConfig: () => () => {},
}));

vi.mock("../services/apiClient", () => ({
    ApiError: class ApiError extends Error {},
    apiRequest: vi.fn(),
    refreshAccessToken: vi.fn(),
    setAccessToken: vi.fn(),
}));

import { AuthProvider, useAuth } from "../context/AuthContext";
import { apiRequest, setAccessToken } from "../services/apiClient";

function AuthControls() {
    const { user, login, logout } = useAuth();
    return (
        <div>
            <span>{user?.username || "signed out"}</span>
            <button type="button" onClick={() => login({ email: "learner@example.test", password: "pass" })}>
                Sign in
            </button>
            <button type="button" onClick={logout}>Sign out</button>
        </div>
    );
}

describe("AuthProvider", () => {
    beforeEach(() => {
        localStorage.clear();
        apiRequest.mockReset();
        setAccessToken.mockClear();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("keeps access tokens in memory and updates the signed-in user", async () => {
        apiRequest.mockResolvedValue({
            access_token: "short-lived-token",
            user: { id: "u1", username: "learner" },
        });
        render(
            <AuthProvider>
                <AuthControls />
            </AuthProvider>,
        );

        fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
        await screen.findByText("learner");

        expect(setAccessToken).toHaveBeenCalledWith("short-lived-token");
        expect(localStorage.getItem("token")).toBeNull();
    });

    it("clears local auth state on sign out", async () => {
        apiRequest
            .mockResolvedValueOnce({
                access_token: "short-lived-token",
                user: { id: "u1", username: "learner" },
            })
            .mockResolvedValueOnce(null);
        render(
            <AuthProvider>
                <AuthControls />
            </AuthProvider>,
        );

        fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
        await screen.findByText("learner");
        fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

        await waitFor(() => expect(screen.getByText("signed out")).toBeInTheDocument());
        expect(setAccessToken).toHaveBeenLastCalledWith(null);
    });
});
