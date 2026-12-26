import { Link } from "react-router-dom";
import Button from "./components/ui/Button";
import Card from "./components/ui/Card";
import Container from "./components/ui/Container";
import { useAuth } from "./context/AuthContext";
import { useStudySpace } from "./context/StudySpaceContext";
import { COURSES, getCourseBasePath } from "./data/courses";
import { PYTHON_FUNDAMENTALS_COURSE } from "./data/courses/pythonFundamentals";
import { INTERVIEW_TRACKS } from "./data/interviews";
import { PRACTICE_LANGUAGES, practiceChallenges } from "./data/practice";
import { calculateInterviewReadiness } from "./services/interviewInsights";
import { selectNextStudyAction } from "./services/learningJourney";

export default function Home() {
    const { studySpace } = useStudySpace();
    const { user, isBackendConnected } = useAuth();

    const pyLessons = PYTHON_FUNDAMENTALS_COURSE.lessons;
    const pyCompleted = pyLessons.filter((l) => studySpace.progress.lessons[l.id]?.completed).length;
    const pyNextLesson = pyLessons.find((l) => !studySpace.progress.lessons[l.id]?.completed) || pyLessons[0];
    const pyPct = Math.round((pyCompleted / pyLessons.length) * 100);
    const pyStarted = pyCompleted > 0 && pyCompleted < pyLessons.length;

    const allLessons = COURSES.flatMap((course) => course.lessons);
    const totalLessonsCompleted = allLessons.filter((l) => studySpace.progress.lessons[l.id]?.completed).length;
    const challengesPassed = practiceChallenges.filter(
        (c) => studySpace.codingAttempts?.[c.id]?.lastStatus === "passed",
    ).length;

    const readiness = calculateInterviewReadiness(INTERVIEW_TRACKS, studySpace);
    const avgReadiness =
        readiness.length > 0
            ? Math.round(readiness.reduce((sum, item) => sum + item.score, 0) / readiness.length)
            : 0;

    const nextAction = selectNextStudyAction(studySpace);

    return (
        <main className="pb-16">
            {/* Hero Dashboard Header */}
            <section className="border-b border-line bg-sunken/50">
                <Container className="py-10 sm:py-12">
                    <div className="flex flex-wrap items-end justify-between gap-6">
                        <div className="space-y-3">
                            <p className="font-mono text-xs uppercase tracking-wider text-accent">
                                {user ? `Welcome back, ${user.username}` : "Interactive Learning Workspace"}
                            </p>
                            <h1 className="text-display max-w-3xl">Master Coding with Code N Learn</h1>
                            <p className="max-w-2xl text-base text-muted sm:text-lg">
                                Learn across {COURSES.length} languages, run browser-isolated coding challenges, and prepare
                                for technical interviews with 24 study guides.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Button as={Link} to="/lessons" size="lg">
                                Browse Lessons
                            </Button>
                            <Button as={Link} to="/practice" size="lg" variant="secondary">
                                Open Practice IDE
                            </Button>
                        </div>
                    </div>

                    {/* Live Overview Metrics */}
                    <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatTile
                            label="Lessons Completed"
                            value={`${totalLessonsCompleted} / ${allLessons.length}`}
                            detail={`${COURSES.length} language tracks`}
                            to="/lessons"
                        />
                        <StatTile
                            label="Practice Solved"
                            value={`${challengesPassed} / ${practiceChallenges.length}`}
                            detail={`${PRACTICE_LANGUAGES.length} browser runtimes`}
                            to="/practice"
                        />
                        <StatTile
                            label="Interview Readiness"
                            value={`${avgReadiness}%`}
                            detail={`${INTERVIEW_TRACKS.length} tracks · 24 PDFs`}
                            to="/interview"
                        />
                        <StatTile
                            label="Account Status"
                            value={user ? `${user.score ?? 0} pts` : isBackendConnected ? "Sign in" : "Local Study"}
                            detail={user ? "Verified leaderboard score" : "Bookmarks & notes on device"}
                            to={user ? "/profile" : "/study"}
                        />
                    </dl>
                </Container>
            </section>

            <Container className="mt-10 space-y-10">
                {/* Recommended Next Action */}
                {nextAction && (
                    <section aria-labelledby="next-action-heading">
                        <Card className="flex flex-col gap-4 border-l-4 border-l-accent p-6 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="font-mono text-xs uppercase tracking-wide text-accent">Recommended</p>
                                <h2 id="next-action-heading" className="mt-1 text-xl font-semibold">
                                    Next study action
                                </h2>
                                <p className="mt-1 text-sm text-muted">{nextAction.reason}</p>
                            </div>
                            <Button as={Link} to={nextAction.href} className="shrink-0">
                                {nextAction.title}
                            </Button>
                        </Card>
                    </section>
                )}

                {/* Featured Track + Quick Access */}
                <section aria-labelledby="continue-heading" className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
                    <Card className="flex flex-col justify-between space-y-5 p-6">
                        <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                                <span className="rounded-control bg-ink px-2.5 py-1 font-mono text-xs font-bold text-paper">
                                    PY
                                </span>
                                <span className="font-mono text-xs text-muted">
                                    {pyCompleted} / {pyLessons.length} complete ({pyPct}%)
                                </span>
                            </div>
                            <h2 id="continue-heading" className="text-title">
                                {pyStarted ? "Continue Python Fundamentals" : "Python Fundamentals"}
                            </h2>
                            <p className="text-sm text-muted">
                                Next up: <span className="font-medium text-ink">{pyNextLesson.title}</span>
                            </p>
                            <div
                                role="progressbar"
                                aria-label="Python course progress"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={pyPct}
                                className="h-2 overflow-hidden rounded-full bg-sunken"
                            >
                                <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${pyPct}%` }} />
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3 pt-2">
                            <Button as={Link} to={`/python/${pyNextLesson.slug}`}>
                                {pyStarted ? "Continue Python" : "Start Learning Python"}
                            </Button>
                            <Button as={Link} to="/study" variant="secondary">
                                Study Space
                            </Button>
                        </div>
                    </Card>

                    <Card className="flex flex-col justify-between space-y-4 p-6">
                        <div>
                            <h2 className="text-xl font-semibold">Language Tracks</h2>
                            <p className="mt-1 text-sm text-muted">
                                Jump straight into any language curriculum.
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
                            {COURSES.map((course) => (
                                <Link
                                    key={course.id}
                                    to={getCourseBasePath(course)}
                                    className="flex items-center justify-between rounded-control border border-line bg-sunken/40 px-3 py-2 text-sm font-medium transition-colors hover:bg-sunken"
                                >
                                    <span>{course.language}</span>
                                    <span className="font-mono text-xs text-muted">{course.lessons.length}</span>
                                </Link>
                            ))}
                        </div>
                        <Button as={Link} to="/lessons" variant="secondary" className="w-full">
                            View All {COURSES.length} Languages
                        </Button>
                    </Card>
                </section>

                {/* Core Modules */}
                <section aria-labelledby="shortcuts-heading">
                    <h2 id="shortcuts-heading" className="text-title mb-4">
                        Platform Modules
                    </h2>
                    <div className="grid gap-4 md:grid-cols-3">
                        <ModuleCard
                            title="Coding Practice IDE"
                            body={`Solve ${practiceChallenges.length} interactive challenges in JavaScript, Python, and TypeScript with instant visible tests.`}
                            to="/practice"
                            cta="Open Practice"
                        />
                        <ModuleCard
                            title="Interview Academy"
                            body="9 technical interview tracks, spaced-repetition recall, timed mock interviews, and 24 downloadable PDFs."
                            to="/interview"
                            cta="Prepare Now"
                        />
                        <ModuleCard
                            title="Study Space"
                            body="Review bookmarks, personal lesson notes, JSON backups, and optional cloud synchronization."
                            to="/study"
                            cta="Open Study Space"
                        />
                    </div>
                </section>
            </Container>
        </main>
    );
}

// eslint-disable-next-line react/prop-types
function StatTile({ label, value, detail, to }) {
    return (
        <Link
            to={to}
            className="block rounded-card border border-line bg-raised p-4 transition-colors hover:bg-sunken/60"
        >
            <dt className="font-mono text-xs uppercase tracking-wide text-muted">{label}</dt>
            <dd className="mt-1 font-display text-2xl font-bold">{value}</dd>
            <dd className="mt-0.5 text-xs text-muted">{detail}</dd>
        </Link>
    );
}

// eslint-disable-next-line react/prop-types
function ModuleCard({ title, body, to, cta }) {
    return (
        <Card className="flex flex-col justify-between p-5">
            <div>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-muted">{body}</p>
            </div>
            <Link to={to} className="mt-4 inline-block text-sm font-medium text-accent hover:underline">
                {cta} →
            </Link>
        </Card>
    );
}
