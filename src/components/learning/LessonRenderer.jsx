import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useStudySpace } from "../../context/StudySpaceContext";
import { useToast } from "../../context/ToastContext";
import { getCourseById, getLessonById } from "../../data/courses/index";
import Button from "../ui/Button";
import Card from "../ui/Card";
import TextArea from "../ui/TextArea";
import CodeBlock from "./CodeBlock";
import LearningTopicLinks from "./LearningTopicLinks";

function isSafeExternalUrl(rawUrl) {
    try {
        const parsed = new URL(rawUrl);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
        return false;
    }
}

// eslint-disable-next-line react/prop-types
export default function LessonRenderer({ lesson, basePath = "/python" }) {
    // eslint-disable-next-line react/prop-types
    const { id: lessonId, courseId, title, estimatedMinutes, objectives, prerequisites, blocks, nextSlug, nextLabel } = lesson;
    const { studySpace, markLesson, upsertNote, removeNote, toggleSavedBookmark } = useStudySpace();
    const { showToast } = useToast();
    const [showHintMap, setShowHintMap] = useState({});
    const existingNote = studySpace.notes[lessonId]?.content || "";
    const [noteDraft, setNoteDraft] = useState(existingNote);
    const [noteStatus, setNoteStatus] = useState("");

    useEffect(() => {
        setNoteDraft(studySpace.notes[lessonId]?.content || "");
        setNoteStatus("");
        setShowHintMap({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [lessonId]);

    const isCompleted = Boolean(studySpace.progress.lessons[lessonId]?.completed);
    const isBookmarked = studySpace.bookmarks.includes(lessonId);

    const handleSaveNote = (e) => {
        e.preventDefault();
        upsertNote(lessonId, noteDraft);
        const msg = noteDraft.trim() ? "Note saved locally." : "Note cleared.";
        setNoteStatus(msg);
        showToast(msg, { variant: "success" });
    };

    const handleDeleteNote = () => {
        removeNote(lessonId);
        setNoteDraft("");
        setNoteStatus("Note deleted.");
        showToast("Note deleted.");
    };

    const course = getCourseById(courseId);

    return (
        <Card as="article" className="m-4 flex-1 sm:m-6 sm:p-8">
            {/* Lesson Header */}
            <header className="mb-6 border-b border-line pb-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-accent">
                            {course?.title || "Course"} • ~{estimatedMinutes} min
                        </p>
                        <h1 className="text-title text-ink">{title}</h1>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                toggleSavedBookmark(lessonId);
                                showToast(isBookmarked ? "Bookmark removed." : "Lesson bookmarked.", { variant: "success" });
                            }}
                            aria-pressed={isBookmarked}
                            className={`min-h-11 rounded-control border px-4 py-2 text-sm font-medium text-ink transition-colors ${
                                isBookmarked
                                    ? "border-warn bg-warn/10"
                                    : "border-line-strong bg-raised hover:bg-sunken"
                            }`}
                        >
                            {isBookmarked ? "Bookmarked" : "Bookmark"}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                markLesson(lessonId, !isCompleted);
                                showToast(isCompleted ? "Lesson marked incomplete." : "Lesson marked complete!", {
                                    variant: "success",
                                });
                            }}
                            aria-pressed={isCompleted}
                            className={`min-h-11 rounded-control px-4 py-2 text-sm font-medium text-paper transition-opacity hover:opacity-90 ${
                                isCompleted ? "bg-ok" : "bg-ink"
                            }`}
                        >
                            {isCompleted ? "Completed ✓" : "Mark Complete"}
                        </button>
                    </div>
                </div>

                {/* Learning Objectives */}
                <div className="mt-5 rounded-card border border-line bg-sunken p-4">
                    <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-ink">
                        Learning Objectives
                    </h2>
                    <ul className="list-disc space-y-1 pl-5 text-sm text-ink">
                        {/* eslint-disable-next-line react/prop-types */}
                        {objectives.map((obj, idx) => (
                            <li key={idx}>{obj}</li>
                        ))}
                    </ul>
                    {/* eslint-disable-next-line react/prop-types */}
                    {prerequisites.length > 0 && (
                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-2 text-xs text-ink">
                            <span className="font-semibold">Prerequisites:</span>
                            {/* eslint-disable-next-line react/prop-types */}
                            {prerequisites.map((prereqId) => {
                                const prereqLesson = getLessonById(prereqId);
                                if (!prereqLesson) return null;
                                return (
                                    <Link
                                        key={prereqId}
                                        to={`${basePath}/${prereqLesson.slug}`}
                                        className="rounded-control text-accent underline underline-offset-2 hover:text-accent-strong"
                                    >
                                        {prereqLesson.title}
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>
            </header>

            {/* Structured Content Blocks */}
            <div className="space-y-4">
                {/* eslint-disable-next-line react/prop-types */}
                {blocks.map((block, idx) => {
                    if (block.type === "heading") {
                        return (
                            <h2 key={idx} className="pt-4 text-2xl font-semibold text-ink">
                                {block.text}
                            </h2>
                        );
                    }
                    if (block.type === "paragraph") {
                        return (
                            <p key={idx} className="leading-relaxed text-ink">
                                {block.text}
                            </p>
                        );
                    }
                    if (block.type === "list") {
                        return (
                            <ul key={idx} className="list-disc space-y-2 pl-6 text-ink">
                                {block.items.map((item, itemIdx) => (
                                    <li key={itemIdx}>
                                        {item.label ? (
                                            <>
                                                <strong>{item.label}:</strong> {item.text}
                                            </>
                                        ) : (
                                            item.text
                                        )}
                                    </li>
                                ))}
                            </ul>
                        );
                    }
                    if (block.type === "code") {
                        return (
                            <CodeBlock
                                key={idx}
                                code={block.code}
                                language={block.language}
                                caption={block.caption}
                            />
                        );
                    }
                    if (block.type === "callout") {
                        const isTip = block.variant === "tip";
                        return (
                            <div
                                key={idx}
                                className={`rounded-control border-l-4 p-4 text-ink ${
                                    isTip ? "border-ok bg-ok/10" : "border-ink bg-sunken"
                                }`}
                            >
                                {block.title && <p className="text-sm font-semibold">{block.title}</p>}
                                <p className="mt-1 text-sm">{block.text}</p>
                            </div>
                        );
                    }
                    if (block.type === "link" && isSafeExternalUrl(block.href)) {
                        return (
                            <p key={idx} className="text-ink">
                                {block.prefix}{" "}
                                <a
                                    href={block.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="rounded-control text-accent underline underline-offset-2 hover:text-accent-strong"
                                >
                                    {block.label}
                                </a>
                            </p>
                        );
                    }
                    if (block.type === "exercise") {
                        const hintVisible = Boolean(showHintMap[idx]);
                        return (
                            <section
                                key={idx}
                                className="mt-6 rounded-card border border-line bg-sunken p-5"
                            >
                                <h2 className="mb-2 text-xl font-semibold text-ink">
                                    Practice Exercise
                                </h2>
                                <p className="mb-3 text-ink">{block.prompt}</p>
                                {block.hint && (
                                    <div>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowHintMap((prev) => ({
                                                    ...prev,
                                                    [idx]: !prev[idx],
                                                }))
                                            }
                                            aria-expanded={hintVisible}
                                            className="min-h-11 rounded-control text-sm font-medium text-accent underline underline-offset-2 hover:text-accent-strong"
                                        >
                                            {hintVisible ? "Hide Hint" : "Show Hint"}
                                        </button>
                                        {hintVisible && (
                                            <p className="mt-2 rounded-control border border-line bg-raised p-3 text-sm text-ink">
                                                {block.hint}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </section>
                        );
                    }
                    return null;
                })}
            </div>

            <LearningTopicLinks contentType="lesson" contentId={lessonId} />

            {/* Personal Study Notes */}
            <section className="mt-8 border-t border-line pt-6">
                <form onSubmit={handleSaveNote} className="space-y-3">
                    <TextArea
                        id={`lesson-note-${lessonId}`}
                        label="Personal Study Notes"
                        labelClassName="mb-2 block text-lg font-semibold text-ink"
                        controlClassName="p-3 text-sm"
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        rows={3}
                        placeholder="Write key takeaways or questions for this lesson..."
                    />
                    <div className="flex flex-wrap items-center gap-3">
                        <Button type="submit">Save Note</Button>
                        {existingNote && (
                            <button
                                type="button"
                                onClick={handleDeleteNote}
                                className="min-h-11 rounded-control border border-danger px-5 py-2 text-sm font-medium text-danger transition-colors hover:bg-danger/10"
                            >
                                Delete Note
                            </button>
                        )}
                        {noteStatus && (
                            <span role="status" className="text-sm font-medium text-ok">
                                {noteStatus}
                            </span>
                        )}
                    </div>
                </form>
            </section>

            {/* Next Step Action */}
            {nextSlug && (
                <div className="mt-8 flex justify-end border-t border-line pt-6">
                    <Button
                        as={Link}
                        to={`${basePath}/${nextSlug}`}
                        onClick={() => {
                            if (!isCompleted) markLesson(lessonId, true);
                        }}
                    >
                        {nextLabel || "Continue"}
                    </Button>
                </div>
            )}
        </Card>
    );
}
