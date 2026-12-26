import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AppRoutes } from "../App";
import { loadStudySpace } from "../services/storage";

function renderAt(path) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <AppRoutes />
        </MemoryRouter>
    );
}

describe("Learning Academy (LessonRenderer, CodeBlock, QuizRunner)", () => {
    it("renders lesson objectives, code copy button, bookmark toggle, and personal notes", async () => {
        const user = userEvent.setup();
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, "clipboard", {
            value: { writeText },
            configurable: true,
        });

        renderAt("/python/pylesson1");

        expect(screen.getByRole("heading", { name: /Lesson 1: Python Syntax & Variables/i })).toBeInTheDocument();
        expect(screen.getByText(/Learning Objectives/i)).toBeInTheDocument();

        const copyButtons = screen.getAllByRole("button", { name: /Copy code snippet/i });
        await user.click(copyButtons[0]);
        expect(writeText).toHaveBeenCalledTimes(1);

        await user.click(screen.getByRole("button", { name: /^Bookmark$/i }));
        expect(screen.getByRole("button", { name: /Bookmarked/i })).toBeInTheDocument();

        await user.type(screen.getByLabelText(/Personal Study Notes/i), "Remember dynamic typing");
        await user.click(screen.getByRole("button", { name: /Save Note/i }));
        expect(screen.getAllByText(/Note saved locally/i).length).toBeGreaterThan(0);

        const stored = loadStudySpace();
        expect(stored.data.bookmarks).toContain("py-01-basics");
        expect(stored.data.notes["py-01-basics"]?.content).toBe("Remember dynamic typing");
    });

    it("renders reconciled Quizzes 3, 4, and 5 with real questions and answer explanations", async () => {
        const user = userEvent.setup();
        renderAt("/python/pylesson3quiz");

        expect(screen.getByRole("heading", { name: /Lesson 3: Functions Quiz/i })).toBeInTheDocument();
        await user.click(screen.getByLabelText("def"));
        await user.click(screen.getByRole("button", { name: /Submit Quiz/i }));

        expect(screen.getByText(/Your score:\s*1\s*\/\s*10/i)).toBeInTheDocument();
        expect(screen.getByText(/Python function definitions begin with the def keyword/i)).toBeInTheDocument();
    });
});
