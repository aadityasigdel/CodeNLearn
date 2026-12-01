import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../App";
import ErrorBoundary from "../components/ui/ErrorBoundary";

function renderAt(path) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <ErrorBoundary>
                <AppRoutes />
            </ErrorBoundary>
        </MemoryRouter>
    );
}

describe("Standalone routing and layout smoke tests", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("renders Landing, Home, Python index, and 404 without backend calls", async () => {
        const fetchSpy = vi.spyOn(globalThis, "fetch");

        const { unmount: u1 } = renderAt("/");
        expect(screen.getByText(/First, solve the problem/i)).toBeInTheDocument();
        u1();

        const { unmount: u2 } = renderAt("/home");
        expect(screen.getByText(/Master Coding with Code N Learn/i)).toBeInTheDocument();
        u2();

        const { unmount: u3 } = renderAt("/python");
        expect(screen.getByRole("heading", { name: /Introduction to Python/i })).toBeInTheDocument();
        u3();

        renderAt("/does-not-exist");
        expect(screen.getByRole("heading", { name: /Page Not Found/i })).toBeInTheDocument();
        expect(fetchSpy).not.toHaveBeenCalled();
    });

    it("renders standalone deferred notices on backend-dependent routes without calling fetch", () => {
        const fetchSpy = vi.spyOn(globalThis, "fetch");

        for (const route of ["/challenges", "/leaderboard", "/profile", "/login", "/signup", "/admin"]) {
            const { unmount } = renderAt(route);
            expect(screen.getAllByText(/Standalone Mode/i).length).toBeGreaterThan(0);
            unmount();
        }

        expect(fetchSpy).not.toHaveBeenCalled();
    });

    it("toggles mobile navigation aria-expanded state via userEvent", async () => {
        const user = userEvent.setup();
        renderAt("/home");

        const toggle = screen.getByRole("button", { name: /Open navigation menu/i });
        expect(toggle).toHaveAttribute("aria-expanded", "false");

        await user.click(toggle);
        expect(toggle).toHaveAttribute("aria-expanded", "true");
    });
});
