const VARIANT_CLASSES = {
    info: "bg-sunken border-ink text-ink",
    warning: "bg-warn/10 border-warn text-ink",
    error: "bg-danger/10 border-danger text-ink",
    success: "bg-ok/10 border-ok text-ink",
};

// eslint-disable-next-line react/prop-types
export default function StatusBanner({ variant = "info", title, children, className = "" }) {
    const styles = VARIANT_CLASSES[variant] || VARIANT_CLASSES.info;
    const role = variant === "error" ? "alert" : "status";

    return (
        <div role={role} className={`rounded-control border-l-4 p-4 ${styles} ${className}`}>
            {title && <p className="font-semibold">{title}</p>}
            <div className="mt-0.5 text-sm">{children}</div>
        </div>
    );
}
