import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AppRoutes } from "../App";
import { loadStudySpace } from "../services/storage";

describe("PyLesson1Quiz via QuizRunner", () => {
    it("scores quiz, shows feedback without reloading, persists to cnl:v1, and resets cleanly", async () => {
        const user = userEvent.setup();

        render(
            <MemoryRouter initialEntries={["/python/pylesson1quiz"]}>
                <AppRoutes />
            </MemoryRouter>
        );

        await user.click(screen.getByLabelText("A high-level programming language"));
        await user.click(screen.getByLabelText("python.org"));
        await user.click(screen.getByRole("button", { name: /Submit Quiz/i }));

        expect(screen.getByText(/Your score:\s*2\s*\/\s*10/i)).toBeInTheDocument();
        expect(screen.getByText(/Keep practicing!/i)).toBeInTheDocument();
        expect(screen.getByRole("link", { name: /Proceed to Lesson 2/i })).toBeInTheDocument();

        const stored = loadStudySpace();
        expect(stored.data.progress.quizzes["quiz-py-01"]?.bestScore).toBe(2);

        await user.click(screen.getByRole("button", { name: /Retake Quiz/i }));
        expect(screen.getByRole("button", { name: /Submit Quiz/i })).toBeInTheDocument();
        expect(loadStudySpace().data.progress.quizzes["quiz-py-01"]).toBeUndefined();
    });
});
