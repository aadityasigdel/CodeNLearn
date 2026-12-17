import { describe, expect, it } from "vitest";
import { studySpaceBody, studySpaceData } from "../../src/schemas/studySpace.schemas.js";

function validStudySpace() {
    return {
        schemaVersion: 2,
        updatedAt: new Date().toISOString(),
        progress: { lessons: {}, quizzes: {}, interview: {} },
        notes: {},
        bookmarks: [],
        codingAttempts: {},
        reviewSchedule: {},
        mockInterviewHistory: [],
        preferences: { theme: "light", editorFontSize: 14 },
    };
}

describe("Study Space sync schemas", () => {
    it("accepts the current schema and rejects unknown fields or unsupported versions", () => {
        expect(studySpaceData.safeParse(validStudySpace()).success).toBe(true);
        expect(studySpaceData.safeParse({ ...validStudySpace(), accessToken: "secret" }).success).toBe(false);
        expect(studySpaceData.safeParse({ ...validStudySpace(), schemaVersion: 1 }).success).toBe(false);
        expect(studySpaceBody.safeParse({ schema_version: 2, data: validStudySpace() }).success).toBe(true);
        expect(studySpaceBody.safeParse({ schema_version: 2, data: validStudySpace(), user_id: "attacker" }).success).toBe(false);
    });

    it("rejects prototype keys and snapshots larger than 2 MiB", () => {
        const unsafe = JSON.parse(JSON.stringify(validStudySpace()));
        unsafe.notes.__proto__ = { content: "unsafe" };
        Object.defineProperty(unsafe.notes, "__proto__", {
            value: { content: "unsafe" },
            enumerable: true,
        });
        expect(studySpaceData.safeParse(unsafe).success).toBe(false);

        const oversized = validStudySpace();
        oversized.notes.note = { content: "x".repeat(2 * 1024 * 1024) };
        expect(studySpaceData.safeParse(oversized).success).toBe(false);
    });
});
