/* eslint-disable react/prop-types */
const VARIANTS = {
    primary: "bg-accent text-paper hover:bg-accent-strong",
    secondary: "border border-line bg-raised text-ink hover:bg-sunken",
    ghost: "text-ink hover:bg-sunken",
    danger: "bg-danger text-paper hover:opacity-90",
};

const SIZES = {
    sm: "min-h-9 px-3 py-1 text-xs [@media(pointer:coarse)]:min-h-11",
    md: "min-h-11 px-5 py-2 text-sm",
    lg: "min-h-12 px-7 py-3 text-base",
};

// Works as a <button> by default; pass `as={Link} to="/x"` to render a router link.
export default function Button({
    as: Component = "button",
    variant = "primary",
    size = "md",
    className = "",
    ...props
}) {
    const typeProps = Component === "button" ? { type: props.type ?? "button" } : {};
    return (
        <Component
            {...typeProps}
            {...props}
            className={`inline-flex items-center justify-center gap-2 rounded-control font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
        />
    );
}
