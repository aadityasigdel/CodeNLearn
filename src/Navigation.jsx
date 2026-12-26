import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import defaultAvatar from "./assets/Userpic.svg";
import { NAV_LINKS } from "./components/layout/navLinks";
import BrandMark from "./components/ui/BrandMark";
import Container from "./components/ui/Container";
import { useAuth } from "./context/AuthContext";
import { useTheme } from "./context/ThemeContext";

const linkBase = "whitespace-nowrap rounded-control px-2.5 py-1.5 text-sm font-medium transition-colors";
const linkState = ({ isActive }) =>
    isActive ? "bg-sunken text-ink underline decoration-accent decoration-2 underline-offset-8" : "text-muted hover:bg-sunken hover:text-ink";

const NAV_GROUPS = [
    {
        id: "learn",
        label: "Learn",
        items: [
            { to: "/lessons", label: "Lessons" },
            { to: "/study", label: "Study Space" },
        ],
    },
    {
        id: "compete",
        label: "Compete",
        items: [
            { to: "/practice", label: "Practice" },
            { to: "/challenges", label: "Challenges" },
            { to: "/leaderboard", label: "Leaderboard" },
        ],
    },
];

export default function Navigation() {
    const [isOpen, setIsOpen] = useState(false);
    const [openGroup, setOpenGroup] = useState(null);
    const [accountMenuOpen, setAccountMenuOpen] = useState(false);
    const navRef = useRef(null);
    const location = useLocation();
    const { user, loading, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const close = () => {
        setIsOpen(false);
        setOpenGroup(null);
        setAccountMenuOpen(false);
    };
    const openPalette = () => window.dispatchEvent(new CustomEvent("cnl:open-command-palette"));
    const handleLogout = () => {
        close();
        void logout();
    };

    useEffect(() => {
        setOpenGroup(null);
        setIsOpen(false);
        setAccountMenuOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        const onPointerDown = (e) => {
            if (navRef.current && !navRef.current.contains(e.target)) {
                setOpenGroup(null);
                setAccountMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", onPointerDown);
        return () => document.removeEventListener("mousedown", onPointerDown);
    }, []);

    const accountAction = loading ? (
        <span className={linkBase} role="status">Checking session…</span>
    ) : user ? (
        <div className="relative">
            <button
                type="button"
                aria-label="Account menu"
                aria-expanded={accountMenuOpen}
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                className="flex items-center gap-1.5 rounded-full border border-line bg-sunken p-0.5 transition-colors hover:border-line-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
                <img
                    src={user.profile_picture || defaultAvatar}
                    alt={`${user.username || "User"} avatar`}
                    width="32"
                    height="32"
                    onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = defaultAvatar;
                    }}
                    className="h-8 w-8 rounded-full object-cover"
                />
            </button>
            {accountMenuOpen && (
                <div className="absolute right-0 top-full z-50 mt-1.5 min-w-44 rounded-card border border-line bg-raised p-1.5 shadow-raised">
                    <NavLink
                        to="/profile"
                        onClick={close}
                        className={({ isActive }) =>
                            `block rounded-control px-3 py-2 text-sm font-medium transition-colors ${
                                isActive ? "bg-sunken text-ink" : "text-muted hover:bg-sunken hover:text-ink"
                            }`
                        }
                    >
                        Profile
                    </NavLink>
                    <NavLink
                        to="/settings"
                        onClick={close}
                        className={({ isActive }) =>
                            `block rounded-control px-3 py-2 text-sm font-medium transition-colors ${
                                isActive ? "bg-sunken text-ink" : "text-muted hover:bg-sunken hover:text-ink"
                            }`
                        }
                    >
                        Settings
                    </NavLink>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="block w-full rounded-control px-3 py-2 text-left text-sm font-medium text-danger transition-colors hover:bg-sunken"
                    >
                        Sign out
                    </button>
                </div>
            )}
        </div>
    ) : (
        <Link to="/login" className={`${linkBase} text-muted hover:bg-sunken hover:text-ink`} onClick={close}>
            Sign in
        </Link>
    );

    return (
        <header ref={navRef} className="sticky top-0 z-40 w-full border-b border-line bg-paper/95 text-ink backdrop-blur-sm">
            <Container>
                <div className="flex h-16 items-center justify-between gap-4">
                    <Link to="/home" className="flex shrink-0 items-center gap-2.5">
                        <BrandMark className="h-9 w-9" />
                        <span className="whitespace-nowrap font-display text-lg font-bold">Code n Learn</span>
                    </Link>

                    <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
                        <NavLink to="/home" className={(state) => `${linkBase} ${linkState(state)}`}>
                            Home
                        </NavLink>

                        {NAV_GROUPS.map((group) => {
                            const isGroupActive = group.items.some((item) => location.pathname.startsWith(item.to));
                            const expanded = openGroup === group.id;
                            return (
                                <div key={group.id} className="relative">
                                    <button
                                        type="button"
                                        aria-expanded={expanded}
                                        onClick={() => setOpenGroup((prev) => (prev === group.id ? null : group.id))}
                                        className={`${linkBase} inline-flex items-center gap-1 ${
                                            isGroupActive
                                                ? "bg-sunken text-ink underline decoration-accent decoration-2 underline-offset-8"
                                                : "text-muted hover:bg-sunken hover:text-ink"
                                        }`}
                                    >
                                        <span>{group.label}</span>
                                        <span aria-hidden="true" className="text-[10px]">
                                            ▾
                                        </span>
                                    </button>
                                    {expanded && (
                                        <div className="absolute left-0 top-full z-50 mt-1.5 min-w-44 rounded-card border border-line bg-raised p-1.5 shadow-raised">
                                            {group.items.map((item) => (
                                                <NavLink
                                                    key={item.to}
                                                    to={item.to}
                                                    onClick={() => setOpenGroup(null)}
                                                    className={({ isActive }) =>
                                                        `block rounded-control px-3 py-2 text-sm font-medium transition-colors ${
                                                            isActive ? "bg-sunken text-ink" : "text-muted hover:bg-sunken hover:text-ink"
                                                        }`
                                                    }
                                                >
                                                    {item.label}
                                                </NavLink>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}

                        <NavLink to="/interview" className={(state) => `${linkBase} ${linkState(state)}`}>
                            Interview
                        </NavLink>
                    </nav>

                    <div className="flex shrink-0 items-center gap-2">
                        <button
                            type="button"
                            onClick={openPalette}
                            aria-label="Open command palette"
                            className="hidden items-center gap-1.5 rounded-control border border-line bg-sunken px-2.5 py-1.5 text-xs text-muted transition-colors hover:text-ink sm:inline-flex"
                        >
                            <span>Search</span>
                            <kbd className="font-mono text-[11px]">Ctrl+K</kbd>
                        </button>
                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                            className="rounded-control border border-line bg-sunken px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-raised"
                        >
                            {theme === "dark" ? "Light" : "Dark"}
                        </button>
                        <div className="hidden md:block">{accountAction}</div>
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
                </div>
            </Container>

            <div
                id="mobile-navigation-menu"
                className={`overflow-hidden border-t border-line bg-raised transition-[max-height] duration-300 ease-in-out md:hidden ${
                    isOpen ? "visible max-h-screen" : "invisible max-h-0"
                }`}
            >
                <Container className="space-y-1 py-3">
                    <button
                        type="button"
                        onClick={() => {
                            close();
                            openPalette();
                        }}
                        className="mb-2 flex min-h-11 w-full items-center justify-between rounded-control border border-line bg-sunken px-3 py-2 text-sm text-muted sm:hidden"
                    >
                        <span>Search lessons, challenges…</span>
                        <kbd className="font-mono text-xs">Ctrl+K</kbd>
                    </button>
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
                    <div className="border-t border-line pt-2">{accountAction}</div>
                </Container>
            </div>
        </header>
    );
}
