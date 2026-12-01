import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useStudySpace } from "../context/StudySpaceContext";
import { PYTHON_FUNDAMENTALS_COURSE } from "../data/courses/pythonFundamentals";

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
        <aside className="bg-gray-800 text-white md:w-72 shrink-0">
            <div className="p-4 md:p-6 flex items-center justify-between md:block">
                <div>
                    <h2 className="text-xl font-bold">{PYTHON_FUNDAMENTALS_COURSE.title}</h2>
                    <p className="text-xs text-gray-300 mt-1">
                        {completedLessonsCount}/{totalLessons} lessons complete ({progressPct}%)
                    </p>
                    <div className="w-full bg-gray-700 h-2 rounded-full mt-2 overflow-hidden">
                        <div
                            className="bg-green-400 h-full transition-all duration-300"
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
                    className="md:hidden px-3 py-1.5 rounded bg-gray-700 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                    {mobileOpen ? "Hide Menu" : "Lessons"}
                </button>
            </div>

            <nav
                id="python-lesson-sidebar"
                aria-label="Python curriculum"
                className={`${mobileOpen ? "block" : "hidden"} md:block px-4 pb-6 md:px-6`}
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
                                    className={`flex items-center justify-between py-2 px-3 rounded-md text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                                        isLessonActive
                                            ? "bg-blue-600 text-white font-semibold"
                                            : "hover:bg-gray-700 text-gray-100"
                                    }`}
                                >
                                    <span className="truncate">{lesson.title}</span>
                                    {isLessonDone && (
                                        <span aria-label="Completed" className="text-green-300 font-bold ml-2">
                                            ✓
                                        </span>
                                    )}
                                </Link>

                                {quiz && (
                                    <Link
                                        to={quizPath}
                                        onClick={() => setMobileOpen(false)}
                                        className={`flex items-center justify-between py-1.5 pl-6 pr-3 rounded-md text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                                            isQuizActive
                                                ? "bg-blue-500 text-white font-semibold"
                                                : "hover:bg-gray-700 text-gray-300"
                                        }`}
                                    >
                                        <span>Quiz ({quiz.questions.length} Qs)</span>
                                        {quizRecord && (
                                            <span className="text-green-300 font-medium">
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
