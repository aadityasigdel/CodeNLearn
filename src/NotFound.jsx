import { Link } from "react-router-dom";
import Button from "./components/ui/Button";
import Container from "./components/ui/Container";

export default function NotFound() {
    return (
        <main>
            <Container className="flex justify-center py-16">
                <div className="w-full max-w-lg text-center">
                    <p className="mb-2 font-mono text-sm uppercase tracking-wide text-accent">404</p>
                    <h1 className="text-title mb-3">Page Not Found</h1>
                    <p className="mb-6 text-muted">The route you requested does not exist or has been moved.</p>
                    <div className="flex flex-col justify-center gap-3 sm:flex-row">
                        <Button as={Link} to="/home">
                            Go to Home
                        </Button>
                        <Button as={Link} to="/python" variant="secondary">
                            Python Lessons
                        </Button>
                        <Button as={Link} to="/" variant="secondary">
                            Landing Page
                        </Button>
                    </div>
                </div>
            </Container>
        </main>
    );
}
