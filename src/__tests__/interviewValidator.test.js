import { describe, expect, it } from "vitest";
import { INTERVIEW_TRACKS } from "../data/interviews/index";
import { validateInterviewTracks } from "../services/interviewValidator";

describe("validateInterviewTracks", () => {
    it("validates all nine tracks, their guides, Q&A, references, and quizzes", () => {
        expect(validateInterviewTracks(INTERVIEW_TRACKS)).toEqual([]);
    });

    it("keeps the approved Phase 5 catalog editorially complete", () => {
        expect(INTERVIEW_TRACKS).toHaveLength(9);
        for (const track of INTERVIEW_TRACKS) {
            expect(track.sources.length).toBeGreaterThan(0);
            expect(track.concepts.length).toBeGreaterThanOrEqual(3);
            expect(track.questions.length).toBeGreaterThanOrEqual(3);
            expect(track.assessment.questions.length).toBeGreaterThanOrEqual(3);
            expect(track.questions.every((question) => question.followUps.length >= 1)).toBe(true);
        }
    });

    it("rejects a missing source and an answer without trade-offs", () => {
        const invalid = {
            ...INTERVIEW_TRACKS[0],
            sources: [{ title: "Not HTTPS", url: "javascript:alert(1)" }],
            questions: INTERVIEW_TRACKS[0].questions.map((question, index) =>
                index === 0 ? { ...question, answer: { ...question.answer, tradeoffs: "" } } : question,
            ),
        };

        expect(validateInterviewTracks([invalid, ...INTERVIEW_TRACKS.slice(1)])).toEqual(
            expect.arrayContaining([
                expect.stringContaining("invalid source reference"),
                expect.stringContaining("calibrated answer"),
            ]),
        );
    });

    it("rejects unsupported track schemas", () => {
        expect(
            validateInterviewTracks([
                { ...INTERVIEW_TRACKS[0], schemaVersion: 2 },
                ...INTERVIEW_TRACKS.slice(1),
            ]),
        ).toEqual(expect.arrayContaining([expect.stringContaining("unsupported schema version")]));
    });
});
