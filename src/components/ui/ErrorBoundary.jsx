import { Component } from "react";
import { Link } from "react-router-dom";

export default class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, errorMessage: "" };
    }

    static getDerivedStateFromError(error) {
        return {
            hasError: true,
            errorMessage: error?.message || "An unexpected error occurred.",
        };
    }

    handleReset = () => {
        this.setState({ hasError: false, errorMessage: "" });
    };

    render() {
        if (this.state.hasError) {
            return (
                <main className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
                    <div className="max-w-md w-full bg-white rounded-xl shadow-md p-8 text-center">
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">
                            Something went wrong
                        </h1>
                        <p className="text-sm text-gray-600 mb-6">
                            {this.state.errorMessage}
                        </p>
                        <div className="flex justify-center gap-3">
                            <button
                                type="button"
                                onClick={this.handleReset}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                            >
                                Try Again
                            </button>
                            <Link
                                to="/home"
                                onClick={this.handleReset}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition"
                            >
                                Go Home
                            </Link>
                        </div>
                    </div>
                </main>
            );
        }

        // eslint-disable-next-line react/prop-types
        return this.props.children;
    }
}
