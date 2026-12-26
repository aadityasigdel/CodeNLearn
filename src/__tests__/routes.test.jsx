import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import App, { AppRoutes } from "../App";
import ErrorBoundary from "../components/ui/ErrorBoundary";
import { saveCodingAttempt, setLessonCompleted } from "../services/storage";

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
        vi.unstubAllEnvs();
    });

    it("resolves a deep link under the GitHub Pages project path", async () => {
        vi.stubEnv("BASE_URL", "/CodeNLearn/");
        window.history.pushState({}, "", "/CodeNLearn/python");

        render(<App />);

        expect(
            await screen.findByRole("heading", { name: /Introduction to Python/i })
        ).toBeInTheDocument();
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

    it("renders dynamic local pages and runtime server connection controls without calling fetch", async () => {
        const fetchSpy = vi.spyOn(globalThis, "fetch");

        const checks = [
            ["/challenges", /Challenge Submissions Require Backend Connection/i],
            ["/leaderboard", /Global Leaderboard Requires Backend Connection/i],
            ["/profile", /Account Profile Requires Backend Login/i],
            ["/login", /No Backend Server Linked/i],
            ["/signup", /No Backend Server Linked/i],
            ["/admin", /Connect Backend Server for Live Administration/i],
        ];

        for (const [route, expectedText] of checks) {
            const { unmount } = renderAt(route);
            expect((await screen.findAllByText(expectedText)).length).toBeGreaterThan(0);
            unmount();
        }

        expect(fetchSpy).not.toHaveBeenCalled();
    });

    it("shows the selected next action and its reason on Home", () => {
        const fetchSpy = vi.spyOn(globalThis, "fetch");
        setLessonCompleted("py-intro");
        saveCodingAttempt("js-sum-array", { status: "failed", passed: 2, total: 3 });

        renderAt("/home");

        expect(screen.getByRole("heading", { name: /Next study action/i })).toBeInTheDocument();
        const actionLink = screen.getByRole("link", { name: /Sum an Array/i });
        expect(actionLink).toHaveAttribute("href", "/practice?challenge=js-sum-array");
        expect(screen.getByText(/latest attempt passed 2 of 3 visible tests/i)).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: /Continue Python Fundamentals/i })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Continue Python/i })).toHaveAttribute(
            "href",
            "/python/pylesson1"
        );
        expect(fetchSpy).not.toHaveBeenCalled();
    });

    it("falls back to the next lesson when no mapped action applies", () => {
        renderAt("/home");

        const actionLink = screen.getByRole("link", { name: /Introduction to Python/i });
        expect(actionLink).toHaveAttribute("href", "/python/pythonIntro");
        expect(screen.getByText(/Start with the first lesson in Python Fundamentals/i)).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Start Learning Python/i })).toHaveAttribute(
            "href",
            "/python/pythonIntro"
        );
    });

    it("toggles mobile navigation aria-expanded state via userEvent", async () => {
        const user = userEvent.setup();
        renderAt("/home");

        const toggle = screen.getByRole("button", { name: /Open navigation menu/i });
        expect(toggle).toHaveAttribute("aria-expanded", "false");

        await user.click(toggle);
        expect(toggle).toHaveAttribute("aria-expanded", "true");
    });

    it("warns users studying without signing in about account storage and global leaderboard limits", async () => {
        const user = userEvent.setup();
        renderAt("/login");

        await user.click(screen.getByRole("button", { name: /Continue to Python lessons/i }));

        expect(screen.getByText(/Studying Without Signing In/i)).toBeInTheDocument();
        expect(screen.getByText(/Your data will not be stored to an account/i)).toBeInTheDocument();
        expect(screen.getByText(/cannot compete on the global leaderboard/i)).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Continue Anyway to Python Lessons/i })).toHaveAttribute(
            "href",
            "/python",
        );

        await user.click(screen.getByRole("button", { name: /Stay & Sign In/i }));
        expect(screen.queryByText(/Studying Without Signing In/i)).not.toBeInTheDocument();
    });

    it("shows the Lessons catalog with Python, JavaScript, C#, Lua, C++, and opens language lessons on click", async () => {
        const user = userEvent.setup();
        renderAt("/lessons");

        expect(await screen.findByRole("heading", { name: /Programming Lessons/i })).toBeInTheDocument();
        for (const lang of ["Python", "JavaScript", "C#", "Lua", "C++", "TypeScript", "SQL"]) {
            expect(screen.getByRole("heading", { name: lang })).toBeInTheDocument();
        }

        await user.click(screen.getByRole("link", { name: /View JavaScript Lessons/i }));
        expect(screen.getByRole("heading", { level: 1, name: /JavaScript Essentials/i })).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: /Variables, Types, and Block Scope/i })).toBeInTheDocument();

        await user.click(screen.getAllByRole("link", { name: /Open Lesson/i })[0]);
        expect(screen.getByRole("heading", { name: /Learning Objectives/i })).toBeInTheDocument();
        expect(screen.getByText(/const, let, and strict equality/i)).toBeInTheDocument();
    });
});
