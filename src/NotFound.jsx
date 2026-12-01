import { Link } from "react-router-dom";
import Navigation from "./Navigation";

export default function NotFound() {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <div className="sticky top-0 bg-white shadow z-50">
                <Navigation />
            </div>

            <main className="flex-1 flex items-center justify-center px-6 py-16">
                <div className="max-w-lg w-full bg-white rounded-xl shadow-md p-8 text-center">
                    <p className="text-sm font-semibold uppercase tracking-wide text-blue-600 mb-2">
                        404
                    </p>
                    <h1 className="text-3xl font-bold text-gray-900 mb-3">
                        Page Not Found
                    </h1>
                    <p className="text-gray-600 mb-6">
                        The route you requested does not exist or has been moved.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-3">
                        <Link
                            to="/home"
                            className="px-5 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
                        >
                            Go to Home
                        </Link>
                        <Link
                            to="/python"
                            className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-100 transition"
                        >
                            Python Lessons
                        </Link>
                        <Link
                            to="/"
                            className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-100 transition"
                        >
                            Landing Page
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}
