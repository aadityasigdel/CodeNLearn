/* eslint-disable react/prop-types */
const BASE =
    "w-full rounded-control border bg-paper px-3 py-2 text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-60";

// One label + control + hint + error pattern for every form control.
// `as` is the control element: "input" (default), "textarea" or "select".
export default function Field({
    as: Control = "input",
    id,
    label,
    hideLabel = false,
    labelClassName = "mb-1 block text-sm font-medium",
    hint,
    error,
    className = "",
    controlClassName = "",
    ...controlProps
}) {
    const hintId = hint ? `${id}-hint` : undefined;
    const errorId = error ? `${id}-error` : undefined;
    const describedBy = [controlProps["aria-describedby"], hintId, errorId].filter(Boolean).join(" ") || undefined;

    return (
        <div className={className}>
            <label htmlFor={id} className={hideLabel ? "sr-only" : labelClassName}>
                {label}
            </label>
            <Control
                id={id}
                name={id}
                {...controlProps}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy}
                className={`${BASE} ${
                    error ? "border-danger" : "border-line-strong focus-visible:border-accent"
                } ${controlClassName}`}
            />
            {hint && (
                <p id={hintId} className="mt-1 text-sm text-muted">
                    {hint}
                </p>
            )}
            {error && (
                <p id={errorId} className="mt-1 text-sm font-medium text-danger">
                    {error}
                </p>
            )}
        </div>
    );
}
