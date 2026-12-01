import { useState } from "react";
import { Link } from "react-router-dom";
import StatusBanner from "../components/ui/StatusBanner";
import { useStudySpace } from "../context/StudySpaceContext";
import { getLessonById } from "../data/courses/index";
import { PYTHON_FUNDAMENTALS_COURSE } from "../data/courses/pythonFundamentals";

export default function StudySpace() {
    const {
        studySpace,
        storageWarning,
        upsertNote,
        removeNote,
        toggleSavedBookmark,
        exportBackup,
        importBackup,
    } = useStudySpace();

    const [importMode, setImportMode] = useState("merge");
    const [backupStatus, setBackupStatus] = useState(null);
    const [editingNoteId, setEditingNoteId] = useState(null);
    const [editingContent, setEditingContent] = useState("");

    const lessons = PYTHON_FUNDAMENTALS_COURSE.lessons;
    const quizzes = PYTHON_FUNDAMENTALS_COURSE.quizzes;
    const completedLessons = lessons.filter((l) => studySpace.progress.lessons[l.id]?.completed).length;
    const completedQuizzes = quizzes.filter((q) => Boolean(studySpace.progress.quizzes[q.id])).length;
    const progressPct = Math.round((completedLessons / lessons.length) * 100);

    const nextLesson = lessons.find((l) => !studySpace.progress.lessons[l.id]?.completed) || lessons[0];
    const noteEntries = Object.entries(studySpace.notes);

    const handleExport = () => {
        const payload = exportBackup();
        const json = JSON.stringify(payload, null, 2);
        const blob = new Blob([json], { type: "application/json" });
        const datePart = new Date().toISOString().slice(0, 10);
        const filename = `code-n-learn-backup-${datePart}.json`;

        if (typeof URL?.createObjectURL === "function") {
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = filename;
            document.body.appendChild(anchor);
            anchor.click();
            document.body.removeChild(anchor);
            URL.revokeObjectURL(url);
        }

        setBackupStatus({
            variant: "success",
            text: `Exported Study Space backup (${filename}).`,
        });
    };

    const readUploadedText = (file) => {
        if (typeof file.text === "function") {
            return file.text();
        }
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ""));
            reader.onerror = () => reject(new Error("Failed to read uploaded file."));
            reader.readAsText(file);
        });
    };

    const handleFileImport = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            const text = await readUploadedText(file);
            importBackup(text, { mode: importMode });
            setBackupStatus({
                variant: "success",
                text: `Study Space restored (${importMode === "merge" ? "merged with" : "replaced"} existing local data).`,
            });
        } catch (err) {
            setBackupStatus({
                variant: "error",
                text: err?.message || "Failed to import backup file.",
            });
        } finally {
            e.target.value = "";
        }
    };

    return (
        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-gray-900">My Study Space</h1>
                <p className="text-gray-600 mt-1">
                    Track your progress, manage lesson notes and bookmarks, and export or restore local study backups.
                </p>
            </header>

            {storageWarning && (
                <StatusBanner variant="warning" title="Storage Notice">
                    {storageWarning}
                </StatusBanner>
            )}

            {/* Course Progress */}
            <section className="bg-white rounded-xl shadow-md p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900">
                            {PYTHON_FUNDAMENTALS_COURSE.title}
                        </h2>
                        <p className="text-sm text-gray-600">
                            {completedLessons}/{lessons.length} lessons completed • {completedQuizzes}/{quizzes.length} quizzes attempted
                        </p>
                    </div>
                    <Link
                        to={`/python/${nextLesson.slug}`}
                        className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
                    >
                        {completedLessons === lessons.length ? "Review Course" : `Continue: ${nextLesson.title}`}
                    </Link>
                </div>

                <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden mb-5">
                    <div
                        className="bg-green-600 h-full transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {lessons.map((lesson) => {
                        const done = Boolean(studySpace.progress.lessons[lesson.id]?.completed);
                        const quiz = quizzes.find((q) => q.lessonId === lesson.id);
                        const quizRecord = quiz ? studySpace.progress.quizzes[quiz.id] : null;

                        return (
                            <div
                                key={lesson.id}
                                className="border border-gray-200 rounded-lg p-3.5 flex flex-col justify-between gap-2"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <Link
                                        to={`/python/${lesson.slug}`}
                                        className="font-medium text-gray-900 hover:text-blue-600 text-sm"
                                    >
                                        {lesson.title}
                                    </Link>
                                    <span
                                        className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${
                                            done ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
                                        }`}
                                    >
                                        {done ? "Done" : "Pending"}
                                    </span>
                                </div>
                                {quiz && (
                                    <div className="text-xs text-gray-600 flex items-center justify-between">
                                        <Link to={`/python/${quiz.slug}`} className="underline hover:text-blue-600">
                                            Quiz
                                        </Link>
                                        <span>
                                            {quizRecord
                                                ? `Best: ${quizRecord.bestScore}/${quizRecord.total}`
                                                : "Not taken"}
                                        </span>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Bookmarks & Notes */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">
                        Bookmarks ({studySpace.bookmarks.length})
                    </h2>
                    {studySpace.bookmarks.length === 0 ? (
                        <p className="text-sm text-gray-500">
                            No bookmarks saved yet. Open any Python lesson and click Bookmark to pin it here.
                        </p>
                    ) : (
                        <ul className="space-y-3">
                            {studySpace.bookmarks.map((itemId) => {
                                const lesson = getLessonById(itemId);
                                return (
                                    <li
                                        key={itemId}
                                        className="flex items-center justify-between gap-3 border border-gray-200 rounded-lg p-3"
                                    >
                                        {lesson ? (
                                            <Link
                                                to={`/python/${lesson.slug}`}
                                                className="font-medium text-blue-600 hover:underline text-sm"
                                            >
                                                {lesson.title}
                                            </Link>
                                        ) : (
                                            <span className="text-sm text-gray-700">{itemId}</span>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => toggleSavedBookmark(itemId)}
                                            className="text-xs text-red-600 hover:underline"
                                        >
                                            Remove
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>

                <section className="bg-white rounded-xl shadow-md p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">
                        Personal Notes ({noteEntries.length})
                    </h2>
                    {noteEntries.length === 0 ? (
                        <p className="text-sm text-gray-500">
                            No study notes saved yet. Add notes directly inside any lesson page.
                        </p>
                    ) : (
                        <ul className="space-y-3">
                            {noteEntries.map(([itemId, note]) => {
                                const lesson = getLessonById(itemId);
                                const isEditing = editingNoteId === itemId;
                                return (
                                    <li key={itemId} className="border border-gray-200 rounded-lg p-3 space-y-2">
                                        <div className="flex items-center justify-between gap-2">
                                            {lesson ? (
                                                <Link
                                                    to={`/python/${lesson.slug}`}
                                                    className="font-medium text-blue-600 hover:underline text-sm"
                                                >
                                                    {lesson.title}
                                                </Link>
                                            ) : (
                                                <span className="text-sm font-medium text-gray-800">{itemId}</span>
                                            )}
                                            <div className="flex gap-2 text-xs">
                                                {!isEditing && (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setEditingNoteId(itemId);
                                                            setEditingContent(note.content);
                                                        }}
                                                        className="text-blue-600 hover:underline"
                                                    >
                                                        Edit
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => removeNote(itemId)}
                                                    className="text-red-600 hover:underline"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>

                                        {isEditing ? (
                                            <div className="space-y-2">
                                                <textarea
                                                    aria-label={`Edit note for ${lesson?.title || itemId}`}
                                                    value={editingContent}
                                                    onChange={(e) => setEditingContent(e.target.value)}
                                                    rows={3}
                                                    className="w-full p-2 border border-gray-300 rounded text-sm"
                                                />
                                                <div className="flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            upsertNote(itemId, editingContent);
                                                            setEditingNoteId(null);
                                                        }}
                                                        className="px-3 py-1 bg-gray-800 text-white text-xs rounded"
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setEditingNoteId(null)}
                                                        className="px-3 py-1 border border-gray-300 text-xs rounded"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <p className="text-sm text-gray-700 whitespace-pre-wrap">{note.content}</p>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>
            </div>

            {/* Backup & Restore */}
            <section className="bg-white rounded-xl shadow-md p-6 space-y-4">
                <div>
                    <h2 className="text-xl font-semibold text-gray-900">Backup & Restore (JSON)</h2>
                    <p className="text-sm text-gray-600 mt-1">
                        Export your local progress, notes, and bookmarks as a versioned JSON file (`cnl:v1`), or restore from a previous backup (max 2 MB).
                    </p>
                </div>

                {backupStatus && (
                    <StatusBanner variant={backupStatus.variant}>{backupStatus.text}</StatusBanner>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <button
                        type="button"
                        onClick={handleExport}
                        className="px-5 py-2.5 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition"
                    >
                        Export Study Backup (.json)
                    </button>

                    <div className="flex flex-wrap items-center gap-4 text-sm">
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input
                                type="radio"
                                name="import-mode"
                                value="merge"
                                checked={importMode === "merge"}
                                onChange={() => setImportMode("merge")}
                            />
                            <span>Merge</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                            <input
                                type="radio"
                                name="import-mode"
                                value="replace"
                                checked={importMode === "replace"}
                                onChange={() => setImportMode("replace")}
                            />
                            <span>Replace</span>
                        </label>

                        <label
                            htmlFor="study-import-file"
                            className="px-4 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
                        >
                            Import Backup (.json)
                            <input
                                id="study-import-file"
                                type="file"
                                accept=".json,application/json"
                                onChange={handleFileImport}
                                className="sr-only"
                            />
                        </label>
                    </div>
                </div>
            </section>
        </main>
    );
}
