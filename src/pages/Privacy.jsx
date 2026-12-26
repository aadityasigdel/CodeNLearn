import Container from "../components/ui/Container";

export default function Privacy() {
    return (
        <Container as="main" className="max-w-3xl space-y-6 py-10">
            <header>
                <h1 className="text-title">Privacy Policy</h1>
                <p className="mt-1 text-sm text-muted">Last updated: December 2026</p>
            </header>

            <section className="space-y-2 text-sm leading-relaxed text-ink">
                <h2 className="text-lg font-semibold">1. Local-First Study Data</h2>
                <p className="text-muted">
                    Lessons, quizzes, coding practice attempts, notes, and bookmarks are stored locally in your
                    browser&apos;s <code className="font-mono">localStorage</code> under the <code className="font-mono">cnl:v1</code>{" "}
                    namespace. You can export or clear this data anytime from My Study Space.
                </p>
            </section>

            <section className="space-y-2 text-sm leading-relaxed text-ink">
                <h2 className="text-lg font-semibold">2. Optional Cloud Account</h2>
                <p className="text-muted">
                    If you connect a backend server and create an account, your username, email, hashed password,
                    profile details, and opted-in Study Space backups are stored on that server. Profile images
                    uploaded through Edit Profile are hosted on Cloudinary.
                </p>
            </section>

            <section className="space-y-2 text-sm leading-relaxed text-ink">
                <h2 className="text-lg font-semibold">3. Browser Code Execution</h2>
                <p className="text-muted">
                    JavaScript, Python (Pyodide), and TypeScript practice code runs inside your browser&apos;s Web
                    Workers and is not sent to external grading servers unless you explicitly submit a challenge.
                </p>
            </section>
        </Container>
    );
}
