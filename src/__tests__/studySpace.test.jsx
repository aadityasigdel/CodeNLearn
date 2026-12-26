import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AppRoutes } from "../App";
import { PYTHON_FUNDAMENTALS_COURSE } from "../data/courses/pythonFundamentals";
import {
    APP_ID,
    saveCodingAttempt,
    saveInterviewReviewRating,
    saveNote,
    saveQuizProgress,
    setLessonCompleted,
    toggleBookmark,
} from "../services/storage";

function renderAt(path) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <AppRoutes />
        </MemoryRouter>
    );
}

describe("My Study Space (/study)", () => {
    it("displays saved progress, bookmarks, notes, and supports note edit/delete", async () => {
        const user = userEvent.setup();
        setLessonCompleted("py-intro", true);
        toggleBookmark("py-01-basics");
        saveNote("py-01-basics", "Initial note");

        renderAt("/study");

        expect(await screen.findByRole("heading", { name: /My Study Space/i })).toBeInTheDocument();
        expect(screen.getByText(new RegExp(`1/${PYTHON_FUNDAMENTALS_COURSE.lessons.length} lessons completed`, "i"))).toBeInTheDocument();
        expect(screen.getByText(/Bookmarks \(1\)/i)).toBeInTheDocument();
        expect(screen.getByText(/Personal Notes \(1\)/i)).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /^Edit$/i }));
        const editor = screen.getByLabelText(/Edit note for/i);
        await user.clear(editor);
        await user.type(editor, "Updated note");
        await user.click(screen.getByRole("button", { name: /^Save$/i }));
        expect(screen.getByText("Updated note")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /^Delete$/i }));
        expect(screen.getByText(/Personal Notes \(0\)/i)).toBeInTheDocument();
    });

    it("exports and imports validated JSON backups and rejects invalid files", async () => {
        const user = userEvent.setup();
        renderAt("/study");

        await user.click(await screen.findByRole("button", { name: /Export Study Backup/i }));
        expect(screen.getByText(/Exported Study Space backup/i)).toBeInTheDocument();

        const validBackup = new File(
            [
                JSON.stringify({
                    app: APP_ID,
                    schemaVersion: 1,
                    exportedAt: new Date().toISOString(),
                    data: {
                        schemaVersion: 1,
                        progress: {
                            lessons: { "py-intro": { completed: true } },
                            quizzes: {},
                            interview: {},
                        },
                        notes: { "py-intro": { content: "Restored note" } },
                        bookmarks: ["py-intro"],
                        codingAttempts: {},
                        preferences: { theme: "light", editorFontSize: 14 },
                    },
                }),
            ],
            "backup.json",
            { type: "application/json" }
        );

        const input = screen.getByLabelText(/Import Backup/i);
        await user.upload(input, validBackup);
        expect(await screen.findByText(/Study Space restored/i)).toBeInTheDocument();
        expect(screen.getByText("Restored note")).toBeInTheDocument();

        const badFile = new File(["{not-json"], "bad.json", { type: "application/json" });
        await user.upload(input, badFile);
        expect(await screen.findByRole("alert")).toHaveTextContent(/not valid json/i);
    });

    it("shows separate topic evidence including latest and best practice results", async () => {
        setLessonCompleted("py-03-functions");
        saveQuizProgress("quiz-py-03", { score: 6, total: 10 });
        saveCodingAttempt("js-sum-array", { status: "passed", passed: 3, total: 3 });
        saveCodingAttempt("js-sum-array", { status: "failed", passed: 1, total: 3 });
        saveInterviewReviewRating("javascript-q-closure", {
            rating: "hard",
            dueAt: Date.parse("2026-12-20T00:00:00.000Z"),
            intervalDays: 1,
            repetitions: 1,
            easeFactor: 2.5,
            updatedAt: "2026-12-19T00:00:00.000Z",
        });

        renderAt("/study");

        const evidence = await screen.findByRole("region", { name: /Topic evidence/i });
        expect(within(evidence).getByRole("heading", { name: /Functions/i })).toBeInTheDocument();
        expect(within(evidence).getByRole("heading", { name: "Learned" })).toBeInTheDocument();
        expect(within(evidence).getByText(/Lesson 3: Functions.*Completed/i)).toBeInTheDocument();
        expect(within(evidence).getByText(/Lesson 3: Functions Quiz.*60%/i)).toBeInTheDocument();
        expect(within(evidence).getByRole("heading", { name: "Practiced" })).toBeInTheDocument();
        expect(within(evidence).getByText(/Sum an Array.*latest 1 of 3 visible tests passed.*best 3 of 3 visible tests passed/i)).toBeInTheDocument();
        expect(within(evidence).getByRole("heading", { name: "Recalled" })).toBeInTheDocument();
        expect(within(evidence).getByText(/closure retain.*Hard/i)).toBeInTheDocument();
        expect(within(evidence).getByRole("link", { name: /Lesson 3: Functions/i })).toHaveAttribute(
            "href",
            "/python/pylesson3"
        );
        expect(within(evidence).getByRole("link", { name: "Sum an Array" })).toHaveAttribute(
            "href",
            "/practice?challenge=js-sum-array"
        );
        expect(within(evidence).getByRole("link", { name: /Recall: What does a closure retain/i })).toHaveAttribute(
            "href",
            "/interview?tab=review&question=javascript-q-closure"
        );
        expect(within(evidence).queryByText(/mastery|mastered|overall score/i)).not.toBeInTheDocument();
    });
});
