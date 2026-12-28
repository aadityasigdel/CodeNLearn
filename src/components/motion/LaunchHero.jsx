/* eslint-disable react/prop-types */
// Flat-vector launch/business hero: angled rocket, flickering thruster flame,
// dash-flowing trajectory arc, drifting orbital nodes, background stars.
// Use on marketing/landing surfaces in place of a stock illustration.

export default function LaunchHero({ className = "" }) {
    return (
        <svg
            width="220"
            height="170"
            viewBox="0 0 280 220"
            fill="none"
            aria-hidden="true"
            className={className}
        >
            <circle cx="36" cy="30" r="1.6" className="fill-warn motion-safe:animate-twinkle motion-reduce:animate-none" style={{ transformOrigin: "center" }} />
            <circle
                cx="240"
                cy="50"
                r="1.4"
                className="fill-warn motion-safe:animate-twinkle motion-reduce:animate-none"
                style={{ transformOrigin: "center", animationDelay: "1s" }}
            />
            <circle cx="210" cy="160" r="1.6" className="fill-warn motion-safe:animate-twinkle motion-reduce:animate-none" style={{ transformOrigin: "center" }} />
            <circle
                cx="60"
                cy="170"
                r="1.3"
                className="fill-warn motion-safe:animate-twinkle motion-reduce:animate-none"
                style={{ transformOrigin: "center", animationDelay: "1s" }}
            />

            <path d="M40 180 L90 130" className="stroke-line" strokeWidth="6" strokeLinecap="round" opacity=".7" />
            <path d="M90 130 L140 150" className="stroke-line" strokeWidth="6" strokeLinecap="round" opacity=".7" />
            <path d="M140 150 L185 100" className="stroke-line" strokeWidth="6" strokeLinecap="round" opacity=".7" />

            <path
                d="M60 190 Q 140 170 150 60"
                className="stroke-accent motion-safe:animate-pulse motion-reduce:animate-none"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="6 7"
            />

            <circle cx="205" cy="70" r="4" className="fill-accent/15 stroke-accent motion-safe:animate-float-y motion-reduce:animate-none" strokeWidth="1.5" style={{ transformOrigin: "center" }} />
            <circle
                cx="222"
                cy="100"
                r="3"
                className="fill-accent/15 stroke-accent motion-safe:animate-float-y motion-reduce:animate-none"
                strokeWidth="1.5"
                style={{ transformOrigin: "center", animationDelay: "1.3s" }}
            />

            <g
                transform="translate(150,90) rotate(28)"
                className="motion-safe:animate-float-y motion-reduce:animate-none"
                style={{ transformOrigin: "150px 90px" }}
            >
                <path d="M-7 34 Q0 58 7 34 Q0 44 -7 34Z" className="fill-warn motion-safe:animate-pulse motion-reduce:animate-none" opacity=".85" style={{ transformOrigin: "50% 0%" }} />
                <path d="M-4 32 Q0 48 4 32 Q0 39 -4 32Z" className="fill-warn/70" />
                <path d="M0 -34 C14 -20 14 14 6 28 L-6 28 C-14 14 -14 -20 0 -34Z" className="fill-raised stroke-ink" strokeWidth="1.6" />
                <path d="M-6 10 L-16 24 L-6 22Z" className="fill-accent" />
                <path d="M6 10 L16 24 L6 22Z" className="fill-accent" />
                <circle cx="0" cy="-8" r="5.5" className="fill-accent/15 stroke-accent" strokeWidth="1.6" />
            </g>
        </svg>
    );
}
