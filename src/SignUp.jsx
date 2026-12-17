import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "./components/layout/AuthLayout";
import Button from "./components/ui/Button";
import StatusBanner from "./components/ui/StatusBanner";
import TextField from "./components/ui/TextField";
import { useAuth } from "./context/AuthContext";
import { isBackendConfigured } from "./services/apiConfig";

export default function SignUp() {
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
    });

    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const nav = useNavigate();
    const { signup } = useAuth();
    const isBackendAvailable = isBackendConfigured();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isBackendAvailable) {
            setError("Account creation is unavailable because the backend is not connected. You can still use the learning content without an account.");
            return;
        }
        setIsLoading(true); // Show loading indicator

        try {
            await signup(formData);
            nav("/login", { state: { message: "Account created. Sign in to continue." } });
        } catch (requestError) {
            setError(requestError.message || "Could not create your account. Please try again.");
        } finally {
            setIsLoading(false); // Hide loading indicator
        }
    };

    return (
        <AuthLayout title="Sign Up" aside="Create an account to submit work for human review and manage your profile. Lessons and practice work without an account.">
            {!isBackendAvailable && (
                <StatusBanner variant="warning" title="Standalone Mode" className="mb-4">
                    Account registration is unavailable because the backend is not connected.{" "}
                    <Link to="/python" className="font-medium underline">
                        Start learning without an account
                    </Link>
                    .
                </StatusBanner>
            )}
            {error && (
                <StatusBanner variant="error" className="mb-4">
                    {error}
                </StatusBanner>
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
                <p className="-mt-3 text-xs text-muted">
                    Use 10–128 characters with at least one letter and one number.
                </p>
                <Button type="submit" className="w-full" disabled={isLoading || !isBackendAvailable}>
                    {isLoading ? "Signing Up..." : "Sign Up"}
                </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted">
                Already have an account?{" "}
                <Link to="/login" className="font-medium text-accent underline underline-offset-2 hover:text-accent-strong">
                    Login
                </Link>
            </p>
        </AuthLayout>
    );
}
