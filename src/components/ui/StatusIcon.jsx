// Animated status icons: elastic pop, expanding ripple, self-drawing mark.
// Each mounts already "playing" — parent should remount (change `key`) to replay.

/* eslint-disable react/prop-types */
export function SuccessTick({ size = 20, className = "" }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
            className={`motion-safe:animate-badge-pop motion-reduce:opacity-100 ${className}`}
        >
            <circle
                cx="32"
                cy="32"
                r="24"
                className="stroke-ok motion-safe:animate-ripple motion-reduce:opacity-0"
                strokeWidth="2"
            />
            <circle cx="32" cy="32" r="22" className="fill-ok/15" />
            <circle cx="32" cy="32" r="22" className="stroke-ok" strokeWidth="2" />
            <path
                d="M22 33 L29 40 L43 24"
                className="stroke-ok motion-safe:animate-draw-check motion-reduce:[stroke-dashoffset:0]"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                style={{ strokeDasharray: 40, strokeDashoffset: 40, animationDelay: "0.18s" }}
            />
        </svg>
    );
}

export function ErrorBadge({ size = 20, className = "" }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
            className={`motion-safe:animate-badge-pop motion-reduce:opacity-100 ${className}`}
            style={{ animationName: "badgePop, shake", animationDuration: "0.5s, 0.4s", animationTimingFunction: "cubic-bezier(0.34,1.56,0.64,1), ease-in-out", animationDelay: "0s, 0.5s", animationFillMode: "forwards, none" }}
        >
            <circle cx="32" cy="32" r="22" className="fill-danger/15" />
            <circle cx="32" cy="32" r="22" className="stroke-danger" strokeWidth="2" />
            <path
                d="M24 24 L40 40"
                className="stroke-danger motion-safe:animate-draw-check motion-reduce:[stroke-dashoffset:0]"
                strokeWidth="4"
                strokeLinecap="round"
                style={{ strokeDasharray: 23, strokeDashoffset: 23 }}
            />
            <path
                d="M40 24 L24 40"
                className="stroke-danger motion-safe:animate-draw-check motion-reduce:[stroke-dashoffset:0]"
                strokeWidth="4"
                strokeLinecap="round"
                style={{ strokeDasharray: 23, strokeDashoffset: 23, animationDelay: "0.1s" }}
            />
        </svg>
    );
}
