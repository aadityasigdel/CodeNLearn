import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import BackendConnectionCard from "./components/BackendConnectionCard";
import GuestStudyWarning from "./components/GuestStudyWarning";
import AuthLayout from "./components/layout/AuthLayout";
import Button from "./components/ui/Button";
import StatusBanner from "./components/ui/StatusBanner";
import TextField from "./components/ui/TextField";
import { useAuth } from "./context/AuthContext";

export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showConnector, setShowConnector] = useState(false);
  const [showGuestWarning, setShowGuestWarning] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isBackendConnected } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isBackendConnected) {
      setShowConnector(true);
      setError("Connect a backend server URL below before signing in.");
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
    <AuthLayout
      title="Login"
      aside="Sign in to sync your Study Space, submit challenges for human review, and access your cloud profile."
    >
      {!isBackendConnected && (
        <div className="mb-4 space-y-3">
          <StatusBanner variant="info" title="No Backend Server Linked">
            Learning, coding practice, and Study Space already work without an account. To sign in, connect a running backend server below or{" "}
            <Link to="/profile" className="font-medium underline">
              view your local profile
            </Link>
            .
          </StatusBanner>
          <Button type="button" variant="secondary" className="w-full" onClick={() => setShowConnector((prev) => !prev)}>
            {showConnector ? "Hide Server Connection" : "Connect Backend Server URL"}
          </Button>
          {showConnector && <BackendConnectionCard compact />}
        </div>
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
        <Button type="submit" className="w-full" disabled={isLoading || !isBackendConnected}>
          {isLoading ? "Signing in…" : isBackendConnected ? "Login" : "Connect Server to Login"}
        </Button>
      </form>

      <div className="mt-6 space-y-2 text-center text-sm text-muted">
        <p>
          Don&apos;t have an account?{" "}
          <Link to="/signup" className="font-medium text-accent underline underline-offset-2 hover:text-accent-strong">
            Sign up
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
