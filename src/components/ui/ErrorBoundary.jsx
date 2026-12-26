import { Component } from "react";
import { Link } from "react-router-dom";
import Button from "./Button";
import Card from "./Card";

export default class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, errorMessage: "" };
    }

    static getDerivedStateFromError(error) {
        const message = error?.message || "An unexpected error occurred.";
        if (
            typeof window !== "undefined" &&
            (/Failed to fetch dynamically imported module/i.test(message) ||
                /Importing a module script failed/i.test(message))
        ) {
            try {
                if (!window.sessionStorage.getItem("cnl:chunk-reload")) {
                    window.sessionStorage.setItem("cnl:chunk-reload", "1");
                    window.location.reload();
                }
            } catch {
                // ignore sessionStorage errors
            }
        }
        return {
            hasError: true,
            errorMessage: message,
        };
    }

    handleReset = () => {
        this.setState({ hasError: false, errorMessage: "" });
    };

    render() {
        if (this.state.hasError) {
            return (
                <main className="flex min-h-screen items-center justify-center bg-paper p-6">
                    <Card className="w-full max-w-md p-8 text-center">
                        <h1 className="text-title mb-2">Something went wrong</h1>
                        <p className="mb-6 text-sm text-muted">{this.state.errorMessage}</p>
                        <div className="flex justify-center gap-3">
                            <Button onClick={this.handleReset}>Try Again</Button>
                            <Button as={Link} to="/home" variant="secondary" onClick={this.handleReset}>
                                Go Home
                            </Button>
                        </div>
                    </Card>
                </main>
            );
        }

        // eslint-disable-next-line react/prop-types
        return this.props.children;
    }
}
