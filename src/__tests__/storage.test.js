import { describe, expect, it } from "vitest";
import {
    APP_ID,
    CORRUPT_BACKUP_KEY,
    CURRENT_SCHEMA_VERSION,
    MAX_IMPORT_BYTES,
    STORAGE_KEY,
    clearQuizProgress,
    exportStudySpace,
    importStudySpace,
    loadStudySpace,
    saveNote,
    saveInterviewReviewRating,
    saveInterviewTrackProgress,
    saveMockInterview,
    saveQuizProgress,
} from "../services/storage";

describe("storage adapter (cnl:v1)", () => {
    it("creates default versioned state and migrates legacy PyLesson1Quiz keys", () => {
        const empty = loadStudySpace();
        expect(empty.warning).toBeNull();
        expect(empty.data.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
        expect(empty.data.progress.quizzes).toEqual({});

        window.localStorage.setItem("quizCompleted", "true");
        window.localStorage.setItem("score", "8");
        const migrated = loadStudySpace();
        expect(migrated.data.progress.quizzes["quiz-py-01"]?.bestScore).toBe(8);
    });

    it("recovers safely from corrupted JSON and preserves raw backup", () => {
        window.localStorage.setItem(STORAGE_KEY, "{broken-json");
        const result = loadStudySpace();
        expect(result.warning).toMatch(/reset safely/i);
        expect(result.data.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
        expect(window.localStorage.getItem(CORRUPT_BACKUP_KEY)).toBe("{broken-json");
    });

    it("saves, exports, clears, and round-trip imports Study Space data", () => {
        saveQuizProgress("quiz-py-01", { score: 9, total: 10 });
        const exported = exportStudySpace();
        expect(exported.app).toBe(APP_ID);
        expect(exported.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
        expect(exported.data.progress.quizzes["quiz-py-01"].bestScore).toBe(9);

        clearQuizProgress("quiz-py-01");
        expect(loadStudySpace().data.progress.quizzes["quiz-py-01"]).toBeUndefined();

        const restored = importStudySpace(JSON.stringify(exported), { mode: "replace" });
        expect(restored.progress.quizzes["quiz-py-01"].bestScore).toBe(9);
    });

    it("merges higher quiz scores without overwriting existing entries", () => {
        saveQuizProgress("quiz-py-01", { score: 9, total: 10 });
        saveInterviewReviewRating("question-merge", {
            rating: "easy",
            dueAt: 5000,
            intervalDays: 4,
            repetitions: 1,
            easeFactor: 2.65,
            updatedAt: new Date(4000).toISOString(),
        });
        const incoming = {
            app: APP_ID,
            schemaVersion: 1,
            exportedAt: new Date().toISOString(),
            data: {
                schemaVersion: 1,
                progress: {
                    lessons: { "py-01": { completed: true } },
                    quizzes: { "quiz-py-01": { bestScore: 6, total: 10 } },
                    interview: {},
                },
                reviewSchedule: {
                    "question-merge": {
                        rating: "again",
                        dueAt: 3000,
                        intervalDays: 1,
                        repetitions: 0,
                        easeFactor: 2.3,
                        updatedAt: new Date(2000).toISOString(),
                    },
                },
                notes: { "py-01": { content: "Remember indentation" } },
                bookmarks: ["py-01"],
                codingAttempts: {},
                preferences: { theme: "light", editorFontSize: 14 },
            },
        };

        const merged = importStudySpace(incoming, { mode: "merge" });
        expect(merged.progress.quizzes["quiz-py-01"].bestScore).toBe(9);
        expect(merged.bookmarks).toContain("py-01");
        expect(merged.notes["py-01"].content).toBe("Remember indentation");
        expect(merged.reviewSchedule["question-merge"].rating).toBe("easy");
    });

    it("rejects malformed, oversized, or wrong-app backups without mutating valid data", () => {
        saveQuizProgress("quiz-py-01", { score: 7, total: 10 });

        expect(() => importStudySpace("not-json")).toThrow(/not valid json/i);
        expect(() => importStudySpace({ app: "other-app", schemaVersion: 1, data: {} })).toThrow(
            /unrecognized backup/i
        );
        expect(() =>
            importStudySpace({
                app: APP_ID,
                schemaVersion: 99,
                data: { progress: {}, notes: {}, bookmarks: [] },
            })
        ).toThrow(/unsupported backup schemaversion/i);

        const oversized = "a".repeat(MAX_IMPORT_BYTES + 100);
        expect(() => importStudySpace(oversized)).toThrow(/2 MB/i);

        // Existing data remained intact after all rejected imports
        expect(loadStudySpace().data.progress.quizzes["quiz-py-01"].bestScore).toBe(7);
    });

    it("strips prototype-pollution keys during import", () => {
        const maliciousJson = JSON.stringify({
            app: APP_ID,
            schemaVersion: 1,
            data: {
                schemaVersion: 1,
                progress: { lessons: {}, quizzes: {}, interview: {} },
                notes: JSON.parse('{"__proto__":{"polluted":true},"constructor":{"bad":1},"py-01":{"content":"safe"}}'),
                bookmarks: [],
                codingAttempts: {},
                preferences: {},
            },
        });

        const imported = importStudySpace(maliciousJson);
        expect(Object.prototype.hasOwnProperty.call(imported.notes, "__proto__")).toBe(false);
        expect(Object.prototype.hasOwnProperty.call(imported.notes, "constructor")).toBe(false);
        expect(imported.notes["py-01"].content).toBe("safe");
        expect({}.polluted).toBeUndefined();
    });

    it("migrates schema v1 data and persists bounded interview learning history", () => {
        const legacy = importStudySpace({
            app: APP_ID,
            schemaVersion: 1,
            data: {
                schemaVersion: 1,
                progress: { lessons: {}, quizzes: {}, interview: {} },
                notes: {},
                bookmarks: [],
                codingAttempts: {},
                preferences: {},
            },
        });
        expect(legacy.schemaVersion).toBe(2);
        expect(legacy.reviewSchedule).toEqual({});
        expect(legacy.mockInterviewHistory).toEqual([]);

        saveInterviewReviewRating("question-1", {
            rating: "good",
            dueAt: 2000,
            intervalDays: 1,
            repetitions: 1,
            easeFactor: 2.5,
            updatedAt: new Date(1000).toISOString(),
        });
        saveMockInterview({
            id: "mock-1",
            completedAt: new Date(1000).toISOString(),
            questionCount: 1,
            durationSeconds: 30,
            overallRating: 3,
            trackIds: ["javascript"],
            questionIds: ["question-1"],
            ratings: [{ questionId: "question-1", rating: 3 }],
        });
        saveInterviewTrackProgress("javascript", { visited: true, bestScore: 3 });

        const restored = loadStudySpace().data;
        expect(restored.reviewSchedule["question-1"].rating).toBe("good");
        expect(restored.mockInterviewHistory[0].id).toBe("mock-1");
        expect(restored.progress.interview.javascript).toEqual({ visited: true, bestScore: 3 });
    });

    it("preserves spaces while notes are edited and removes notes containing only whitespace", () => {
        saveNote("draft", "Keep the space ");
        expect(loadStudySpace().data.notes.draft.content).toBe("Keep the space ");

        saveNote("draft", "   ");
        expect(loadStudySpace().data.notes.draft).toBeUndefined();
    });
});
