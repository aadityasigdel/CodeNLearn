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
import { apiRequest } from "./services/apiClient";

export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showConnector, setShowConnector] = useState(false);
  const [showGuestWarning, setShowGuestWarning] = useState(false);
  const [showResetPanel, setShowResetPanel] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [resetStatus, setResetStatus] = useState("");
  const navigate = useNavigate();
  const { login, isBackendConnected } = useAuth();
  const { showToast } = useToast();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isBackendConnected) {
      setShowConnector(true);
      showToast("Connect a backend server URL below before signing in.", { variant: "warning" });
      return;
    }

    setIsLoading(true);
    try {
      await login(formData);
      showToast("Signed in successfully.", { variant: "success" });
      navigate("/home");
    } catch (requestError) {
      showToast(requestError.message || "Could not sign in. Please try again.", { variant: "error" });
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
            Connect your Phase 7 backend server below to sign in, manage your profile, and compete on the leaderboard.
          </StatusBanner>
          <Button type="button" variant="secondary" className="w-full" onClick={() => setShowConnector((prev) => !prev)}>
            {showConnector ? "Hide Server Connection" : "Connect Backend Server URL"}
          </Button>
          {showConnector && <BackendConnectionCard compact />}
        </div>
      )}

      {showResetPanel && isBackendConnected ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink">Reset Password</h2>
            <button
              type="button"
              className="text-sm font-medium text-accent underline underline-offset-2 hover:text-accent-strong"
              onClick={() => setShowResetPanel(false)}
            >
              Back to Login
            </button>
          </div>
          {resetStatus && <StatusBanner variant="info">{resetStatus}</StatusBanner>}
          <TextField
            id="reset-email"
            label="Account Email"
            type="email"
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            onClick={async () => {
              try {
                const res = await apiRequest("/api/auth/forgot-password", {
                  method: "POST",
                  body: { email: resetEmail.trim().toLowerCase() },
                  skipRefresh: true,
                });
                if (res?.dev_reset_token) setResetToken(res.dev_reset_token);
                setResetStatus(res?.message || "If an account exists, a reset token was issued.");
              } catch (err) {
                setResetStatus(err.message || "Could not request password reset.");
              }
            }}
          >
            Request Reset Token
          </Button>
          <TextField
            id="reset-token"
            label="Reset Token"
            value={resetToken}
            onChange={(e) => setResetToken(e.target.value)}
            placeholder="Paste reset token"
          />
          <TextField
            id="reset-new-password"
            label="New Password (10+ chars, letter + number)"
            type="password"
            value={resetPassword}
            onChange={(e) => setResetPassword(e.target.value)}
            placeholder="Enter new password"
          />
          <Button
            type="button"
            className="w-full"
            onClick={async () => {
              try {
                const res = await apiRequest("/api/auth/reset-password", {
                  method: "POST",
                  body: { token: resetToken.trim(), password: resetPassword },
                  skipRefresh: true,
                });
                showToast(res?.message || "Password updated. You can now sign in.", { variant: "success" });
                setResetToken("");
                setResetPassword("");
                setShowResetPanel(false);
              } catch (err) {
                setResetStatus(err.message || "Could not reset password.");
              }
            }}
          >
            Update Password
          </Button>
        </div>
      ) : (
        <>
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
            {isBackendConnected && (
              <p>
                <button
                  type="button"
                  className="font-medium text-accent underline underline-offset-2 hover:text-accent-strong"
                  onClick={() => setShowResetPanel(true)}
                >
                  Forgot password?
                </button>
              </p>
            )}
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
        </>
      )}
    </AuthLayout>
  );
}
