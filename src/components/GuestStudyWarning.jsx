import { useEffect } from "react";
import { Link } from "react-router-dom";
import Button from "./ui/Button";
import Card from "./ui/Card";

// eslint-disable-next-line react/prop-types
export default function GuestStudyWarning({ onCancel }) {
    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === "Escape" && typeof onCancel === "function") {
                onCancel();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [onCancel]);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 px-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="guest-study-title"
            onClick={() => typeof onCancel === "function" && onCancel()}
        >
            <Card
                className="animate-page-enter w-full max-w-md space-y-4 border border-warn/40 p-6 text-left shadow-raised"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="space-y-1.5">
                    <p className="font-mono text-xs font-semibold uppercase tracking-wide text-warn">
                        Guest Mode Notice
                    </p>
                    <h2 id="guest-study-title" className="text-lg font-semibold text-ink">
                        Studying Without Signing In
                    </h2>
                    <p className="text-sm leading-relaxed text-muted">
                        Your data will not be stored to an account (local browser only) and you cannot compete on the
                        global leaderboard without logging in.
                    </p>
                </div>

                <div className="flex flex-wrap justify-end gap-2 pt-2">
                    {typeof onCancel === "function" && (
                        <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
                            Stay &amp; Sign In
                        </Button>
                    )}
                    <Button as={Link} to="/python" size="sm">
                        Continue Anyway to Python Lessons
                    </Button>
                </div>
            </Card>
        </div>
    );
}
