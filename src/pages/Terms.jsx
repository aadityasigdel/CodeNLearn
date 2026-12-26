import Container from "../components/ui/Container";

export default function Terms() {
    return (
        <Container as="main" className="max-w-3xl space-y-6 py-10">
            <header>
                <h1 className="text-title">Terms of Use</h1>
                <p className="mt-1 text-sm text-muted">Last updated: December 2026</p>
            </header>

            <section className="space-y-2 text-sm leading-relaxed text-ink">
                <h2 className="text-lg font-semibold">1. Educational Use</h2>
                <p className="text-muted">
                    Code N Learn is provided as an educational platform for learning programming, practicing coding
                    problems, and preparing for technical interviews.
                </p>
            </section>

            <section className="space-y-2 text-sm leading-relaxed text-ink">
                <h2 className="text-lg font-semibold">2. Acceptable Use</h2>
                <p className="text-muted">
                    Do not attempt to abuse connected backend APIs, forge leaderboard submissions, or upload unlawful
                    content. Accounts that violate these rules may be disabled by an administrator.
                </p>
            </section>

            <section className="space-y-2 text-sm leading-relaxed text-ink">
                <h2 className="text-lg font-semibold">3. No Warranty</h2>
                <p className="text-muted">
                    The platform is provided &ldquo;as is&rdquo; without warranties of any kind. Always keep your own
                    backups of important study notes using the Study Space export tool.
                </p>
            </section>
        </Container>
    );
}
