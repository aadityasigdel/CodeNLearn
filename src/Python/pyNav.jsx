import { useState } from "react";
import { Link } from "react-router-dom";

const PYTHON_NAV_ITEMS = [
    { to: "/python/pythonIntro", label: "Introduction" },
    { to: "/python/pyintroquiz", label: "Intro Quiz" },
    { to: "/python/pylesson1", label: "Lesson 1" },
    { to: "/python/pylesson1quiz", label: "Lesson 1 Quiz" },
    { to: "/python/pylesson2", label: "Lesson 2" },
    { to: "/python/pylesson2quiz", label: "Lesson 2 Quiz" },
    { to: "/python/pylesson3", label: "Lesson 3" },
    { to: "/python/pylesson3quiz", label: "Lesson 3 Quiz" },
    { to: "/python/pylesson4", label: "Lesson 4" },
    { to: "/python/pylesson4quiz", label: "Lesson 4 Quiz" },
    { to: "/python/pylesson5", label: "Lesson 5" },
    { to: "/python/pylesson5quiz", label: "Lesson 5 Quiz" },
];

export default function PyNav() {
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <aside className="bg-gray-800 text-white md:w-64 shrink-0">
            <div className="p-4 md:p-6 flex items-center justify-between md:block">
                <h2 className="text-xl font-bold md:mb-6">Python Lessons</h2>
                <button
                    type="button"
                    onClick={() => setMobileOpen((prev) => !prev)}
                    aria-expanded={mobileOpen}
                    aria-controls="python-lesson-sidebar"
                    aria-label={mobileOpen ? "Hide Python lessons menu" : "Show Python lessons menu"}
                    className="md:hidden px-3 py-1.5 rounded bg-gray-700 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                    {mobileOpen ? "Hide Menu" : "Lessons"}
                </button>
            </div>
            <nav
                id="python-lesson-sidebar"
                aria-label="Python curriculum"
                className={`${mobileOpen ? "block" : "hidden"} md:block px-4 pb-6 md:px-6`}
            >
                <ul className="space-y-2">
                    {PYTHON_NAV_ITEMS.map((item) => (
                        <li key={item.to}>
                            <Link
                                to={item.to}
                                onClick={() => setMobileOpen(false)}
                                className="block py-2 px-4 rounded-md hover:bg-gray-700 transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                            >
                                {item.label}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </aside>
    );
}