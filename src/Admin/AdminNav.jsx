import { useState } from "react";
import { NavLink } from "react-router-dom";

const ADMIN_LINKS = [
  { to: "/admin/challanges", label: "Challenges" },
  { to: "/admin/manageuser", label: "User Management" },
  { to: "/admin/submissions", label: "Review Submissions" },
];

const linkBase = "block min-h-11 rounded-control px-3 py-2 text-base font-medium transition-colors";
const linkState = ({ isActive }) =>
  isActive ? "bg-paper/15 text-paper underline decoration-accent decoration-2 underline-offset-8" : "text-paper/80 hover:bg-paper/10 hover:text-paper";

export default function AdminNav() {
  const [isOpen, setIsOpen] = useState(false);
  const toggleMenu = () => setIsOpen((prev) => !prev);
  const close = () => setIsOpen(false);

  return (
    <nav aria-label="Admin" className="min-h-full bg-ink px-4 py-4 text-paper md:w-64 md:px-6 md:py-6">
      {/* Desktop */}
      <ul className="hidden space-y-1 md:block">
        {ADMIN_LINKS.map(({ to, label }) => (
          <li key={to}>
            <NavLink to={to} className={(state) => `${linkBase} ${linkState(state)}`}>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>

      {/* Mobile toggle */}
      <div className="flex items-center justify-between md:hidden">
        <p className="font-display text-xl font-semibold">Admin</p>
        <button
          type="button"
          onClick={toggleMenu}
          aria-label={isOpen ? "Close admin menu" : "Open admin menu"}
          aria-expanded={isOpen}
          aria-controls="admin-mobile-menu"
          className="flex min-h-11 min-w-11 items-center justify-center rounded-control bg-paper/15 px-3 text-sm font-medium hover:bg-paper/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper"
        >
          {isOpen ? "Close" : "Menu"}
        </button>
      </div>

      {/* Mobile menu */}
      <ul
        id="admin-mobile-menu"
        className={`${isOpen ? "block" : "hidden"} mt-4 space-y-1 md:hidden`}
      >
        {ADMIN_LINKS.map(({ to, label }) => (
          <li key={to}>
            <NavLink to={to} onClick={close} className={(state) => `${linkBase} ${linkState(state)}`}>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
