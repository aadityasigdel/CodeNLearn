import { Link } from "react-router-dom";
import Button from "./components/ui/Button";
import Card from "./components/ui/Card";
import Container from "./components/ui/Container";
import SiteFooter from "./components/layout/SiteFooter";
import { PYTHON_FUNDAMENTALS_COURSE } from "./data/courses/pythonFundamentals";
import { PRACTICE_LANGUAGES, practiceChallenges } from "./data/practice/index";

const STEPS = [
    { title: "Read a short lesson", body: "Each Python lesson lists its objectives, shows code examples and ends with a quiz." },
    { title: "Write the code yourself", body: "Practice challenges open an editor in the page. Your code runs in a separate browser worker, not on a server." },
    { title: "Run the tests", body: "Every challenge ships visible tests, with hints and an explanation when you are stuck." },
];

export default function Landing() {
    const stats = [
        { value: PYTHON_FUNDAMENTALS_COURSE.lessons.length, label: "Python lessons" },
        { value: practiceChallenges.length, label: "practice challenges" },
        { value: PRACTICE_LANGUAGES.length, label: "languages to practice in" },
    ];

    return (
        <div className="min-h-screen bg-paper text-ink">
            <a href="#main-content" className="skip-link">
                Skip to content
            </a>

            <header className="border-b border-line">
                <Container className="flex h-16 items-center justify-between">
                    <span className="font-display text-xl font-bold">Code N Learn</span>
                    <nav aria-label="Account" className="flex items-center gap-2">
                        <Button as={Link} to="/login" variant="ghost">
                            Login
                        </Button>
                        <Button as={Link} to="/signup" variant="secondary">
                            Sign Up
                        </Button>
                    </nav>
                </Container>
            </header>

            <main id="main-content" tabIndex={-1} className="focus:outline-none">
                <Container className="grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2">
                    <div className="space-y-6">
                        <h1 className="text-display">First, solve the problem. Then, write the code.</h1>
                        <p className="max-w-prose text-lg text-muted">
                            Short Python lessons, then coding challenges in JavaScript, Python and TypeScript that you run
                            right in the browser.
                        </p>
                        <div className="flex flex-wrap gap-3">
                            <Button as={Link} to="/python" size="lg">
                                Start the Python course
                            </Button>
                            <Button as={Link} to="/practice" size="lg" variant="secondary">
                                Try a challenge
                            </Button>
                        </div>
                    </div>

                    <Card as="figure" className="overflow-hidden p-0" aria-label="Example challenge">
                        <figcaption className="border-b border-line bg-sunken px-4 py-2 font-mono text-xs text-muted">
                            Example challenge: is_even
                        </figcaption>
                        <pre className="overflow-x-auto p-4 font-mono text-sm leading-relaxed">
                            <code>{`def is_even(n):
    return n % 2 == 0 and n > 0`}</code>
                        </pre>
                        <ul className="space-y-1 border-t border-line p-4 font-mono text-sm">
                            <li className="text-ok">Passed: is_even(4) returns True</li>
                            <li className="text-ok">Passed: is_even(7) returns False</li>
                            <li className="text-danger">Failed: is_even(0), expected True, got False</li>
                        </ul>
                    </Card>
                </Container>

                <section aria-label="What is inside" className="border-y border-line bg-sunken">
                    <Container as="dl" className="grid gap-6 py-8 sm:grid-cols-3">
                        {stats.map((item) => (
                            <div key={item.label}>
                                <dt className="text-sm text-muted">{item.label}</dt>
                                <dd className="font-display text-4xl font-bold">{item.value}</dd>
                            </div>
                        ))}
                    </Container>
                </section>

                <Container as="section" className="py-14 sm:py-20" aria-labelledby="how-it-works">
                    <h2 id="how-it-works" className="text-title">
                        How it works
                    </h2>
                    <ol className="mt-8 grid gap-8 md:grid-cols-3">
                        {STEPS.map((step, index) => (
                            <li key={step.title} className="border-t-2 border-ink pt-4">
                                <span className="font-mono text-sm text-accent">0{index + 1}</span>
                                <h3 className="mt-1 text-xl font-semibold">{step.title}</h3>
                                <p className="mt-2 text-muted">{step.body}</p>
                            </li>
                        ))}
                    </ol>
                    <p className="mt-10 text-sm text-muted">
                        Progress, notes and bookmarks are saved in your browser. No account is needed to learn.
                    </p>
                </Container>
            </main>

            <SiteFooter />
        </div>
    );
}
