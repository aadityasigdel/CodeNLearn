/**
 * Versioned local-first persistence adapter (cnl:v1:*) with schema validation
 * and safe JSON export/import.
 */

export const STORAGE_KEY = "cnl:v1:study-space";
export const CORRUPT_BACKUP_KEY = "cnl:v1:corrupt-backup";
export const APP_ID = "code-n-learn";
export const CURRENT_SCHEMA_VERSION = 2;
export const MAX_IMPORT_BYTES = 2 * 1024 * 1024; // 2 MB per SEC-004
const MAX_MOCK_INTERVIEW_HISTORY = 10;
const REVIEW_RATINGS = new Set(["again", "hard", "good", "easy"]);

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function isPlainObject(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Recursively clones plain JSON values while stripping prototype-pollution keys.
 */
function sanitizeValue(value) {
    if (Array.isArray(value)) {
        return value.map(sanitizeValue);
    }
    if (isPlainObject(value)) {
        const clean = {};
        for (const [key, val] of Object.entries(value)) {
            if (FORBIDDEN_KEYS.has(key)) continue;
            clean[key] = sanitizeValue(val);
        }
        return clean;
    }
    return value;
}

export function createDefaultStudySpace() {
    return {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        updatedAt: new Date().toISOString(),
        progress: {
            lessons: {},
            quizzes: {},
            interview: {},
        },
        notes: {},
        bookmarks: [],
        codingAttempts: {},
        reviewSchedule: {},
        mockInterviewHistory: [],
        preferences: {
            theme: "light",
            editorFontSize: 14,
        },
    };
}

function getStorage(storageOverride) {
    if (storageOverride) return storageOverride;
    if (typeof window !== "undefined" && window.localStorage) {
        return window.localStorage;
    }
    return null;
}

function validateAndNormalizeData(raw) {
    if (!isPlainObject(raw)) {
        throw new Error("Study Space payload must be a JSON object.");
    }
    const clean = sanitizeValue(raw);
    const defaults = createDefaultStudySpace();

    const progress = isPlainObject(clean.progress) ? clean.progress : {};
    const preferences = isPlainObject(clean.preferences) ? clean.preferences : {};
    const reviewSchedule = {};
    if (isPlainObject(clean.reviewSchedule)) {
        for (const [id, review] of Object.entries(clean.reviewSchedule)) {
            if (
                isPlainObject(review) &&
                REVIEW_RATINGS.has(review.rating) &&
                Number.isFinite(review.dueAt) &&
                Number.isInteger(review.intervalDays) &&
                review.intervalDays > 0 &&
                Number.isInteger(review.repetitions) &&
                review.repetitions >= 0 &&
                Number.isFinite(review.easeFactor) &&
                typeof review.updatedAt === "string"
            ) {
                reviewSchedule[id] = {
                    rating: review.rating,
                    dueAt: review.dueAt,
                    intervalDays: review.intervalDays,
                    repetitions: review.repetitions,
                    easeFactor: review.easeFactor,
                    updatedAt: review.updatedAt,
                };
            }
        }
    }
    const mockInterviewHistory = Array.isArray(clean.mockInterviewHistory)
        ? clean.mockInterviewHistory
              .filter(
                  (entry) =>
                      isPlainObject(entry) &&
                      typeof entry.id === "string" &&
                      typeof entry.completedAt === "string" &&
                      Number.isInteger(entry.questionCount) &&
                      entry.questionCount >= 0 &&
                      Number.isInteger(entry.durationSeconds) &&
                      entry.durationSeconds >= 0 &&
                      Number.isInteger(entry.overallRating) &&
                      entry.overallRating >= 0 &&
                      entry.overallRating <= 4 &&
                      Array.isArray(entry.trackIds) &&
                      Array.isArray(entry.questionIds) &&
                      Array.isArray(entry.ratings),
              )
              .slice(0, MAX_MOCK_INTERVIEW_HISTORY)
              .map((entry) => ({
                  id: entry.id,
                  completedAt: entry.completedAt,
                  questionCount: entry.questionCount,
                  durationSeconds: entry.durationSeconds,
                  overallRating: entry.overallRating,
                  trackIds: [...new Set(entry.trackIds.filter((id) => typeof id === "string"))],
                  questionIds: entry.questionIds.filter((id) => typeof id === "string"),
                  ratings: entry.ratings
                      .filter(
                          (rating) =>
                              isPlainObject(rating) &&
                              typeof rating.questionId === "string" &&
                              Number.isInteger(rating.rating) &&
                              rating.rating >= 1 &&
                              rating.rating <= 4,
                      )
                      .map(({ questionId, rating }) => ({ questionId, rating })),
              }))
        : [];

    return {
        schemaVersion: CURRENT_SCHEMA_VERSION,
        updatedAt: typeof clean.updatedAt === "string" ? clean.updatedAt : defaults.updatedAt,
        progress: {
            lessons: isPlainObject(progress.lessons) ? progress.lessons : {},
            quizzes: isPlainObject(progress.quizzes) ? progress.quizzes : {},
            interview: isPlainObject(progress.interview) ? progress.interview : {},
        },
        notes: isPlainObject(clean.notes) ? clean.notes : {},
        bookmarks: Array.isArray(clean.bookmarks)
            ? [...new Set(clean.bookmarks.filter((item) => typeof item === "string"))]
            : [],
        codingAttempts: isPlainObject(clean.codingAttempts) ? clean.codingAttempts : {},
        reviewSchedule,
        mockInterviewHistory,
        preferences: {
            theme: preferences.theme === "dark" ? "dark" : "light",
            editorFontSize:
                typeof preferences.editorFontSize === "number" &&
                preferences.editorFontSize >= 10 &&
                preferences.editorFontSize <= 28
                    ? preferences.editorFontSize
                    : defaults.preferences.editorFontSize,
        },
    };
}

export function migrateStudySpace(raw) {
    if (!isPlainObject(raw)) {
        throw new Error("Cannot migrate non-object Study Space state.");
    }
    if (
        raw.schemaVersion !== undefined &&
        (typeof raw.schemaVersion !== "number" ||
            !Number.isInteger(raw.schemaVersion) ||
            raw.schemaVersion < 1 ||
            raw.schemaVersion > CURRENT_SCHEMA_VERSION)
    ) {
        throw new Error(`Unsupported schemaVersion: ${String(raw.schemaVersion)}`);
    }
    return validateAndNormalizeData(raw);
}

export function loadStudySpace(storageOverride) {
    const store = getStorage(storageOverride);
    if (!store) {
        return { data: createDefaultStudySpace(), warning: null };
    }

    try {
        const rawText = store.getItem(STORAGE_KEY);
        if (!rawText) {
            const legacyCompleted = store.getItem("quizCompleted");
            const legacyScore = store.getItem("score");
            const initial = createDefaultStudySpace();
            if (legacyCompleted === "true") {
                const parsedScore = Number.parseInt(legacyScore ?? "0", 10);
                initial.progress.quizzes["quiz-py-01"] = {
                    bestScore: Number.isNaN(parsedScore) ? 0 : parsedScore,
                    total: 10,
                    lastAttemptAt: initial.updatedAt,
                };
            }
            return { data: initial, warning: null };
        }

        const parsed = JSON.parse(rawText);
        const migrated = migrateStudySpace(parsed);
        return { data: migrated, warning: null };
    } catch {
        try {
            const rawText = store.getItem(STORAGE_KEY);
            if (rawText) {
                store.setItem(CORRUPT_BACKUP_KEY, rawText);
            }
        } catch {
            // Ignore secondary storage errors in restricted browsing modes.
        }
        return {
            data: createDefaultStudySpace(),
            warning: "Saved local progress could not be parsed and was reset safely.",
        };
    }
}

export function saveStudySpace(nextData, storageOverride) {
    const store = getStorage(storageOverride);
    const normalized = validateAndNormalizeData({
        ...nextData,
        schemaVersion: CURRENT_SCHEMA_VERSION,
        updatedAt: new Date().toISOString(),
    });
    if (!store) return normalized;

    store.setItem(STORAGE_KEY, JSON.stringify(normalized));
    return normalized;
}

export function saveQuizProgress(quizId, { score, total }, storageOverride) {
    const { data } = loadStudySpace(storageOverride);
    const prev = data.progress.quizzes[quizId];
    const bestScore = prev && typeof prev.bestScore === "number" ? Math.max(prev.bestScore, score) : score;
    const next = {
        ...data,
        progress: {
            ...data.progress,
            quizzes: {
                ...data.progress.quizzes,
                [quizId]: {
                    bestScore,
                    lastScore: score,
                    total,
                    lastAttemptAt: new Date().toISOString(),
                },
            },
        },
    };
    return saveStudySpace(next, storageOverride);
}

export function clearQuizProgress(quizId, storageOverride) {
    const { data } = loadStudySpace(storageOverride);
    const remainingQuizzes = { ...data.progress.quizzes };
    delete remainingQuizzes[quizId];
    return saveStudySpace(
        {
            ...data,
            progress: {
                ...data.progress,
                quizzes: remainingQuizzes,
            },
        },
        storageOverride
    );
}

export function setLessonCompleted(lessonId, completed = true, storageOverride) {
    const { data } = loadStudySpace(storageOverride);
    const nextLessons = { ...data.progress.lessons };
    if (completed) {
        nextLessons[lessonId] = {
            completed: true,
            completedAt: new Date().toISOString(),
        };
    } else {
        delete nextLessons[lessonId];
    }
    return saveStudySpace(
        {
            ...data,
            progress: {
                ...data.progress,
                lessons: nextLessons,
            },
        },
        storageOverride
    );
}

export function saveNote(itemId, content, storageOverride) {
    const noteContent = typeof content === "string" ? content : "";
    const { data } = loadStudySpace(storageOverride);
    const nextNotes = { ...data.notes };
    if (!noteContent.trim()) {
        delete nextNotes[itemId];
    } else {
        nextNotes[itemId] = {
            content: noteContent,
            updatedAt: new Date().toISOString(),
        };
    }
    return saveStudySpace(
        {
            ...data,
            notes: nextNotes,
        },
        storageOverride
    );
}

export function deleteNote(itemId, storageOverride) {
    return saveNote(itemId, "", storageOverride);
}

export function toggleBookmark(itemId, storageOverride) {
    const { data } = loadStudySpace(storageOverride);
    const exists = data.bookmarks.includes(itemId);
    const nextBookmarks = exists
        ? data.bookmarks.filter((id) => id !== itemId)
        : [...data.bookmarks, itemId];
    return saveStudySpace(
        {
            ...data,
            bookmarks: nextBookmarks,
        },
        storageOverride
    );
}

const MAX_CODING_ATTEMPTS_KEPT = 10;

/**
 * Records one coding-practice attempt summary (status and test counts only, never source code)
 * under codingAttempts[challengeId], keeping the most recent attempts.
 */
export function saveCodingAttempt(challengeId, { status, passed, total }, storageOverride) {
    const { data } = loadStudySpace(storageOverride);
    const previous = isPlainObject(data.codingAttempts[challengeId]) ? data.codingAttempts[challengeId] : {};
    const history = Array.isArray(previous.history) ? previous.history : [];
    const at = new Date().toISOString();
    const safePassed = Number.isFinite(passed) ? passed : 0;
    const safeTotal = Number.isFinite(total) ? total : 0;
    const entry = { at, status: String(status), passed: safePassed, total: safeTotal };
    const next = {
        attempts: (typeof previous.attempts === "number" ? previous.attempts : 0) + 1,
        bestPassed: Math.max(typeof previous.bestPassed === "number" ? previous.bestPassed : 0, safePassed),
        total: safeTotal,
        lastStatus: String(status),
        lastAttemptAt: at,
        history: [entry, ...history].slice(0, MAX_CODING_ATTEMPTS_KEPT),
    };
    return saveStudySpace(
        {
            ...data,
            codingAttempts: { ...data.codingAttempts, [challengeId]: next },
        },
        storageOverride
    );
}

export function saveInterviewReviewRating(questionId, review, storageOverride) {
    const { data } = loadStudySpace(storageOverride);
    return saveStudySpace(
        {
            ...data,
            reviewSchedule: { ...data.reviewSchedule, [questionId]: review },
        },
        storageOverride,
    );
}

export function saveInterviewTrackProgress(trackId, progress, storageOverride) {
    const { data } = loadStudySpace(storageOverride);
    const existing = isPlainObject(data.progress.interview[trackId])
        ? data.progress.interview[trackId]
        : {};
    return saveStudySpace(
        {
            ...data,
            progress: {
                ...data.progress,
                interview: {
                    ...data.progress.interview,
                    [trackId]: { ...existing, ...progress },
                },
            },
        },
        storageOverride,
    );
}

export function saveMockInterview(summary, storageOverride) {
    const { data } = loadStudySpace(storageOverride);
    const history = data.mockInterviewHistory.filter((entry) => entry.id !== summary.id);
    return saveStudySpace(
        {
            ...data,
            mockInterviewHistory: [summary, ...history].slice(0, MAX_MOCK_INTERVIEW_HISTORY),
        },
        storageOverride,
    );
}

export function exportStudySpace(storageOverride) {
    const { data } = loadStudySpace(storageOverride);
    return {
        app: APP_ID,
        schemaVersion: CURRENT_SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        data,
    };
}

function mergeStudySpaces(current, incoming) {
    const mergedQuizzes = { ...current.progress.quizzes };
    for (const [id, entry] of Object.entries(incoming.progress.quizzes)) {
        const existing = mergedQuizzes[id];
        if (!existing || (entry?.bestScore ?? 0) >= (existing?.bestScore ?? 0)) {
            mergedQuizzes[id] = entry;
        }
    }
    const mergedReviewSchedule = { ...current.reviewSchedule };
    for (const [id, review] of Object.entries(incoming.reviewSchedule)) {
        const existing = mergedReviewSchedule[id];
        if (!existing || Date.parse(review.updatedAt) >= Date.parse(existing.updatedAt)) {
            mergedReviewSchedule[id] = review;
        }
    }

    return validateAndNormalizeData({
        schemaVersion: CURRENT_SCHEMA_VERSION,
        updatedAt: new Date().toISOString(),
        progress: {
            lessons: { ...current.progress.lessons, ...incoming.progress.lessons },
            quizzes: mergedQuizzes,
            interview: { ...current.progress.interview, ...incoming.progress.interview },
        },
        notes: { ...current.notes, ...incoming.notes },
        bookmarks: [...new Set([...current.bookmarks, ...incoming.bookmarks])],
        codingAttempts: { ...current.codingAttempts, ...incoming.codingAttempts },
        reviewSchedule: mergedReviewSchedule,
        mockInterviewHistory: [
            ...incoming.mockInterviewHistory,
            ...current.mockInterviewHistory.filter(
                (entry) => !incoming.mockInterviewHistory.some((incomingEntry) => incomingEntry.id === entry.id),
            ),
        ].slice(0, MAX_MOCK_INTERVIEW_HISTORY),
        preferences: { ...current.preferences, ...incoming.preferences },
    });
}

export function importStudySpace(rawInput, { mode = "replace", storageOverride } = {}) {
    let rawText = "";
    if (typeof rawInput === "string") {
        rawText = rawInput;
    } else if (isPlainObject(rawInput)) {
        rawText = JSON.stringify(rawInput);
    } else {
        throw new Error("Import payload must be a JSON string or object.");
    }

    const byteLength = new TextEncoder().encode(rawText).length;
    if (byteLength > MAX_IMPORT_BYTES) {
        throw new Error("Import file exceeds the 2 MB size limit.");
    }

    let parsed;
    try {
        parsed = JSON.parse(rawText);
    } catch {
        throw new Error("Import file is not valid JSON.");
    }

    if (!isPlainObject(parsed)) {
        throw new Error("Import backup must be a JSON object.");
    }
    if (parsed.app !== APP_ID) {
        throw new Error("Unrecognized backup application identifier.");
    }
    if (
        typeof parsed.schemaVersion !== "number" ||
        !Number.isInteger(parsed.schemaVersion) ||
        parsed.schemaVersion < 1 ||
        parsed.schemaVersion > CURRENT_SCHEMA_VERSION
    ) {
        throw new Error(`Unsupported backup schemaVersion: ${String(parsed.schemaVersion)}`);
    }
    if (!isPlainObject(parsed.data)) {
        throw new Error("Backup is missing a valid data object.");
    }
    if (
        !isPlainObject(parsed.data.progress) ||
        !isPlainObject(parsed.data.notes) ||
        !Array.isArray(parsed.data.bookmarks)
    ) {
        throw new Error("Backup data is missing required Study Space fields.");
    }

    const incoming = migrateStudySpace(parsed.data);
    if (mode === "merge") {
        const { data: current } = loadStudySpace(storageOverride);
        const merged = mergeStudySpaces(current, incoming);
        return saveStudySpace(merged, storageOverride);
    }
    return saveStudySpace(incoming, storageOverride);
}
