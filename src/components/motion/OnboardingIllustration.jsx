/* eslint-disable react/prop-types */
// Calm empty-state illustration: layered card stack, hovering magnifying glass,
// dashed rotating search ring, twinkling accent sparkles. Use for "no results"
// or "nothing here yet" states (e.g. empty submissions, empty search results).

export default function OnboardingIllustration({ className = "" }) {
    return (
        <svg
            width="200"
            height="150"
            viewBox="0 0 200 150"
            fill="none"
            aria-hidden="true"
            className={className}
        >
            <ellipse cx="100" cy="118" rx="38" ry="7" className="fill-ink/15 motion-safe:animate-pulse motion-reduce:animate-none" />
            <circle
                cx="100"
                cy="72"
                r="46"
                className="stroke-accent/40 motion-safe:animate-spin motion-reduce:animate-none"
                strokeWidth="1.4"
                strokeDasharray="3 6"
                style={{ transformOrigin: "center", animationDuration: "9s" }}
            />
            <rect x="68" y="78" width="64" height="44" rx="6" className="fill-raised stroke-line" />
            <g className="motion-safe:animate-float-y motion-reduce:animate-none" style={{ transformOrigin: "center" }}>
                <rect x="60" y="64" width="64" height="44" rx="6" className="fill-accent/10 stroke-accent" strokeWidth="1.2" />
                <line x1="70" y1="76" x2="104" y2="76" className="stroke-accent" strokeWidth="2" strokeLinecap="round" opacity=".6" />
                <line x1="70" y1="84" x2="96" y2="84" className="stroke-accent" strokeWidth="2" strokeLinecap="round" opacity=".4" />
                <line x1="70" y1="92" x2="100" y2="92" className="stroke-accent" strokeWidth="2" strokeLinecap="round" opacity=".4" />
            </g>
            <g
                className="motion-safe:animate-float-y motion-reduce:animate-none"
                style={{ transformOrigin: "center", animationDelay: "0.3s" }}
            >
                <circle cx="118" cy="58" r="12" className="fill-raised stroke-accent" strokeWidth="2.5" />
                <line x1="127" y1="67" x2="136" y2="76" className="stroke-accent" strokeWidth="3" strokeLinecap="round" />
            </g>
            <circle cx="44" cy="40" r="2" className="fill-warn motion-safe:animate-twinkle motion-reduce:animate-none" style={{ transformOrigin: "center" }} />
            <circle
                cx="156"
                cy="34"
                r="1.6"
                className="fill-warn motion-safe:animate-twinkle motion-reduce:animate-none"
                style={{ transformOrigin: "center", animationDelay: "0.6s" }}
            />
            <circle
                cx="150"
                cy="100"
                r="1.8"
                className="fill-warn motion-safe:animate-twinkle motion-reduce:animate-none"
                style={{ transformOrigin: "center", animationDelay: "1.2s" }}
            />
        </svg>
    );
}
