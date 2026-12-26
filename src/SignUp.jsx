import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BackendConnectionCard from "./components/BackendConnectionCard";
import GuestStudyWarning from "./components/GuestStudyWarning";
import AuthLayout from "./components/layout/AuthLayout";
import Button from "./components/ui/Button";
import StatusBanner from "./components/ui/StatusBanner";
import TextField from "./components/ui/TextField";
import { useAuth } from "./context/AuthContext";
import { useToast } from "./context/ToastContext";

export default function SignUp() {
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
    });
    const [isLoading, setIsLoading] = useState(false);
    const [showConnector, setShowConnector] = useState(false);
    const [showGuestWarning, setShowGuestWarning] = useState(false);

    const nav = useNavigate();
    const { signup, isBackendConnected } = useAuth();
    const { showToast } = useToast();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const validateSignupForm = ({ username, email, password }) => {
        const trimmedUser = username.trim();
        if (trimmedUser.length < 3 || trimmedUser.length > 32 || !/^[A-Za-z0-9_.-]+$/.test(trimmedUser)) {
            return "Username must be 3–32 characters using only letters, numbers, dots, underscores, or hyphens.";
        }
        const trimmedEmail = email.trim();
        if (!trimmedEmail || trimmedEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
            return "Please enter a valid email address.";
        }
        if (password.length < 10 || password.length > 128 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
            return "Password must be 10–128 characters with at least one letter and one number.";
        }
        return "";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isBackendConnected) {
            setShowConnector(true);
            showToast("Connect a backend server URL below before registering.", { variant: "warning" });
            return;
        }
        const validationError = validateSignupForm(formData);
        if (validationError) {
            showToast(validationError, { variant: "error" });
            return;
        }
        setIsLoading(true);

        try {
            await signup({
                username: formData.username.trim(),
                email: formData.email.trim().toLowerCase(),
                password: formData.password,
            });
            showToast("Account created! Sign in to continue.", { variant: "success" });
            nav("/login");
        } catch (requestError) {
            showToast(requestError.message || "Could not create your account. Please try again.", { variant: "error" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Sign Up"
            aside="Create a cloud account to sync Study Space, earn verified leaderboard points, and submit work for review."
        >
            {!isBackendConnected && (
                <div className="mb-4 space-y-3">
                    <StatusBanner variant="info" title="No Backend Server Linked">
                        You can learn and practice without an account. Connect your backend server below to register, or{" "}
                        <button
                            type="button"
                            className="font-medium underline"
                            onClick={() => setShowGuestWarning(true)}
                        >
                            start learning locally
                        </button>
                        .
                    </StatusBanner>
                    <Button type="button" variant="secondary" className="w-full" onClick={() => setShowConnector((prev) => !prev)}>
                        {showConnector ? "Hide Server Connection" : "Connect Backend Server URL"}
                    </Button>
                    {showConnector && <BackendConnectionCard compact />}
                </div>
            )}

            <form className="space-y-5" onSubmit={handleSubmit}>
                <TextField
                    id="username"
                    name="username"
                    label="Username"
                    type="text"
                    autoComplete="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Enter your username"
                    required
                />
                {formData.username && (
                    <p className={`-mt-3 text-xs ${formData.username.trim().length >= 3 && /^[A-Za-z0-9_.-]+$/.test(formData.username.trim()) ? "text-ok" : "text-danger"}`}>
                        {formData.username.trim().length >= 3 && /^[A-Za-z0-9_.-]+$/.test(formData.username.trim())
                            ? "Username looks good."
                            : "3–32 characters: letters, numbers, dots, underscores, or hyphens."}
                    </p>
                )}
                <TextField
                    id="email"
                    name="email"
                    label="Email Address"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                />
                {formData.email && (
                    <p className={`-mt-3 text-xs ${/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim()) ? "text-ok" : "text-danger"}`}>
                        {/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
                            ? "Valid email format."
                            : "Enter a valid email address."}
                    </p>
                )}
                <TextField
                    id="password"
                    name="password"
                    label="Password"
                    type="password"
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                />
                <p className={`-mt-3 text-xs ${
                    !formData.password
                        ? "text-muted"
                        : formData.password.length >= 10 && /[A-Za-z]/.test(formData.password) && /\d/.test(formData.password)
                        ? "text-ok"
                        : "text-warn"
                }`}>
                    {!formData.password
                        ? "Use 10–128 characters with at least one letter and one number."
                        : formData.password.length >= 10 && /[A-Za-z]/.test(formData.password) && /\d/.test(formData.password)
                        ? "Strong password."
                        : "Needs 10+ characters, a letter, and a number."}
                </p>
                <Button type="submit" className="w-full" disabled={isLoading || !isBackendConnected}>
                    {isLoading ? "Creating account…" : isBackendConnected ? "Sign Up" : "Connect Server to Sign Up"}
                </Button>
            </form>

            <div className="mt-6 space-y-2 text-center text-sm text-muted">
                <p>
                    Already have an account?{" "}
                    <Link to="/login" className="font-medium text-accent underline underline-offset-2 hover:text-accent-strong">
                        Login
                    </Link>
                </p>
                <p>
                    Want to study without signing in?{" "}
                    <button
                        type="button"
                        className="font-medium text-accent underline underline-offset-2 hover:text-accent-strong"
                        onClick={() => setShowGuestWarning((prev) => !prev)}
                    >
                        Continue to Python lessons
                    </button>
                </p>
                {showGuestWarning && <GuestStudyWarning onCancel={() => setShowGuestWarning(false)} />}
            </div>
        </AuthLayout>
    );
}
