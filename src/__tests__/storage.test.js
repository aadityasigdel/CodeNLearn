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
        expect(result.data.schemaVersion).toBe(1);
        expect(window.localStorage.getItem(CORRUPT_BACKUP_KEY)).toBe("{broken-json");
    });

    it("saves, exports, clears, and round-trip imports Study Space data", () => {
        saveQuizProgress("quiz-py-01", { score: 9, total: 10 });
        const exported = exportStudySpace();
        expect(exported.app).toBe(APP_ID);
        expect(exported.schemaVersion).toBe(1);
        expect(exported.data.progress.quizzes["quiz-py-01"].bestScore).toBe(9);

        clearQuizProgress("quiz-py-01");
        expect(loadStudySpace().data.progress.quizzes["quiz-py-01"]).toBeUndefined();

        const restored = importStudySpace(JSON.stringify(exported), { mode: "replace" });
        expect(restored.progress.quizzes["quiz-py-01"].bestScore).toBe(9);
    });

    it("merges higher quiz scores without overwriting existing entries", () => {
        saveQuizProgress("quiz-py-01", { score: 9, total: 10 });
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
});
