import { Link } from "react-router-dom";

// eslint-disable-next-line react/prop-types
export default function Breadcrumbs({ items = [] }) {
    if (!items.length) return null;

    return (
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-muted">
            {items.map((item, idx) => {
                const isLast = idx === items.length - 1;
                return (
                    <span key={item.label} className="inline-flex items-center gap-1.5">
                        {idx > 0 && <span aria-hidden="true">/</span>}
                        {isLast || !item.to ? (
                            <span className={isLast ? "font-medium text-ink" : ""} aria-current={isLast ? "page" : undefined}>
                                {item.label}
                            </span>
                        ) : (
                            <Link to={item.to} className="hover:text-ink hover:underline">
                                {item.label}
                            </Link>
                        )}
                    </span>
                );
            })}
        </nav>
    );
}
