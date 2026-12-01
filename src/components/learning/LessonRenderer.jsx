import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useStudySpace } from "../../context/StudySpaceContext";
import { getLessonById } from "../../data/courses/index";
import CodeBlock from "./CodeBlock";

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
    const { id: lessonId, title, estimatedMinutes, objectives, prerequisites, blocks, nextSlug, nextLabel } = lesson;
    const { studySpace, markLesson, upsertNote, removeNote, toggleSavedBookmark } = useStudySpace();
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
        setNoteStatus(noteDraft.trim() ? "Note saved locally." : "Note cleared.");
    };

    const handleDeleteNote = () => {
        removeNote(lessonId);
        setNoteDraft("");
        setNoteStatus("Note deleted.");
    };

    return (
        <article className="flex-1 p-6 sm:p-8 bg-white shadow-lg rounded-lg m-4 sm:m-6">
            {/* Lesson Header */}
            <header className="border-b border-gray-200 pb-6 mb-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-blue-600 mb-1">
                            Python Fundamentals • ~{estimatedMinutes} min
                        </p>
                        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
                            {title}
                        </h1>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => toggleSavedBookmark(lessonId)}
                            aria-pressed={isBookmarked}
                            className={`px-3.5 py-2 rounded-md text-sm font-medium border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                                isBookmarked
                                    ? "bg-amber-50 border-amber-400 text-amber-900"
                                    : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                            }`}
                        >
                            {isBookmarked ? "Bookmarked" : "Bookmark"}
                        </button>
                        <button
                            type="button"
                            onClick={() => markLesson(lessonId, !isCompleted)}
                            aria-pressed={isCompleted}
                            className={`px-3.5 py-2 rounded-md text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 ${
                                isCompleted
                                    ? "bg-green-600 text-white hover:bg-green-700"
                                    : "bg-gray-900 text-white hover:bg-gray-800"
                            }`}
                        >
                            {isCompleted ? "Completed ✓" : "Mark Complete"}
                        </button>
                    </div>
                </div>

                {/* Learning Objectives */}
                <div className="mt-5 bg-blue-50 border border-blue-100 rounded-lg p-4">
                    <h2 className="text-sm font-semibold text-blue-900 uppercase tracking-wide mb-2">
                        Learning Objectives
                    </h2>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-blue-950">
                        {/* eslint-disable-next-line react/prop-types */}
                        {objectives.map((obj, idx) => (
                            <li key={idx}>{obj}</li>
                        ))}
                    </ul>
                    {/* eslint-disable-next-line react/prop-types */}
                    {prerequisites.length > 0 && (
                        <div className="mt-3 pt-2 border-t border-blue-200 text-xs text-blue-900 flex flex-wrap gap-2 items-center">
                            <span className="font-semibold">Prerequisites:</span>
                            {/* eslint-disable-next-line react/prop-types */}
                            {prerequisites.map((prereqId) => {
                                const prereqLesson = getLessonById(prereqId);
                                if (!prereqLesson) return null;
                                return (
                                    <Link
                                        key={prereqId}
                                        to={`${basePath}/${prereqLesson.slug}`}
                                        className="underline hover:text-blue-700"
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
                            <h2 key={idx} className="text-2xl font-semibold text-gray-800 pt-4">
                                {block.text}
                            </h2>
                        );
                    }
                    if (block.type === "paragraph") {
                        return (
                            <p key={idx} className="text-gray-700 leading-relaxed">
                                {block.text}
                            </p>
                        );
                    }
                    if (block.type === "list") {
                        return (
                            <ul key={idx} className="list-disc pl-6 text-gray-700 space-y-2">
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
                                className={`border-l-4 p-4 rounded ${
                                    isTip
                                        ? "bg-emerald-50 border-emerald-500 text-emerald-950"
                                        : "bg-sky-50 border-sky-500 text-sky-950"
                                }`}
                            >
                                {block.title && <p className="font-semibold text-sm">{block.title}</p>}
                                <p className="text-sm mt-1">{block.text}</p>
                            </div>
                        );
                    }
                    if (block.type === "link" && isSafeExternalUrl(block.href)) {
                        return (
                            <p key={idx} className="text-gray-700">
                                {block.prefix}{" "}
                                <a
                                    href={block.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 underline hover:text-blue-800"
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
                                className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-5"
                            >
                                <h2 className="text-xl font-semibold text-gray-800 mb-2">
                                    Practice Exercise
                                </h2>
                                <p className="text-gray-700 mb-3">{block.prompt}</p>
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
                                            className="text-sm font-medium text-blue-600 hover:underline"
                                        >
                                            {hintVisible ? "Hide Hint" : "Show Hint"}
                                        </button>
                                        {hintVisible && (
                                            <p className="mt-2 text-sm text-gray-700 bg-white border border-gray-200 rounded p-3">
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

            {/* Personal Study Notes */}
            <section className="mt-8 pt-6 border-t border-gray-200">
                <form onSubmit={handleSaveNote} className="space-y-3">
                    <label
                        htmlFor={`lesson-note-${lessonId}`}
                        className="block text-lg font-semibold text-gray-800"
                    >
                        Personal Study Notes
                    </label>
                    <textarea
                        id={`lesson-note-${lessonId}`}
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        rows={3}
                        placeholder="Write key takeaways or questions for this lesson..."
                        className="w-full p-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="submit"
                            className="px-4 py-2 bg-gray-800 text-white text-sm font-medium rounded-md hover:bg-gray-900 transition"
                        >
                            Save Note
                        </button>
                        {existingNote && (
                            <button
                                type="button"
                                onClick={handleDeleteNote}
                                className="px-4 py-2 border border-red-300 text-red-700 text-sm font-medium rounded-md hover:bg-red-50 transition"
                            >
                                Delete Note
                            </button>
                        )}
                        {noteStatus && (
                            <span role="status" className="text-sm text-green-700 font-medium">
                                {noteStatus}
                            </span>
                        )}
                    </div>
                </form>
            </section>

            {/* Next Step Action */}
            {nextSlug && (
                <div className="mt-8 pt-6 border-t border-gray-200 flex justify-end">
                    <Link
                        to={`${basePath}/${nextSlug}`}
                        onClick={() => {
                            if (!isCompleted) markLesson(lessonId, true);
                        }}
                        className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition"
                    >
                        {nextLabel || "Continue"}
                    </Link>
                </div>
            )}
        </article>
    );
}
