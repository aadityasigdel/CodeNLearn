import { useEffect, useState } from "react";
import Card from "./components/ui/Card";
import Container from "./components/ui/Container";
import StatusBanner from "./components/ui/StatusBanner";
import { apiRequest } from "./services/apiClient";
import { isBackendConfigured } from "./services/apiConfig";

export default function Leaderboard() {
    const [leaderboardData, setLeaderboardData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const isBackendAvailable = isBackendConfigured();

    useEffect(() => {
        if (!isBackendAvailable) {
            setLoading(false);
            return;
        }

        const fetchLeaderboard = async () => {
            try {
                setLoading(true);
                const data = await apiRequest("/api/leaderboard");
                setLeaderboardData(Array.isArray(data) ? data : []);
                setError(null);
            } catch (err) {
                setError(err.message);
                setLeaderboardData([]);
            } finally {
                setLoading(false);
            }
        };

        fetchLeaderboard();
    }, [isBackendAvailable]);

    return (
        <Container as="main" className="max-w-4xl py-8">
            <h1 className="text-title mb-1">Top Coders</h1>
            <p className="mb-8 text-muted">Ranked by approved human-reviewed challenge submissions.</p>

            {!isBackendAvailable && (
                <StatusBanner variant="warning" title="Shared Leaderboard Deferred (Standalone Mode)" className="mb-6">
                    Global rankings require the Phase 7 (R6) backend service. Local Python lessons and quizzes remain fully available.
                </StatusBanner>
            )}

            {loading && (
                <div className="flex justify-center py-16">
                    <div
                        className="h-12 w-12 animate-spin rounded-full border-4 border-accent border-t-transparent motion-reduce:animate-none"
                        role="status"
                        aria-label="Loading leaderboard"
                    ></div>
                </div>
            )}

            {error && (
                <StatusBanner variant="error" title="Error loading leaderboard" className="mb-6">
                    {error}
                </StatusBanner>
            )}

            {!loading && !error && (
                <>
                    {leaderboardData.length > 0 ? (
                        <Card className="overflow-x-auto p-0">
                            <table className="w-full text-left">
                                <caption className="sr-only">Leaderboard ranked by score</caption>
                                <thead className="border-b border-line bg-sunken text-sm">
                                    <tr>
                                        <th scope="col" className="w-20 px-4 py-3 text-center font-semibold">
                                            Rank
                                        </th>
                                        <th scope="col" className="px-4 py-3 font-semibold">
                                            Name
                                        </th>
                                        <th scope="col" className="px-4 py-3 text-right font-semibold">
                                            Score
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {leaderboardData.map((user, index) => (
                                        <tr key={user?.id ?? index} className="border-b border-line last:border-0">
                                            <td
                                                className={`px-4 py-3 text-center font-mono text-lg font-bold ${
                                                    index < 3 ? "text-accent" : "text-muted"
                                                }`}
                                            >
                                                {index + 1}
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="font-semibold">{user?.username || "Anonymous"}</p>
                                            </td>
                                            <td className="px-4 py-3 text-right font-mono font-semibold">
                                                {user?.score ?? 0} pts
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </Card>
                    ) : (
                        <div className="rounded-card border-2 border-dashed border-line py-12 text-center">
                            <h2 className="mb-2 text-lg font-medium">No rankings yet</h2>
                            <p className="text-muted">Complete challenges to appear on the leaderboard</p>
                        </div>
                    )}
                </>
            )}
        </Container>
    );
}
