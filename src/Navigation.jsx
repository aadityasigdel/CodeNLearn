import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import logo from "./assets/CodeNLearnLogo.jpeg";
import { NAV_LINKS } from "./components/layout/navLinks";
import Container from "./components/ui/Container";
import { useAuth } from "./context/AuthContext";
import { useTheme } from "./context/ThemeContext";

const linkBase = "rounded-control px-3 py-2 text-sm font-medium transition-colors";
const linkState = ({ isActive }) =>
    isActive ? "bg-sunken text-ink underline decoration-accent decoration-2 underline-offset-8" : "text-muted hover:bg-sunken hover:text-ink";

export default function Navigation() {
    const [isOpen, setIsOpen] = useState(false);
    const { user, loading, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const openPalette = () => window.dispatchEvent(new CustomEvent("cnl:open-command-palette"));
    const close = () => setIsOpen(false);
    const handleLogout = () => {
        close();
        void logout();
    };

    const accountAction = loading ? (
        <span className={linkBase} role="status">Checking session…</span>
    ) : user ? (
        <button type="button" className={linkBase} onClick={handleLogout}>
            Sign out
        </button>
    ) : (
        <Link to="/login" className={linkBase} onClick={close}>
            Sign in
        </Link>
    );

    return (
        <header className="w-full border-b border-line bg-paper text-ink">
            <Container>
                <div className="flex h-16 items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img src={logo} alt="Code n Learn Logo" width="40" height="40" className="h-10 w-10 rounded-full" />
                        <span className="font-display text-lg font-bold">Code n Learn</span>
                        <button
                            type="button"
                            onClick={openPalette}
                            aria-label="Open command palette"
                            className="hidden items-center gap-1.5 rounded-control border border-line bg-sunken px-2.5 py-1 text-xs text-muted transition-colors hover:text-ink sm:inline-flex"
                        >
                            <span>Search</span>
                            <kbd className="font-mono text-[11px]">Ctrl+K</kbd>
                        </button>
                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                            className="rounded-control border border-line bg-sunken px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:bg-raised"
                        >
                            {theme === "dark" ? "Light" : "Dark"}
                        </button>
                    </div>

                    <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
                        {NAV_LINKS.map(({ to, label }) => (
                            <NavLink key={to} to={to} className={(state) => `${linkBase} ${linkState(state)}`}>
                                {label}
                            </NavLink>
                        ))}
                        {accountAction}
                    </nav>

                    <button
                        type="button"
                        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={isOpen}
                        aria-controls="mobile-navigation-menu"
                        className="flex h-11 w-11 items-center justify-center rounded-control hover:bg-sunken md:hidden"
                        onClick={() => setIsOpen(!isOpen)}
                    >
                        <span className="flex w-6 flex-col gap-1" aria-hidden="true">
                            <span className={`h-0.5 w-full bg-ink transition-transform ${isOpen ? "translate-y-1.5 rotate-45" : ""}`} />
                            <span className={`h-0.5 w-full bg-ink transition-opacity ${isOpen ? "opacity-0" : ""}`} />
                            <span className={`h-0.5 w-full bg-ink transition-transform ${isOpen ? "-translate-y-1.5 -rotate-45" : ""}`} />
                        </span>
                    </button>
                </div>
            </Container>

            <div
                id="mobile-navigation-menu"
                className={`overflow-hidden border-t border-line bg-raised transition-[max-height] duration-300 ease-in-out md:hidden ${
                    isOpen ? "visible max-h-screen" : "invisible max-h-0"
                }`}
            >
                <Container className="space-y-1 py-3">
                    {NAV_LINKS.map(({ to, label }) => (
                        <NavLink
                            key={to}
                            to={to}
                            onClick={close}
                            className={(state) => `block min-h-11 py-3 text-base ${linkBase} ${linkState(state)}`}
                        >
                            {label}
                        </NavLink>
                    ))}
                    <div className="py-2">{accountAction}</div>
                </Container>
            </div>
        </header>
    );
}
