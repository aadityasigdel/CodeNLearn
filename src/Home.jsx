import { Link } from "react-router-dom";
import pythonimg from "./assets/pythonimg.jpeg";
import Button from "./components/ui/Button";
import Card from "./components/ui/Card";
import Container from "./components/ui/Container";
import { useStudySpace } from "./context/StudySpaceContext";
import { PYTHON_FUNDAMENTALS_COURSE } from "./data/courses/pythonFundamentals";
import { selectNextStudyAction } from "./services/learningJourney";

const SHORTCUTS = [
    { to: "/practice", title: "Coding practice", body: "Solve challenges in JavaScript, Python or TypeScript and run the tests in your browser." },
    { to: "/study", title: "Study Space", body: "Your bookmarks, notes and lesson progress, saved on this device." },
    { to: "/lessons", title: "All programming lessons", body: "Explore structured lessons and quizzes across Python, JavaScript, C#, Lua, C++, TypeScript, and SQL." },
];

export default function Home() {
    const { studySpace } = useStudySpace();

    const lessons = PYTHON_FUNDAMENTALS_COURSE.lessons;
    const completedCount = lessons.filter((l) => studySpace.progress.lessons[l.id]?.completed).length;
    const nextLesson = lessons.find((l) => !studySpace.progress.lessons[l.id]?.completed) || lessons[0];
    const nextAction = selectNextStudyAction(studySpace);
    const progressPct = Math.round((completedCount / lessons.length) * 100);
    const started = completedCount > 0 && completedCount < lessons.length;

    return (
        <main>
            <Container className="py-12 sm:py-16">
                <h1 className="text-display max-w-3xl">Master Coding with Code N Learn</h1>
                <p className="mt-4 max-w-prose text-lg text-muted">
                    Learn a concept, write the code, run the tests. Pick up where you left off below.
                </p>
            </Container>

            <Container as="section" aria-labelledby="continue-heading" className="pb-12">
                <Card className="grid gap-6 p-0 md:grid-cols-[1fr_1.2fr]">
                    <img
                        src={pythonimg}
                        alt=""
                        loading="lazy"
                        className="h-48 w-full rounded-t-card object-cover md:h-full md:rounded-l-card md:rounded-tr-none"
                    />
                    <div className="space-y-4 p-6">
                        <p className="font-mono text-xs uppercase tracking-wide text-muted">Beginner course</p>
                        <h2 id="continue-heading" className="text-title">
                            {started ? "Continue Python Fundamentals" : "Python Fundamentals"}
                        </h2>
                        <p className="text-muted">
                            Next up: <span className="text-ink">{nextLesson.title}</span>
                        </p>

                        <div>
                            <div className="mb-1 flex justify-between text-sm text-muted">
                                <span>
                                    {completedCount} of {lessons.length} lessons complete
                                </span>
                                <span>{progressPct}%</span>
                            </div>
                            <div
                                role="progressbar"
                                aria-label="Python course progress"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={progressPct}
                                className="h-2 overflow-hidden rounded-full bg-sunken"
                            >
                                <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${progressPct}%` }} />
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Button as={Link} to={`/python/${nextLesson.slug}`}>
                                {started ? "Continue Python" : "Start Learning Python"}
                            </Button>
                            <Button as={Link} to="/study" variant="secondary">
                                Study Space
                            </Button>
                        </div>
                    </div>
                </Card>
            </Container>

            {nextAction && (
                <Container as="section" aria-labelledby="next-action-heading" className="pb-12">
                    <Card className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 id="next-action-heading" className="text-lg font-semibold">
                                Next study action
                            </h2>
                            <p className="mt-1 text-sm text-muted">{nextAction.reason}</p>
                        </div>
                        <Link
                            to={nextAction.href}
                            className="shrink-0 rounded-control font-medium text-accent underline underline-offset-2 hover:text-accent-strong"
                        >
                            {nextAction.title}
                        </Link>
                    </Card>
                </Container>
            )}

            <Container as="section" aria-labelledby="shortcuts-heading" className="pb-16">
                <h2 id="shortcuts-heading" className="text-title">
                    Where to next
                </h2>
                <ul className="mt-6 grid gap-4 md:grid-cols-3">
                    {SHORTCUTS.map((item) => (
                        <li key={item.to}>
                            <Link
                                to={item.to}
                                className="block h-full rounded-card border border-line bg-raised p-5 transition-colors hover:bg-sunken"
                            >
                                <h3 className="text-lg font-semibold">{item.title}</h3>
                                <p className="mt-2 text-sm text-muted">{item.body}</p>
                            </Link>
                        </li>
                    ))}
                </ul>
            </Container>

            <footer className="border-t border-line py-6 text-sm text-muted">
                <Container>Code N Learn, an academic project.</Container>
            </footer>
        </main>
    );
}
