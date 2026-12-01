const VARIANT_CLASSES = {
    info: "bg-blue-50 border-blue-500 text-blue-900",
    warning: "bg-amber-50 border-amber-500 text-amber-900",
    error: "bg-red-50 border-red-500 text-red-800",
    success: "bg-green-50 border-green-500 text-green-800",
};

// eslint-disable-next-line react/prop-types
export default function StatusBanner({ variant = "info", title, children, className = "" }) {
    const styles = VARIANT_CLASSES[variant] || VARIANT_CLASSES.info;
    const role = variant === "error" ? "alert" : "status";

    return (
        <div role={role} className={`border-l-4 p-4 rounded ${styles} ${className}`}>
            {title && <p className="font-semibold">{title}</p>}
            <div className="text-sm mt-0.5">{children}</div>
        </div>
    );
}
