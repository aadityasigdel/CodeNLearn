/**
 * Versioned local-first persistence adapter (cnl:v1:*) with schema validation
 * and safe JSON export/import.
 */

export const STORAGE_KEY = "cnl:v1:study-space";
export const CORRUPT_BACKUP_KEY = "cnl:v1:corrupt-backup";
export const APP_ID = "code-n-learn";
export const CURRENT_SCHEMA_VERSION = 1;
export const MAX_IMPORT_BYTES = 2 * 1024 * 1024; // 2 MB per SEC-004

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
    const trimmed = typeof content === "string" ? content.trim() : "";
    const { data } = loadStudySpace(storageOverride);
    const nextNotes = { ...data.notes };
    if (!trimmed) {
        delete nextNotes[itemId];
    } else {
        nextNotes[itemId] = {
            content: trimmed,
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
