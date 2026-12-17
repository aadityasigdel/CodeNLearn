import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "./components/layout/AuthLayout";
import Button from "./components/ui/Button";
import StatusBanner from "./components/ui/StatusBanner";
import TextField from "./components/ui/TextField";
import { useAuth } from "./context/AuthContext";
import { isBackendConfigured } from "./services/apiConfig";

export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const isBackendAvailable = isBackendConfigured();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(""); // Clear error when user starts typing
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isBackendAvailable) {
      setError("Sign-in is unavailable because the backend is not connected. You can still use the learning content without an account.");
      return;
    }

    setIsLoading(true);
    try {
      await login(formData);
      navigate("/home");
    } catch (requestError) {
      setError(requestError.message || "Could not sign in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Login" aside="Sign in to manage your profile and submit work for review. Your study progress stays local.">
      {!isBackendAvailable && (
        <StatusBanner variant="warning" title="Standalone Mode" className="mb-4">
          User accounts are unavailable because the backend is not connected.{" "}
          <Link to="/python" className="font-medium underline">
            Continue to Python Lessons
          </Link>
          .
        </StatusBanner>
      )}
      {location.state?.message && (
        <StatusBanner variant="success" className="mb-4">
          {location.state.message}
        </StatusBanner>
      )}
      {error && (
        <StatusBanner variant="error" className="mb-4">
          {error}
        </StatusBanner>
      )}
      <form className="space-y-5" onSubmit={handleSubmit}>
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
          autoComplete="current-password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Enter your password"
          required
        />
        <Button type="submit" className="w-full" disabled={isLoading || !isBackendAvailable}>
          {isLoading ? "Signing in…" : "Login"}
        </Button>
      </form>

      <div className="mt-6 space-y-2 text-center text-sm text-muted">
        <p>
          Don&apos;t have an account?{" "}
          <Link to="/signup" className="font-medium text-accent underline underline-offset-2 hover:text-accent-strong">
            Sign up
          </Link>
        </p>
        <p>Password recovery isn&apos;t available yet.</p>
      </div>
    </AuthLayout>
  );
}
