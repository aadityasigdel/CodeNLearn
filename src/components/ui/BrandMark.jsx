// eslint-disable-next-line react/prop-types
export default function BrandMark({ className = "h-9 w-9" }) {
    return (
        <svg
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className={className}
        >
            <rect width="32" height="32" rx="8" className="fill-ink" />
            <path
                d="M12.5 10.5L7.5 16L12.5 21.5"
                className="stroke-paper"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M19.5 10.5L24.5 16L19.5 21.5"
                className="stroke-accent"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path
                d="M17.2 9.5L14.8 22.5"
                className="stroke-paper"
                strokeWidth="2.2"
                strokeLinecap="round"
            />
        </svg>
    );
}
