import { useState } from "react";
import { Link } from "react-router-dom";
import BackendConnectionCard from "../components/BackendConnectionCard";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Container from "../components/ui/Container";
import StatusBanner from "../components/ui/StatusBanner";
import TextArea from "../components/ui/TextArea";
import { useAuth } from "../context/AuthContext";
import { useStudySpace } from "../context/StudySpaceContext";
import { isBackendConfigured } from "../services/apiConfig";
import { getLessonById, getLessonUrl, getQuizById } from "../data/courses/index";
import { findInterviewQuestion } from "../data/interviews/index";
import { practiceChallenges } from "../data/practice/index";
import { PYTHON_FUNDAMENTALS_COURSE } from "../data/courses/pythonFundamentals";
import LearningTopicLinks from "../components/learning/LearningTopicLinks";
import { getTopicEvidence } from "../services/learningJourney";

const textLink = "font-medium text-accent underline underline-offset-2 hover:text-accent-strong";

function getChallengeTitle(challengeId) {
    return practiceChallenges.find((challenge) => challenge.id === challengeId)?.title || challengeId;
}

function getQuestionPrompt(questionId) {
    return findInterviewQuestion(questionId)?.question.prompt || questionId;
}

export default function StudySpace() {
    const {
        studySpace,
        storageWarning,
        upsertNote,
        removeNote,
        toggleSavedBookmark,
        exportBackup,
        importBackup,
        cloudSync,
        enableCloudSync,
        resolveCloudSync,
        syncNow,
        deferCloudSyncConflict,
        disableCloudSync,
    } = useStudySpace();
    const { user, loading: authLoading } = useAuth();

    const [importMode, setImportMode] = useState("merge");
    const [backupStatus, setBackupStatus] = useState(null);
    const [editingNoteId, setEditingNoteId] = useState(null);
    const [editingContent, setEditingContent] = useState("");
    const [confirmCloudDelete, setConfirmCloudDelete] = useState(false);

    const lessons = PYTHON_FUNDAMENTALS_COURSE.lessons;
    const quizzes = PYTHON_FUNDAMENTALS_COURSE.quizzes;
    const completedLessons = lessons.filter((l) => studySpace.progress.lessons[l.id]?.completed).length;
    const completedQuizzes = quizzes.filter((q) => Boolean(studySpace.progress.quizzes[q.id])).length;
    const progressPct = Math.round((completedLessons / lessons.length) * 100);

    const nextLesson = lessons.find((l) => !studySpace.progress.lessons[l.id]?.completed) || lessons[0];
    const noteEntries = Object.entries(studySpace.notes);
    const topicEvidence = getTopicEvidence(studySpace);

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
        <Container as="main" className="space-y-8 py-8">
            <header>
                <h1 className="text-title">My Study Space</h1>
                <p className="mt-1 max-w-prose text-muted">
                    Track your progress, manage lesson notes and bookmarks, and export or restore local study backups.
                </p>
            </header>

            {storageWarning && (
                <StatusBanner variant="warning" title="Storage Notice">
                    {storageWarning}
                </StatusBanner>
            )}

            {/* Course Progress */}
            <Card as="section">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-semibold">{PYTHON_FUNDAMENTALS_COURSE.title}</h2>
                        <p className="text-sm text-muted">
                            {completedLessons}/{lessons.length} lessons completed • {completedQuizzes}/{quizzes.length} quizzes attempted
                        </p>
                    </div>
                    <Button as={Link} to={`/python/${nextLesson.slug}`}>
                        {completedLessons === lessons.length ? "Review Course" : `Continue: ${nextLesson.title}`}
                    </Button>
                </div>

                <div
                    role="progressbar"
                    aria-label="Python course progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progressPct}
                    className="mb-5 h-2 overflow-hidden rounded-full bg-sunken"
                >
                    <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${progressPct}%` }} />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {lessons.map((lesson) => {
                        const done = Boolean(studySpace.progress.lessons[lesson.id]?.completed);
                        const quiz = quizzes.find((q) => q.lessonId === lesson.id);
                        const quizRecord = quiz ? studySpace.progress.quizzes[quiz.id] : null;

                        return (
                            <div
                                key={lesson.id}
                                className="flex flex-col justify-between gap-2 rounded-control border border-line p-3.5"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <Link to={`/python/${lesson.slug}`} className="text-sm font-medium hover:text-accent">
                                        {lesson.title}
                                    </Link>
                                    <span
                                        className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${
                                            done ? "bg-ok/10 text-ok" : "bg-sunken text-muted"
                                        }`}
                                    >
                                        {done ? "Done" : "Pending"}
                                    </span>
                                </div>
                                {quiz && (
                                    <div className="flex items-center justify-between text-xs text-muted">
                                        <Link to={`/python/${quiz.slug}`} className="underline hover:text-accent">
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
            </Card>

            <Card as="section" aria-labelledby="topic-evidence-heading" className="space-y-5">
                <div>
                    <h2 id="topic-evidence-heading" className="text-xl font-semibold">Topic evidence</h2>
                    <p className="mt-1 text-sm text-muted">
                        Review your lesson, practice, and recall activity separately for each mapped topic.
                    </p>
                </div>

                {topicEvidence.length === 0 ? (
                    <p className="text-sm text-muted">No mapped topic evidence is available yet.</p>
                ) : (
                    <div className="grid gap-4 lg:grid-cols-2">
                        {topicEvidence.map((topic) => (
                            <article key={topic.topicId} className="space-y-4 rounded-control border border-line p-4">
                                <h3 className="text-lg font-semibold">{topic.title}</h3>

                                <section aria-labelledby={`${topic.topicId}-learned`}>
                                    <h4 id={`${topic.topicId}-learned`} className="text-sm font-semibold">Learned</h4>
                                    <ul className="mt-2 space-y-1 text-sm text-muted">
                                        {topic.learned.lessons.map((lesson) => (
                                            <li key={lesson.id}>
                                                {getLessonById(lesson.id)?.title || lesson.id}: {lesson.completed ? "Completed" : "Not completed"}
                                            </li>
                                        ))}
                                        {topic.learned.quizzes.map((quiz) => (
                                            <li key={quiz.id}>
                                                {getQuizById(quiz.id)?.title || quiz.id}:{" "}
                                                {quiz.bestScorePercent === null
                                                    ? "No score recorded"
                                                    : `Best score ${Math.round(quiz.bestScorePercent)}%`}
                                            </li>
                                        ))}
                                    </ul>
                                </section>

                                <section aria-labelledby={`${topic.topicId}-practiced`}>
                                    <h4 id={`${topic.topicId}-practiced`} className="text-sm font-semibold">Practiced</h4>
                                    <ul className="mt-2 space-y-1 text-sm text-muted">
                                        {topic.practiced.map((attempt) => (
                                            <li key={attempt.challengeId}>
                                                {getChallengeTitle(attempt.challengeId)}:{" "}
                                                {attempt.attemptCount === 0
                                                    ? "Not attempted"
                                                    : `${attempt.attemptCount} ${attempt.attemptCount === 1 ? "attempt" : "attempts"}; latest ${
                                                          attempt.latestPassed !== null && attempt.latestTotal !== null
                                                              ? `${attempt.latestPassed} of ${attempt.latestTotal} visible tests passed`
                                                              : attempt.latestStatus || "outcome recorded"
                                                      }${
                                                          attempt.bestPassed !== null && attempt.bestTotal !== null
                                                              ? `; best ${attempt.bestPassed} of ${attempt.bestTotal} visible tests passed`
                                                              : ""
                                                      }`}
                                            </li>
                                        ))}
                                    </ul>
                                </section>

                                <section aria-labelledby={`${topic.topicId}-recalled`}>
                                    <h4 id={`${topic.topicId}-recalled`} className="text-sm font-semibold">Recalled</h4>
                                    <ul className="mt-2 space-y-1 text-sm text-muted">
                                        {topic.recalled.map((review) => (
                                            <li key={review.questionId}>
                                                {getQuestionPrompt(review.questionId)}:{" "}
                                                {review.lastRating
                                                    ? `Last rating: ${review.lastRating[0].toUpperCase()}${review.lastRating.slice(1)}`
                                                    : "Not reviewed"}
                                                {review.dueAt !== null && `; due ${new Date(review.dueAt).toLocaleDateString()}`}
                                            </li>
                                        ))}
                                    </ul>
                                </section>

                                <LearningTopicLinks topicId={topic.topicId} />
                            </article>
                        ))}
                    </div>
                )}
            </Card>

            {/* Bookmarks & Notes */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card as="section">
                    <h2 className="mb-4 text-xl font-semibold">Bookmarks ({studySpace.bookmarks.length})</h2>
                    {studySpace.bookmarks.length === 0 ? (
                        <p className="text-sm text-muted">
                            No bookmarks saved yet. Open any Python lesson and click Bookmark to pin it here.
                        </p>
                    ) : (
                        <ul className="space-y-3">
                            {studySpace.bookmarks.map((itemId) => {
                                const lesson = getLessonById(itemId);
                                return (
                                    <li
                                        key={itemId}
                                        className="flex items-center justify-between gap-3 rounded-control border border-line p-3"
                                    >
                                        {lesson ? (
                                            <Link to={getLessonUrl(lesson)} className={`${textLink} text-sm`}>
                                                {lesson.title}
                                            </Link>
                                        ) : (
                                            <span className="text-sm">{itemId}</span>
                                        )}
                                        <Button size="sm" variant="ghost" onClick={() => toggleSavedBookmark(itemId)}>
                                            Remove
                                        </Button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </Card>

                <Card as="section">
                    <h2 className="mb-4 text-xl font-semibold">Personal Notes ({noteEntries.length})</h2>
                    {noteEntries.length === 0 ? (
                        <p className="text-sm text-muted">
                            No study notes saved yet. Add notes directly inside any lesson page.
                        </p>
                    ) : (
                        <ul className="space-y-3">
                            {noteEntries.map(([itemId, note]) => {
                                const lesson = getLessonById(itemId);
                                const isEditing = editingNoteId === itemId;
                                return (
                                    <li key={itemId} className="space-y-2 rounded-control border border-line p-3">
                                        <div className="flex items-center justify-between gap-2">
                                            {lesson ? (
                                                <Link to={getLessonUrl(lesson)} className={`${textLink} text-sm`}>
                                                    {lesson.title}
                                                </Link>
                                            ) : (
                                                <span className="text-sm font-medium">{itemId}</span>
                                            )}
                                            <div className="flex gap-1">
                                                {!isEditing && (
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => {
                                                            setEditingNoteId(itemId);
                                                            setEditingContent(note.content);
                                                        }}
                                                    >
                                                        Edit
                                                    </Button>
                                                )}
                                                <Button size="sm" variant="ghost" onClick={() => removeNote(itemId)}>
                                                    Delete
                                                </Button>
                                            </div>
                                        </div>

                                        {isEditing ? (
                                            <div className="space-y-2">
                                                <TextArea
                                                    id={`edit-note-${itemId}`}
                                                    label={`Edit note for ${lesson?.title || itemId}`}
                                                    hideLabel
                                                    value={editingContent}
                                                    onChange={(e) => setEditingContent(e.target.value)}
                                                    rows={3}
                                                    controlClassName="p-2 text-sm"
                                                />
                                                <div className="flex gap-2">
                                                    <Button
                                                        size="sm"
                                                        onClick={() => {
                                                            upsertNote(itemId, editingContent);
                                                            setEditingNoteId(null);
                                                        }}
                                                    >
                                                        Save
                                                    </Button>
                                                    <Button size="sm" variant="secondary" onClick={() => setEditingNoteId(null)}>
                                                        Cancel
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <p className="whitespace-pre-wrap text-sm">{note.content}</p>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </Card>
            </div>

            <Card as="section" className="space-y-4">
                <div>
                    <h2 className="text-xl font-semibold">Optional Cloud Sync</h2>
                    <p className="mt-1 max-w-prose text-sm text-muted">
                        Keep this Study Space on your account across devices. Sync is off until you opt in; it includes
                        notes, progress, bookmarks, preferences, review schedules, and practice summaries, but never auth
                        tokens or submitted source code. The cloud copy is limited to 2 MB.
                    </p>
                </div>

                {authLoading ? (
                    <p role="status" className="text-sm text-muted">Checking account…</p>
                ) : !isBackendConfigured() ? (
                    <div className="space-y-3">
                        <StatusBanner variant="info">
                            Your local Study Space works on this device. Connect your Phase 7 backend server below to sign in and enable cross-device cloud sync.
                        </StatusBanner>
                        <BackendConnectionCard compact />
                    </div>
                ) : !user ? (
                    <div className="space-y-2">
                        <p className="text-sm text-muted">Sign in before choosing whether to upload your Study Space.</p>
                        <Button as={Link} to="/login">Sign in</Button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {cloudSync.status === "off" ? (
                            <Button onClick={enableCloudSync}>Enable cloud sync</Button>
                        ) : (
                            <p role="status" aria-live="polite" className="text-sm text-muted">
                                {cloudSync.status === "checking" && "Checking cloud snapshot…"}
                                {cloudSync.status === "syncing" && "Syncing Study Space…"}
                                {cloudSync.status === "synced" && "Cloud sync is on. Changes sync automatically."}
                                {cloudSync.status === "pending" && "Offline. Changes are saved on this device and will sync when you reconnect."}
                                {cloudSync.status === "paused" && "Sync is paused until you review the local and cloud copies."}
                                {cloudSync.status === "conflict" && "Choose how to resolve the local and cloud copies."}
                                {cloudSync.status === "error" && "Cloud sync needs attention."}
                            </p>
                        )}

                        {cloudSync.error && <StatusBanner variant="error">{cloudSync.error}</StatusBanner>}

                        {cloudSync.status === "conflict" && cloudSync.resolution && (
                            <div className="space-y-3 rounded-control border border-line p-4" aria-label="Resolve cloud sync">
                                <p className="text-sm">{cloudSync.resolution.reason}</p>
                                {cloudSync.resolution.remote && (
                                    <p className="text-xs text-muted">
                                        Cloud copy updated {new Date(cloudSync.resolution.remote.updated_at).toLocaleString()}.
                                    </p>
                                )}
                                <div className="flex flex-wrap gap-2">
                                    <Button onClick={() => resolveCloudSync("local")}>Use this device</Button>
                                    {cloudSync.resolution.remote && (
                                        <>
                                            <Button variant="secondary" onClick={() => resolveCloudSync("remote")}>
                                                Use cloud copy
                                            </Button>
                                            <Button variant="secondary" onClick={() => resolveCloudSync("merge")}>
                                                Merge copies
                                            </Button>
                                        </>
                                    )}
                                    <Button variant="ghost" onClick={deferCloudSyncConflict}>Decide later</Button>
                                </div>
                            </div>
                        )}

                        {cloudSync.enabled && cloudSync.status !== "conflict" && (
                            <div className="flex flex-wrap gap-2">
                                {(cloudSync.status === "error" || cloudSync.status === "paused" || cloudSync.status === "pending") && (
                                    <Button variant="secondary" onClick={syncNow}>Review / retry sync</Button>
                                )}
                                {cloudSync.status === "synced" && (
                                    <Button variant="secondary" onClick={syncNow}>Sync now</Button>
                                )}
                                {!confirmCloudDelete ? (
                                    <Button
                                        variant="ghost"
                                        onClick={() => setConfirmCloudDelete(true)}
                                        disabled={cloudSync.status === "syncing"}
                                    >
                                        Turn off and delete cloud copy
                                    </Button>
                                ) : (
                                    <div className="space-y-2">
                                        <p className="text-sm text-muted">
                                            This deletes your cloud copy. The Study Space saved on this device will remain.
                                        </p>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="danger"
                                                onClick={async () => {
                                                    await disableCloudSync();
                                                    setConfirmCloudDelete(false);
                                                }}
                                            >
                                                Delete cloud copy
                                            </Button>
                                            <Button variant="secondary" onClick={() => setConfirmCloudDelete(false)}>
                                                Keep syncing
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </Card>

            {/* Backup & Restore */}
            <Card as="section" className="space-y-4">
                <div>
                    <h2 className="text-xl font-semibold">Backup & Restore (JSON)</h2>
                    <p className="mt-1 text-sm text-muted">
                        Export your local progress, notes, and bookmarks as a versioned JSON file (`cnl:v1`), or restore from a previous backup (max 2 MB).
                    </p>
                </div>

                {backupStatus && <StatusBanner variant={backupStatus.variant}>{backupStatus.text}</StatusBanner>}

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <Button onClick={handleExport}>Export Study Backup (.json)</Button>

                    <div className="flex flex-wrap items-center gap-4 text-sm">
                        <label className="inline-flex cursor-pointer items-center gap-1.5">
                            <input
                                type="radio"
                                name="import-mode"
                                value="merge"
                                checked={importMode === "merge"}
                                onChange={() => setImportMode("merge")}
                                className="accent-accent"
                            />
                            <span>Merge</span>
                        </label>
                        <label className="inline-flex cursor-pointer items-center gap-1.5">
                            <input
                                type="radio"
                                name="import-mode"
                                value="replace"
                                checked={importMode === "replace"}
                                onChange={() => setImportMode("replace")}
                                className="accent-accent"
                            />
                            <span>Replace</span>
                        </label>

                        <label
                            htmlFor="study-import-file"
                            className="inline-flex min-h-11 cursor-pointer items-center rounded-control border border-line bg-raised px-4 font-medium transition-colors focus-within:ring-2 focus-within:ring-accent hover:bg-sunken"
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
            </Card>
        </Container>
    );
}
