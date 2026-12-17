/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";

// Shared shell for Login and SignUp: brand panel (md+) beside the form.
export default function AuthLayout({ title, aside, children }) {
    return (
        <main className="flex min-h-screen items-center justify-center bg-paper p-4">
            <div className="grid w-full max-w-4xl overflow-hidden rounded-card border border-line bg-raised shadow-raised md:grid-cols-2">
                <aside className="hidden flex-col justify-center gap-4 bg-ink p-10 text-paper md:flex">
                    <Link to="/" className="font-display text-xl font-bold">
                        Code N Learn
                    </Link>
                    <p className="text-lg text-paper/80">{aside}</p>
                </aside>
                <div className="p-6 sm:p-10">
                    <h1 className="text-title mb-6">{title}</h1>
                    {children}
                </div>
            </div>
        </main>
    );
}
