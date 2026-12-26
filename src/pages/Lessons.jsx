import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import CourseSidebar from "../components/learning/CourseSidebar";
import LessonRenderer from "../components/learning/LessonRenderer";
import QuizRunner from "../components/learning/QuizRunner";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Container from "../components/ui/Container";
import TextField from "../components/ui/TextField";
import { useStudySpace } from "../context/StudySpaceContext";
import { COURSES, getCourseBySlug, getLessonBySlug, getQuizBySlug } from "../data/courses/index";
import NotFound from "../NotFound";

export default function Lessons() {
    const { courseSlug, slug } = useParams();

    if (courseSlug) {
        return <CourseView courseSlug={courseSlug} slug={slug} />;
    }

    return <LessonsCatalog />;
}

const COURSE_META = {
    "python-fundamentals": { category: "Core & AI/ML", tags: ["Python Basics", "AI / ML", "Backend"] },
    javascript: { category: "Frontend & Web", tags: ["Frontend", "Web", "Frameworks"] },
    typescript: { category: "Frontend & Web", tags: ["Frontend", "Type Safety", "Frameworks"] },
    sql: { category: "Backend & Data", tags: ["Backend", "Databases", "Data"] },
    csharp: { category: "Backend & Data", tags: ["Backend", ".NET", "Enterprise"] },
    cpp: { category: "Systems & Scripting", tags: ["Systems", "Memory", "Performance"] },
    lua: { category: "Systems & Scripting", tags: ["Scripting", "Game Dev"] },
};

const CATEGORIES = ["All", "Core & AI/ML", "Frontend & Web", "Backend & Data", "Systems & Scripting"];

