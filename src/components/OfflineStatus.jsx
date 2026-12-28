import { useEffect, useState } from "react";

export default function OfflineStatus() {
    const [online, setOnline] = useState(() => navigator.onLine);

    useEffect(() => {
        const handleOnline = () => setOnline(true);
        const handleOffline = () => setOnline(false);
        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);
        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
        };
    }, []);

    if (online) return null;
    return (
        <div className="border-b border-warn/30 bg-warn/10 px-4 py-2 text-center text-xs font-medium text-ink" role="status">
            Offline mode: saved lessons, PDFs, quizzes, notes, and bookmarks remain available. Account and server features need internet.
        </div>
    );
}
