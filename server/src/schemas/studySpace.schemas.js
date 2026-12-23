import { z } from "zod";

const MAX_SNAPSHOT_BYTES = 2 * 1024 * 1024;
const safeId = z
    .string()
    .min(1)
    .max(200)
    .refine((value) => !["__proto__", "constructor", "prototype"].includes(value));
const isoDate = z.string().datetime();
const nonNegativeInt = z.number().int().min(0);

const lessonProgress = z
    .object({
        completed: z.boolean().optional(),
        completedAt: isoDate.optional(),
    })
    .strict();

const quizProgress = z
    .object({
        bestScore: nonNegativeInt.optional(),
        lastScore: nonNegativeInt.optional(),
        total: nonNegativeInt.optional(),
        lastAttemptAt: isoDate.optional(),
    })
    .strict();

const interviewProgress = z
    .object({
        visited: z.boolean().optional(),
        lastVisitedAt: isoDate.optional(),
        lastAssessmentScore: nonNegativeInt.optional(),
        bestAssessmentScore: nonNegativeInt.optional(),
        assessmentCompleted: z.boolean().optional(),
        bestScore: nonNegativeInt.optional(),
    })
    .strict();

const note = z
    .object({
        content: z.string().max(MAX_SNAPSHOT_BYTES),
        updatedAt: isoDate.optional(),
    })
    .strict();

const codingAttemptEntry = z
    .object({
        at: isoDate,
        status: z.string().min(1).max(40),
        passed: nonNegativeInt,
        total: nonNegativeInt,
    })
    .strict();

const codingAttempt = z
    .object({
        attempts: nonNegativeInt,
        bestPassed: nonNegativeInt,
        total: nonNegativeInt,
        lastStatus: z.string().min(1).max(40),
        lastAttemptAt: isoDate.optional(),
        history: z.array(codingAttemptEntry).max(10),
    })
    .strict();

const review = z
    .object({
        rating: z.enum(["again", "hard", "good", "easy"]),
        dueAt: z.number().finite(),
        intervalDays: z.number().int().positive(),
        repetitions: nonNegativeInt,
        easeFactor: z.number().finite(),
        updatedAt: isoDate,
    })
    .strict();

const mockRating = z
    .object({
        questionId: safeId,
        rating: z.number().int().min(1).max(4),
    })
    .strict();

const mockInterview = z
    .object({
        id: safeId,
        completedAt: isoDate,
        questionCount: nonNegativeInt,
        durationSeconds: nonNegativeInt,
        overallRating: z.number().int().min(0).max(4),
        trackIds: z.array(safeId),
        questionIds: z.array(safeId),
        ratings: z.array(mockRating),
    })
    .strict();

const studySpaceDataSchema = z
    .object({
        schemaVersion: z.literal(2),
        updatedAt: isoDate,
        progress: z
            .object({
                lessons: z.record(safeId, lessonProgress),
                quizzes: z.record(safeId, quizProgress),
                interview: z.record(safeId, interviewProgress),
            })
            .strict(),
        notes: z.record(safeId, note),
        bookmarks: z.array(safeId),
        codingAttempts: z.record(safeId, codingAttempt),
        reviewSchedule: z.record(safeId, review),
        mockInterviewHistory: z.array(mockInterview).max(10),
        preferences: z
            .object({
                theme: z.enum(["light", "dark"]),
                editorFontSize: z.number().min(10).max(28),
            })
            .strict(),
    })
    .strict()
    .superRefine((value, context) => {
        const byteLength = Buffer.byteLength(JSON.stringify(value), "utf8");
        if (byteLength > MAX_SNAPSHOT_BYTES) {
            context.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Study Space snapshot exceeds the 2 MiB size limit",
            });
        }
    });

const unsafeKeys = new Set(["__proto__", "constructor", "prototype"]);
function findUnsafeKey(value, path = []) {
    if (!value || typeof value !== "object") return null;
    for (const key of Object.keys(value)) {
        if (unsafeKeys.has(key)) return [...path, key];
        const found = findUnsafeKey(value[key], [...path, key]);
        if (found) return found;
    }
    return null;
}

export const studySpaceData = z.preprocess((input, context) => {
    const unsafePath = findUnsafeKey(input);
    if (unsafePath) {
        context.addIssue({ code: z.ZodIssueCode.custom, path: unsafePath, message: "Unsafe object key" });
    }
    return input;
}, studySpaceDataSchema);

export const studySpaceBody = z
    .object({
        schema_version: z.literal(2),
        data: studySpaceData,
    })
    .strict();
