import { describe, expect, it } from "vitest";
import { INTERVIEW_TRACKS } from "../data/interviews/index";
import {
    calculateInterviewReadiness,
    searchLearningContent,
    searchInterviewContent,
    selectMockInterviewQuestions,
    summarizeMockInterview,
} from "../services/interviewInsights";
import { calculateNextReview, createReviewQueue } from "../services/reviewScheduler";
import { PYTHON_FUNDAMENTALS_COURSE } from "../data/courses/pythonFundamentals";
import { practiceChallenges } from "../data/practice/index";

describe("interview learning tools", () => {
    it("schedules reviews deterministically and queues only due questions", () => {
        const first = calculateNextReview(null, "good", 1000);
        const second = calculateNextReview(first, "easy", 1000);
        const questionId = INTERVIEW_TRACKS[0].questions[0].id;
        expect(first.intervalDays).toBe(1);
        expect(second.intervalDays).toBe(6);
        expect(
            createReviewQueue(INTERVIEW_TRACKS.slice(0, 1), { [questionId]: second }, 1000),
        ).toHaveLength(2);
    });

    it("searches across interview explanations and computes readiness from saved evidence", () => {
        const results = searchInterviewContent(INTERVIEW_TRACKS, "closure");
        expect(results.some((result) => result.trackId === "javascript")).toBe(true);

        const questionId = INTERVIEW_TRACKS[0].questions[0].id;
        const [readiness] = calculateInterviewReadiness(INTERVIEW_TRACKS.slice(0, 1), {
            progress: { quizzes: { "interview-quiz-javascript": { bestScore: 2, total: 3 } } },
            reviewSchedule: { [questionId]: { rating: "again" } },
        });
        expect(readiness.score).toBe(34);
        expect(readiness.needsReview).toBe(true);

        const [highRecallLowQuiz] = calculateInterviewReadiness(INTERVIEW_TRACKS.slice(0, 1), {
            progress: { quizzes: { "interview-quiz-javascript": { bestScore: 2, total: 3 } } },
            reviewSchedule: { [questionId]: { rating: "easy" } },
        });
        expect(highRecallLowQuiz.score).toBe(84);
        expect(highRecallLowQuiz.needsReview).toBe(true);
    });

    it("searches learning, practice, and interview content in one index", () => {
        const content = {
            lessons: PYTHON_FUNDAMENTALS_COURSE.lessons,
            challenges: practiceChallenges,
            interviewTracks: INTERVIEW_TRACKS,
        };
        expect(searchLearningContent(content, "variables").some((result) => result.type === "lesson")).toBe(true);
        expect(searchLearningContent(content, "reverse a string").some((result) => result.type === "challenge")).toBe(true);
        expect(searchLearningContent(content, "closure").some((result) => result.type === "interview question")).toBe(true);
    });

    it("selects only matching mock interview questions and stores a compact summary", () => {
        const selected = selectMockInterviewQuestions(INTERVIEW_TRACKS.slice(0, 1), {
            count: 2,
            difficulty: "Foundational",
            random: () => 0,
        });
        expect(selected).toHaveLength(2);
        expect(selected.every((question) => question.difficulty === "Foundational")).toBe(true);

        const summary = summarizeMockInterview(selected, [{ questionId: selected[0].id, rating: 4 }], 1000, 31000);
        expect(summary.durationSeconds).toBe(30);
        expect(summary.overallRating).toBe(4);
        expect(summary.questionIds).toHaveLength(2);
        expect(summary.attemptedQuestionIds).toEqual([selected[0].id]);
        expect(summary.unattemptedQuestionIds).toEqual([selected[1].id]);
    });
});
