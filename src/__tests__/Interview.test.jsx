import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Interview from "../pages/Interview";
import { AuthProvider } from "../context/AuthContext";
import { StudySpaceProvider } from "../context/StudySpaceContext";
import { INTERVIEW_TRACKS } from "../data/interviews/index";
import { createReviewQueue } from "../services/reviewScheduler";
import { createDefaultStudySpace, loadStudySpace, saveStudySpace } from "../services/storage";

function renderInterview(path = "/interview") {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <AuthProvider>
                <StudySpaceProvider>
                    <Routes>
                        <Route path="/interview" element={<Interview />} />
                        <Route path="/interview/:trackId" element={<Interview />} />
                    </Routes>
                </StudySpaceProvider>
            </AuthProvider>
        </MemoryRouter>,
    );
}

describe("Interview Academy", () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    beforeEach(() => {
        window.localStorage.clear();
    });

    it("filters tracks by topic and difficulty", async () => {
        const user = userEvent.setup();
        renderInterview();

        await user.type(screen.getByRole("searchbox", { name: /search lessons, challenges, and interview questions/i }), "closure");
        expect(screen.getByRole("heading", { name: "JavaScript" })).toBeInTheDocument();
        expect(screen.queryByRole("heading", { name: "Databases" })).not.toBeInTheDocument();

        await user.clear(screen.getByRole("searchbox", { name: /search lessons, challenges, and interview questions/i }));
        await user.selectOptions(screen.getByLabelText("Difficulty"), "Senior/System");
        expect(screen.getByText(/\d+ of 9 tracks/)).not.toHaveTextContent("9 of 9 tracks");
    });

    it("switches between study materials and the existing Interview Academy tabs", async () => {
        const user = userEvent.setup();
        renderInterview();

        await user.click(screen.getByRole("button", { name: "Study materials" }));
        expect(screen.getByRole("heading", { name: "Study materials" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "JavaScript Execution Fundamentals" })).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Recall cards" }));
        expect(screen.getByRole("button", { name: "Recall cards" })).toHaveAttribute("aria-current", "page");
        expect(screen.queryByRole("heading", { name: "Study materials" })).not.toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Study materials" }));
        expect(screen.getByRole("heading", { name: "Study materials" })).toBeInTheDocument();
    });

    it("opens the selected due question from the interview URL", async () => {
        const selectedQuestion = INTERVIEW_TRACKS[0].questions.find(
            (question) => question.id === "javascript-q-closure",
        );
        const firstOtherQuestion = INTERVIEW_TRACKS.flatMap((track) => track.questions).find(
            (question) => question.id !== selectedQuestion.id,
        );
        const reviewSchedule = {
            [selectedQuestion.id]: { rating: "good", dueAt: 1 },
            [firstOtherQuestion.id]: { rating: "good", dueAt: 0 },
        };
        const nextDueQuestion = createReviewQueue(INTERVIEW_TRACKS, reviewSchedule).find(
            (question) => question.id !== selectedQuestion.id,
        );
        saveStudySpace({
            ...createDefaultStudySpace(),
            reviewSchedule,
        });

        const user = userEvent.setup();
        renderInterview(`/interview?tab=review&question=${selectedQuestion.id}`);

        expect(await screen.findByRole("heading", { name: selectedQuestion.prompt })).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Show answer" }));
        await user.click(screen.getByRole("button", { name: "Good" }));
        expect(await screen.findByRole("heading", { name: nextDueQuestion.prompt })).toBeInTheDocument();
    });

    it("falls back to the first due question for an unknown interview URL question", async () => {
        const reviewSchedule = {
            [INTERVIEW_TRACKS[0].questions[0].id]: { rating: "good", dueAt: 0 },
        };
        const firstDueQuestion = createReviewQueue(INTERVIEW_TRACKS, reviewSchedule)[0];
        saveStudySpace({
            ...createDefaultStudySpace(),
            reviewSchedule,
        });

        renderInterview("/interview?tab=review&question=unknown-question");

        expect(await screen.findByRole("heading", { name: firstDueQuestion.prompt })).toBeInTheDocument();
    });

    it("reveals question answers, saves bookmarks and notes, and persists the assessment score", async () => {
        const user = userEvent.setup();
        renderInterview("/interview/javascript");
        const question = INTERVIEW_TRACKS[0].questions[0];

        await user.click(screen.getByText(question.prompt));
        expect(screen.getByText(question.answer.rationale)).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: `Bookmark question: ${question.prompt}` }));
        await user.type(screen.getAllByRole("textbox", { name: /your private note/i })[0], "Mention lexical environment");

        const assessment = INTERVIEW_TRACKS[0].assessment;
        for (const item of assessment.questions) {
            await user.click(screen.getByLabelText(item.options[item.correctIndex]));
        }
        await user.click(screen.getByRole("button", { name: "Check answers" }));

        await waitFor(() => {
            const saved = loadStudySpace().data;
            expect(saved.bookmarks).toContain(question.id);
            expect(saved.notes[`interview-note:${question.id}`].content).toContain("lexical environment");
            expect(saved.progress.quizzes[assessment.id].bestScore).toBe(assessment.questions.length);
            expect(saved.progress.interview.javascript.assessmentCompleted).toBe(true);
        });
    });

    it("filters a track's question bank by difficulty", async () => {
        const user = userEvent.setup();
        renderInterview("/interview/javascript");
        await user.selectOptions(screen.getByLabelText("Filter questions by difficulty"), "Intermediate");
        expect(screen.getByText(INTERVIEW_TRACKS[0].questions[1].prompt, { exact: true })).toBeInTheDocument();
        expect(screen.queryByText(INTERVIEW_TRACKS[0].questions[0].prompt, { exact: true })).not.toBeInTheDocument();
    });

    it("rates due recall cards and records a mock interview summary", async () => {
        const user = userEvent.setup();
        renderInterview();
        await user.click(screen.getByRole("button", { name: "Recall cards" }));
        await user.click(screen.getByRole("button", { name: "Show answer" }));
        await user.click(screen.getByRole("button", { name: "Good" }));
        expect(Object.keys(loadStudySpace().data.reviewSchedule)).toHaveLength(1);

        await user.click(screen.getByRole("button", { name: "Timed mock" }));
        await user.click(screen.getByLabelText("All tracks"));
        await user.click(screen.getByLabelText("JavaScript"));
        await user.selectOptions(screen.getByLabelText("Questions"), "3");
        await user.selectOptions(screen.getByLabelText("Duration"), "5");
        await user.click(screen.getByRole("button", { name: "Start 5-minute mock" }));
        expect(screen.getByRole("timer", { name: "Time remaining" })).toHaveTextContent("5:00");

        expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Solid" }));
        await user.click(screen.getByRole("button", { name: "Continue to next question" }));
        await user.click(screen.getByRole("button", { name: "Strong" }));
        await user.click(screen.getByRole("button", { name: "Continue to next question" }));
        await user.click(screen.getByRole("button", { name: "Not yet" }));
        await user.click(screen.getByRole("button", { name: "Finish and review answers" }));

        expect(await screen.findByRole("heading", { name: "Mock interview summary" })).toBeInTheDocument();
        expect(loadStudySpace().data.mockInterviewHistory).toHaveLength(1);
    });

    it("automatically ends an unanswered mock interview when its selected timer expires", async () => {
        const user = userEvent.setup();
        renderInterview();
        await user.click(screen.getByRole("button", { name: "Timed mock" }));
        await user.selectOptions(screen.getByLabelText("Questions"), "3");
        await user.selectOptions(screen.getByLabelText("Duration"), "5");
        vi.useFakeTimers();
        fireEvent.click(screen.getByRole("button", { name: "Start 5-minute mock" }));

        act(() => {
            vi.advanceTimersByTime(5 * 60 * 1000);
        });

        expect(screen.getByRole("heading", { name: "Mock interview summary" })).toBeInTheDocument();
        expect(screen.getByText(/Attempted: 0\. Unattempted: 3/)).toBeInTheDocument();
        expect(loadStudySpace().data.mockInterviewHistory).toHaveLength(1);
    });
});
