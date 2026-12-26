import { useTheme } from "../../context/ThemeContext";

export default function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();
    const isDark = theme === "dark";

    return (
        <button
            type="button"
            role="switch"
            aria-checked={isDark}
            aria-label="Toggle dark mode"
            onClick={toggleTheme}
            className={`relative inline-flex h-[30px] w-[56px] shrink-0 cursor-pointer items-center overflow-hidden rounded-full p-[3px] shadow-inner transition-colors duration-300 hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${
                isDark ? "bg-slate-800" : "bg-sky-200"
            }`}
        >
            {/* Drifting cloud dots (light mode only) */}
            <span
                aria-hidden="true"
                className={`pointer-events-none absolute left-2 top-2 h-1.5 w-1.5 rounded-full bg-white/70 transition-opacity duration-300 motion-safe:animate-drift motion-reduce:animate-none ${
                    isDark ? "opacity-0" : "opacity-100"
                }`}
            />
            <span
                aria-hidden="true"
                style={{ animationDelay: "0.8s" }}
                className={`pointer-events-none absolute left-5 top-3.5 h-1 w-1 rounded-full bg-white/60 transition-opacity duration-300 motion-safe:animate-drift motion-reduce:animate-none ${
                    isDark ? "opacity-0" : "opacity-100"
                }`}
            />

            {/* Twinkling stars (dark mode only) */}
            <span
                aria-hidden="true"
                className={`pointer-events-none absolute left-2 top-2 h-1 w-1 rounded-full bg-indigo-100 transition-opacity duration-300 motion-safe:animate-twinkle motion-reduce:animate-none ${
                    isDark ? "opacity-100" : "opacity-0"
                }`}
            />
            <span
                aria-hidden="true"
                style={{ animationDelay: "0.6s" }}
                className={`pointer-events-none absolute left-4 top-3.5 h-0.5 w-0.5 rounded-full bg-indigo-100 transition-opacity duration-300 motion-safe:animate-twinkle motion-reduce:animate-none ${
                    isDark ? "opacity-100" : "opacity-0"
                }`}
            />

            <span
                className="relative flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-md transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none"
                style={{ transform: isDark ? "translateX(26px)" : "translateX(0px)" }}
            >
                {/* Sun icon (light mode) */}
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className={`absolute h-3.5 w-3.5 text-amber-500 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${
                        isDark ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"
                    }`}
                >
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>

                {/* Moon icon (dark mode) */}
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className={`absolute h-3.5 w-3.5 text-indigo-500 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${
                        isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"
                    }`}
                >
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
            </span>
        </button>
    );
}