function LessonsCatalog() {
    const { studySpace } = useStudySpace();
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");

    const filteredCourses = useMemo(() => {
        const term = search.trim().toLowerCase();
        return COURSES.filter((course) => {
            const meta = COURSE_META[course.id];
            if (category !== "All" && meta?.category !== category) return false;
            if (!term) return true;
            return [course.language, course.title, course.description, course.badge, ...(meta?.tags || [])]
                .filter(Boolean)
                .join(" ")
                .toLowerCase()
                .includes(term);
        });
    }, [search, category]);

    const totalLessonsAll = useMemo(
        () => COURSES.reduce((sum, course) => sum + course.lessons.length, 0),
        [],
    );
    const totalCompletedAll = useMemo(
        () =>
            COURSES.reduce(
                (sum, course) =>
                    sum +
                    course.lessons.filter((lesson) => studySpace.progress.lessons[lesson.id]?.completed).length,
                0,
            ),
        [studySpace],
    );

    return (
        <Container as="main" className="space-y-8 py-8">
            <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
                <div>
                    <p className="font-mono text-xs uppercase tracking-wide text-accent">
                        Multi-Language Curriculum
                    </p>
                    <h1 className="text-title mt-1">Programming Lessons</h1>
                    <p className="mt-2 max-w-prose text-muted">
                        Pick a language below to browse its lessons, code examples, and knowledge quizzes. Total progress:{" "}
                        <span className="font-mono font-medium text-ink">
                            {totalCompletedAll}/{totalLessonsAll} lessons completed
                        </span>
                        .
                    </p>
                </div>

                <div className="w-full sm:w-72">
                    <TextField
                        id="lessons-language-filter"
                        label="Filter languages"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search Python, JS, C#, Lua, C++..."
                    />
                </div>
            </header>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Course categories">
                {CATEGORIES.map((cat) => (
                    <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                            category === cat
                                ? "border-ink bg-ink text-paper"
                                : "border-line bg-raised text-muted hover:bg-sunken hover:text-ink"
                        }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {filteredCourses.length === 0 ? (
                <Card className="p-8 text-center">
                    <h2 className="text-xl font-semibold">No matching language tracks</h2>
                    <p className="mt-2 text-sm text-muted">Clear the search filter to browse all {COURSES.length} languages.</p>
                    <Button variant="secondary" className="mt-4" onClick={() => setSearch("")}>
                        Show All Languages
                    </Button>
                </Card>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredCourses.map((course) => {
                        const completed = course.lessons.filter(
                            (lesson) => studySpace.progress.lessons[lesson.id]?.completed,
                        ).length;
                        const total = course.lessons.length;
                        const pct = Math.round((completed / Math.max(1, total)) * 100);
                        const coursePath = `/lessons/${course.slug || course.id}`;
                        const meta = COURSE_META[course.id];

                        return (
                            <Card key={course.id} className="flex flex-col justify-between p-6">
                                <div>
                                    <div className="mb-3 flex items-center justify-between gap-2">
                                        <span className="rounded-control bg-ink px-2.5 py-1 font-mono text-xs font-bold text-paper">
                                            {course.badge || course.language}
                                        </span>
                                        <span className="font-mono text-xs text-muted">
                                            {total} lessons · {course.quizzes.length} quizzes
                                        </span>
                                    </div>
                                    <h2 className="text-xl font-semibold">{course.language || course.title}</h2>
                                    <p className="mt-1 text-xs font-medium text-accent">{course.title}</p>
                                    <p className="mt-2 text-sm text-muted">{course.description}</p>
                                    {meta?.tags?.length ? (
                                        <div className="mt-3 flex flex-wrap gap-1.5">
                                            {meta.tags.map((tag) => (
                                                <span
                                                    key={tag}
                                                    className="rounded-full bg-sunken px-2 py-0.5 font-mono text-[11px] text-muted"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    ) : null}
                                </div>

                                <div className="mt-6 space-y-3 border-t border-line pt-4">
                                    <div>
                                        <div className="mb-1 flex justify-between text-xs text-muted">
                                            <span>
                                                {completed} of {total} complete
                                            </span>
                                            <span>{pct}%</span>
                                        </div>
                                        <div
                                            role="progressbar"
                                            aria-label={`${course.language || course.title} progress`}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                            aria-valuenow={pct}
                                            className="h-2 overflow-hidden rounded-full bg-sunken"
                                        >
                                            <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${pct}%` }} />
                                        </div>
                                    </div>

                                    <Button as={Link} to={coursePath} className="w-full">
                                        {completed > 0 ? `Continue ${course.language || course.title}` : `View ${course.language || course.title} Lessons`}
                                    </Button>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}
        </Container>
    );
}

// eslint-disable-next-line react/prop-types
function CourseView({ courseSlug, slug }) {
    const course = getCourseBySlug(courseSlug);
    const { studySpace } = useStudySpace();

    if (!course) {
        return <NotFound />;
    }

    const basePath = `/lessons/${course.slug || course.id}`;

    if (slug) {
        const lesson = getLessonBySlug(slug, course.id);
        if (lesson) {
            return (
                <div className="flex min-h-screen flex-col bg-paper md:flex-row">
                    <CourseSidebar course={course} basePath={basePath} />
                    <main className="flex min-w-0 flex-1 flex-col">
                        <LessonRenderer lesson={lesson} basePath={basePath} />
                    </main>
                </div>
            );
        }

        const quiz = getQuizBySlug(slug, course.id);
        if (quiz) {
            return (
                <div className="flex min-h-screen flex-col bg-paper md:flex-row">
                    <CourseSidebar course={course} basePath={basePath} />
                    <main className="flex min-w-0 flex-1 flex-col">
                        <QuizRunner quiz={quiz} basePath={basePath} />
                    </main>
                </div>
            );
        }

        return <NotFound />;
    }

    const quizByLessonId = new Map(course.quizzes.map((quiz) => [quiz.lessonId, quiz]));
    const nextLesson =
        course.lessons.find((lesson) => !studySpace.progress.lessons[lesson.id]?.completed) || course.lessons[0];

    return (
        <div className="flex min-h-screen flex-col bg-paper md:flex-row">
            <CourseSidebar course={course} basePath={basePath} />
            <main className="flex-1 p-4 sm:p-8">
                <div className="mx-auto max-w-4xl space-y-6">
                    <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
                        <div>
                            <Link to="/lessons" className="text-xs font-medium text-accent hover:underline">
                                ← Back to All Languages
                            </Link>
                            <div className="mt-2 flex items-center gap-3">
                                <span className="rounded-control bg-ink px-2.5 py-1 font-mono text-xs font-bold text-paper">
                                    {course.badge || course.language}
                                </span>
                                <h1 className="text-title">{course.title}</h1>
                            </div>
                            <p className="mt-2 max-w-prose text-muted">{course.description}</p>
                        </div>

                        {nextLesson && (
                            <Button as={Link} to={`${basePath}/${nextLesson.slug}`}>
                                {course.lessons.some((l) => studySpace.progress.lessons[l.id]?.completed)
                                    ? `Continue: ${nextLesson.title}`
                                    : "Start First Lesson"}
                            </Button>
                        )}
                    </header>

                    <section aria-labelledby="course-lessons-heading" className="space-y-4">
                        <h2 id="course-lessons-heading" className="text-xl font-semibold">
                            Lessons in {course.language || course.title} ({course.lessons.length})
                        </h2>
                        <ol className="space-y-4">
                            {course.lessons.map((lesson, index) => {
                                const done = Boolean(studySpace.progress.lessons[lesson.id]?.completed);
                                const quiz = quizByLessonId.get(lesson.id);
                                const quizRecord = quiz ? studySpace.progress.quizzes[quiz.id] : null;

                                return (
                                    <li key={lesson.id}>
                                        <Card className="p-5">
                                            <div className="flex flex-wrap items-start justify-between gap-4">
                                                <div className="space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="font-mono text-xs text-muted">
                                                            Lesson {index + 1} · ~{lesson.estimatedMinutes} min
                                                        </span>
                                                        {done && (
                                                            <span className="rounded-full bg-ok/15 px-2.5 py-0.5 font-mono text-xs font-medium text-ok">
                                                                Completed
                                                            </span>
                                                        )}
                                                        {quizRecord && (
                                                            <span className="rounded-full bg-sunken px-2.5 py-0.5 font-mono text-xs text-muted">
                                                                Quiz: {quizRecord.bestScore}/{quizRecord.total}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <h3 className="text-lg font-semibold">{lesson.title}</h3>
                                                    {lesson.objectives?.[0] && (
                                                        <p className="text-sm text-muted">{lesson.objectives[0]}</p>
                                                    )}
                                                </div>

                                                <div className="flex flex-wrap gap-2">
                                                    <Button as={Link} to={`${basePath}/${lesson.slug}`} size="sm">
                                                        {done ? "Review Lesson" : "Open Lesson"}
                                                    </Button>
                                                    {quiz && (
                                                        <Button as={Link} to={`${basePath}/${quiz.slug}`} variant="secondary" size="sm">
                                                            Quiz ({quiz.questions.length} Qs)
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        </Card>
                                    </li>
                                );
                            })}
                        </ol>
                    </section>
                </div>
            </main>
        </div>
    );
}
