// Accessible skeleton placeholders respecting prefers-reduced-motion.

// eslint-disable-next-line react/prop-types
export function Skeleton({ className = "" }) {
    return (
        <div
            aria-hidden="true"
            className={`animate-pulse rounded-control bg-sunken motion-reduce:animate-none ${className}`}
        />
    );
}

// eslint-disable-next-line react/prop-types
export function PageSkeleton({ label = "Loading content" }) {
    return (
        <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8" role="status" aria-label={label}>
            <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-9 w-72 max-w-full" />
                <Skeleton className="h-4 w-96 max-w-full" />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
                <Skeleton className="h-40 w-full rounded-card" />
                <Skeleton className="h-40 w-full rounded-card" />
                <Skeleton className="h-40 w-full rounded-card" />
            </div>
        </main>
    );
}
