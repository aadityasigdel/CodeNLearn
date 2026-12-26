import { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "cnl:theme";

const ThemeContext = createContext({
    theme: "light",
    toggleTheme: () => {},
});

function getInitialTheme() {
    if (typeof window === "undefined") return "light";
    try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved === "light" || saved === "dark") return saved;
        if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) return "dark";
    } catch {
        // ignore storage/matchMedia errors
    }
    return "light";
}

// eslint-disable-next-line react/prop-types
export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(getInitialTheme);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        try {
            window.localStorage.setItem(STORAGE_KEY, theme);
        } catch {
            // ignore storage errors
        }
    }, [theme]);

    useEffect(() => {
        const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
        if (!mq?.addEventListener) return undefined;
        const onChange = (e) => {
            try {
                if (!window.localStorage.getItem(STORAGE_KEY)) {
                    setTheme(e.matches ? "dark" : "light");
                }
            } catch {
                // ignore
            }
        };
        mq.addEventListener("change", onChange);
        return () => mq.removeEventListener("change", onChange);
    }, []);

    const toggleTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));

    return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
    return useContext(ThemeContext);
}
