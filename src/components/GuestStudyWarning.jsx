import { Link } from "react-router-dom";
import Button from "./ui/Button";
import StatusBanner from "./ui/StatusBanner";

// eslint-disable-next-line react/prop-types
export default function GuestStudyWarning({ onCancel }) {
    return (
        <StatusBanner variant="warning" title="Studying Without Signing In" className="mt-4 text-left">
            <p>
                Your data will not be stored to an account (local browser only) and you cannot compete on the global
                leaderboard without logging in.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
                <Button as={Link} to="/python" size="sm">
                    Continue Anyway to Python Lessons
                </Button>
                {typeof onCancel === "function" && (
                    <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
                        Stay &amp; Sign In
                    </Button>
                )}
            </div>
        </StatusBanner>
    );
}
