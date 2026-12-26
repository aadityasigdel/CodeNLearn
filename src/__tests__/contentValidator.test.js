import { describe, expect, it } from "vitest";
import { COURSES } from "../data/courses/index";
import { validateCurriculum } from "../services/contentValidator";

describe("curriculum validator", () => {
    it("validates all bundled multi-language curriculums cleanly", () => {
        expect(validateCurriculum(COURSES)).toEqual([]);
        expect(COURSES).toHaveLength(7);
        expect(COURSES[0].lessons.length).toBeGreaterThanOrEqual(6);
        expect(COURSES[0].quizzes.length).toBe(COURSES[0].lessons.length);
    });

    it("rejects duplicate IDs, out-of-bounds quiz answers, and prerequisite cycles", () => {
        const broken = [
            {
                schemaVersion: 1,
                id: "broken-course",
                title: "Broken",
                lessons: [
                    {
                        schemaVersion: 1,
                        id: "l-1",
                        courseId: "broken-course",
                        slug: "l-1",
                        title: "L1",
                        objectives: ["Obj"],
                        prerequisites: ["l-2"],
                        blocks: [{ type: "paragraph", text: "Hi" }],
                        quizId: "q-1",
                    },
                    {
                        schemaVersion: 1,
                        id: "l-2",
                        courseId: "broken-course",
                        slug: "l-1",
                        title: "L2",
                        objectives: ["Obj"],
                        prerequisites: ["l-1"],
                        blocks: [{ type: "paragraph", text: "Hi" }],
                        quizId: "missing-quiz",
                    },
                ],
                quizzes: [
                    {
                        schemaVersion: 1,
                        id: "q-1",
                        lessonId: "l-1",
                        slug: "q-1",
                        title: "Q1",
                        questions: [
                            {
                                id: "qq-1",
                                prompt: "Test?",
                                options: ["A", "B"],
                                correctIndex: 5,
                                explanation: "",
                            },
                        ],
                    },
                ],
            },
        ];

        const errors = validateCurriculum(broken);
        expect(errors.some((e) => /Duplicate slug/i.test(e))).toBe(true);
        expect(errors.some((e) => /missing quizId/i.test(e))).toBe(true);
        expect(errors.some((e) => /out-of-bounds correctIndex/i.test(e))).toBe(true);
        expect(errors.some((e) => /missing explanation/i.test(e))).toBe(true);
        expect(errors.some((e) => /cycle/i.test(e))).toBe(true);
    });
});
