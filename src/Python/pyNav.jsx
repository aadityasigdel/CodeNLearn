import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useStudySpace } from "../context/StudySpaceContext";
import { PYTHON_FUNDAMENTALS_COURSE } from "../data/courses/pythonFundamentals";

const focusRing = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper";

export default function PyNav() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const { studySpace } = useStudySpace();
    const location = useLocation();

    const completedLessonsCount = PYTHON_FUNDAMENTALS_COURSE.lessons.filter(
        (lesson) => studySpace.progress.lessons[lesson.id]?.completed
    ).length;
    const totalLessons = PYTHON_FUNDAMENTALS_COURSE.lessons.length;
    const progressPct = Math.round((completedLessonsCount / totalLessons) * 100);

    const quizByLessonId = new Map(
        PYTHON_FUNDAMENTALS_COURSE.quizzes.map((quiz) => [quiz.lessonId, quiz])
    );

    return (
        <aside className="shrink-0 bg-ink text-paper md:w-72">
            <div className="flex items-center justify-between p-4 md:block md:p-6">
                <div>
                    <h2 className="text-xl font-bold">{PYTHON_FUNDAMENTALS_COURSE.title}</h2>
                    <p className="mt-1 text-xs text-paper/80">
                        {completedLessonsCount}/{totalLessons} lessons complete ({progressPct}%)
                    </p>
                    <div
                        role="progressbar"
                        aria-label="Python course progress"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={progressPct}
                        className="mt-2 h-2 w-full overflow-hidden rounded-full bg-paper/20"
                    >
                        <div
                            className="h-full bg-paper transition-[width] duration-300"
                            style={{ width: `${progressPct}%` }}
                        />
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => setMobileOpen((prev) => !prev)}
                    aria-expanded={mobileOpen}
                    aria-controls="python-lesson-sidebar"
                    aria-label={mobileOpen ? "Hide Python lessons menu" : "Show Python lessons menu"}
                    className={`min-h-11 rounded-control bg-paper/15 px-4 text-sm font-medium hover:bg-paper/25 md:hidden ${focusRing}`}
                >
                    {mobileOpen ? "Hide Menu" : "Lessons"}
                </button>
            </div>

            <nav
                id="python-lesson-sidebar"
                aria-label="Python curriculum"
                className={`${mobileOpen ? "block" : "hidden"} px-4 pb-6 md:block md:px-6`}
            >
                <ul className="space-y-1.5">
                    {PYTHON_FUNDAMENTALS_COURSE.lessons.map((lesson) => {
                        const lessonPath = `/python/${lesson.slug}`;
                        const isLessonActive = location.pathname === lessonPath;
                        const isLessonDone = Boolean(studySpace.progress.lessons[lesson.id]?.completed);
                        const quiz = quizByLessonId.get(lesson.id);
                        const quizPath = quiz ? `/python/${quiz.slug}` : null;
                        const isQuizActive = quizPath ? location.pathname === quizPath : false;
                        const quizRecord = quiz ? studySpace.progress.quizzes[quiz.id] : null;

                        return (
                            <li key={lesson.id} className="space-y-1">
                                <Link
                                    to={lessonPath}
                                    onClick={() => setMobileOpen(false)}
                                    aria-current={isLessonActive ? "page" : undefined}
                                    className={`flex min-h-11 items-center justify-between rounded-control px-3 py-2 text-sm transition-colors ${focusRing} ${
                                        isLessonActive
                                            ? "bg-paper font-semibold text-ink"
                                            : "text-paper hover:bg-paper/15"
                                    }`}
                                >
                                    <span className="truncate">{lesson.title}</span>
                                    {isLessonDone && (
                                        <span aria-label="Completed" className="ml-2 font-bold">
                                            ✓
                                        </span>
                                    )}
                                </Link>

                                {quiz && (
                                    <Link
                                        to={quizPath}
                                        onClick={() => setMobileOpen(false)}
                                        aria-current={isQuizActive ? "page" : undefined}
                                        className={`flex min-h-11 items-center justify-between rounded-control py-1.5 pl-6 pr-3 text-xs transition-colors ${focusRing} ${
                                            isQuizActive
                                                ? "bg-paper font-semibold text-ink"
                                                : "text-paper/80 hover:bg-paper/15"
                                        }`}
                                    >
                                        <span>Quiz ({quiz.questions.length} Qs)</span>
                                        {quizRecord && (
                                            <span className="font-medium">
                                                {quizRecord.bestScore}/{quizRecord.total}
                                            </span>
                                        )}
                                    </Link>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </aside>
    );
}
