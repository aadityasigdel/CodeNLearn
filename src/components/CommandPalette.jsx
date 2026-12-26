import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { COURSES } from "../data/courses/index";
import { INTERVIEW_TRACKS } from "../data/interviews/index";
import { practiceChallenges } from "../data/practice/index";

const STATIC_ITEMS = [
    { id: "nav-home", title: "Home", category: "Page", to: "/home" },
    { id: "nav-lessons", title: "Lessons Catalog", category: "Page", to: "/lessons" },
    { id: "nav-practice", title: "Coding Practice IDE", category: "Page", to: "/practice" },
    { id: "nav-challenges", title: "Weekly & Hard Challenges", category: "Page", to: "/challenges" },
    { id: "nav-interview", title: "Interview Academy", category: "Page", to: "/interview" },
    { id: "nav-study", title: "My Study Space", category: "Page", to: "/study" },
    { id: "nav-leaderboard", title: "Leaderboard", category: "Page", to: "/leaderboard" },
    { id: "nav-profile", title: "Profile", category: "Page", to: "/profile" },
    { id: "nav-settings", title: "Settings", category: "Page", to: "/settings" },
    { id: "nav-login", title: "Sign In", category: "Account", to: "/login" },
    { id: "nav-signup", title: "Sign Up", category: "Account", to: "/signup" },
];

export default function CommandPalette() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [activeIndex, setActiveIndex] = useState(0);
    const inputRef = useRef(null);
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    const allItems = useMemo(() => {
        const courseItems = COURSES.map((c) => ({
            id: `course-${c.id}`,
            title: `${c.title} Lessons`,
            category: "Course",
            to: `/lessons/${c.id}`,
        }));
        const challengeItems = practiceChallenges.map((ch) => ({
            id: `practice-${ch.id}`,
            title: ch.title,
            category: `Practice · ${ch.language}`,
            to: `/practice?challenge=${encodeURIComponent(ch.id)}`,
        }));
        const trackItems = INTERVIEW_TRACKS.map((t) => ({
            id: `interview-${t.id}`,
            title: t.title,
            category: "Interview",
            to: `/interview?track=${encodeURIComponent(t.id)}`,
        }));
        const actionItems = [
            {
                id: "action-theme",
                title: `Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`,
                category: "Action",
                action: toggleTheme,
            },
        ];
        return [...STATIC_ITEMS, ...actionItems, ...courseItems, ...challengeItems, ...trackItems];
    }, [theme, toggleTheme]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return allItems.slice(0, 12);
        return allItems
            .filter(
                (item) =>
                    item.title.toLowerCase().includes(q) || item.category.toLowerCase().includes(q),
            )
            .slice(0, 12);
    }, [allItems, query]);

    useEffect(() => {
        const onKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setOpen((prev) => !prev);
                setQuery("");
                setActiveIndex(0);
            } else if (e.key === "Escape") {
                setOpen(false);
            }
        };
        const onCustomOpen = () => {
            setOpen(true);
            setQuery("");
            setActiveIndex(0);
        };
        window.addEventListener("keydown", onKeyDown);
        window.addEventListener("cnl:open-command-palette", onCustomOpen);
        return () => {
            window.removeEventListener("keydown", onKeyDown);
            window.removeEventListener("cnl:open-command-palette", onCustomOpen);
        };
    }, []);

    useEffect(() => {
        if (open) {
            setTimeout(() => inputRef.current?.focus(), 0);
        }
    }, [open]);

    const runItem = (item) => {
        if (!item) return;
        setOpen(false);
        if (item.action) {
            item.action();
        } else if (item.to) {
            navigate(item.to);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
        } else if (e.key === "Enter" && filtered[activeIndex]) {
            e.preventDefault();
            runItem(filtered[activeIndex]);
        }
    };

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-start justify-center bg-ink/45 px-4 pt-20 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            onClick={() => setOpen(false)}
        >
            <div
                className="w-full max-w-lg overflow-hidden rounded-card border border-line bg-raised shadow-raised"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center border-b border-line px-4 py-3">
                    <input
                        ref={inputRef}
                        type="search"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setActiveIndex(0);
                        }}
                        onKeyDown={handleKeyDown}
                        placeholder="Jump to a lesson, challenge, interview, or action…"
                        aria-label="Search pages, lessons, and challenges"
                        className="w-full bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
                    />
                    <kbd className="ml-2 rounded border border-line bg-sunken px-1.5 py-0.5 font-mono text-xs text-muted">
                        Esc
                    </kbd>
                </div>

                <ul className="max-h-80 overflow-y-auto p-2" role="listbox">
                    {filtered.length === 0 ? (
                        <li className="px-3 py-6 text-center text-sm text-muted">No matching results.</li>
                    ) : (
                        filtered.map((item, idx) => (
                            <li key={item.id}>
                                <button
                                    type="button"
                                    role="option"
                                    aria-selected={idx === activeIndex}
                                    onClick={() => runItem(item)}
                                    onMouseEnter={() => setActiveIndex(idx)}
                                    className={`flex w-full items-center justify-between rounded-control px-3 py-2 text-left text-sm transition-colors ${
                                        idx === activeIndex ? "bg-ink text-paper" : "text-ink hover:bg-sunken"
                                    }`}
                                >
                                    <span className="truncate font-medium">{item.title}</span>
                                    <span
                                        className={`ml-3 shrink-0 font-mono text-xs ${
                                            idx === activeIndex ? "text-paper/80" : "text-muted"
                                        }`}
                                    >
                                        {item.category}
                                    </span>
                                </button>
                            </li>
                        ))
                    )}
                </ul>
            </div>
        </div>
    );
}
