import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import loginBg from "./assets/login-BG.jpg";

export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const apiBaseUrl = import.meta.env.VITE_API_URL?.trim() || "";
  const isBackendAvailable = Boolean(apiBaseUrl);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(""); // Clear error when user starts typing
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isBackendAvailable) {
      setError("Authentication is deferred in standalone mode (Phase 7 / R6). Core learning lessons work without signing in.");
      return;
    }

    try {
      const response = await fetch(`${apiBaseUrl}/api/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);  // Save JWT token to localStorage

        // Redirect to home page
        navigate("/home");
      } else {
        setError(data.message || "Invalid email or password");
      }
    } catch (error) {
      console.error("Login error:", error);
      setError("Server error, please try again later.");
    }
  };

  return (
    <div
      className="flex bg-cover bg-center w-full items-center justify-center min-h-screen p-4"
      style={{ backgroundImage: `url(${loginBg})` }}
    >
      <div className="flex flex-col md:flex-row h-auto md:h-[500px] w-full max-w-4xl shadow-xl shadow-pink-100 rounded-xl overflow-hidden">
        {/* Left Section: Banner */}
        <div className="hidden md:flex flex-col bg-gradient-to-br from-blue-500 to-purple-300 items-center bg-opacity-70 justify-center p-8 md:w-1/2">
          <div className="text-center text-white space-y-6">
            <h1 className="text-5xl font-bold">Welcome Back!</h1>
            <p className="text-lg">
              Log in to access your personalized dashboard, projects, and more.
            </p>
          </div>
        </div>

        {/* Right Section: Form */}
        <div className="flex items-center justify-center w-full md:w-1/2 bg-white/90 backdrop-blur-md">
          <div className="w-full max-w-md p-8">
            <h2 className="text-4xl font-bold text-center text-gray-800 mb-8">
              Login
            </h2>
            {!isBackendAvailable && (
              <div className="bg-amber-50 border-l-4 border-amber-500 text-amber-900 p-3 mb-4 rounded text-sm">
                <p className="font-semibold">Standalone Mode</p>
                <p>
                  User accounts are deferred until Phase 7 (R6).{" "}
                  <Link to="/python" className="underline font-medium">
                    Continue to Python Lessons
                  </Link>.
                </p>
              </div>
            )}
            {error && (
              <p className="text-red-500 text-center mb-4">
                {error}
              </p>
            )}
            <form className="space-y-6" onSubmit={handleSubmit}>
              {/* Email Field */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="Enter your email"
                  required
                />
              </div>

              {/* Password Field */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="Enter your password"
                  required
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full bg-blue-500 text-white py-3 px-4 rounded-lg hover:bg-blue-600 transition-all duration-300 transform hover:scale-105"
              >
                Login
              </button>
            </form>

            {/* Links */}
            <div className="text-center mt-6">
              <p className="text-sm text-gray-600">
                Don&apos;t have an account?{" "}
                <Link
                  to="/signup"
                  className="text-blue-500 hover:underline hover:text-blue-600 transition-all"
                >
                  Sign up
                </Link>
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Password recovery is deferred until Phase 7 (R6).
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
