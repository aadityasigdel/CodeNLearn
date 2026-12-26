import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import BackendConnectionCard from "./components/BackendConnectionCard";
import Button from "./components/ui/Button";
import Card from "./components/ui/Card";
import Container from "./components/ui/Container";
import StatusBanner from "./components/ui/StatusBanner";
import TextField from "./components/ui/TextField";
import { useAuth } from "./context/AuthContext";
import { apiRequest } from "./services/apiClient";

export default function Leaderboard() {
    const { user: currentUser, isBackendConnected } = useAuth();
    const [leaderboardData, setLeaderboardData] = useState([]);
    const [loading, setLoading] = useState(isBackendConnected);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        if (!isBackendConnected) {
            setLeaderboardData([]);
            setError(null);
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
    }, [isBackendConnected]);

    const visibleGlobalRows = useMemo(() => {
        const term = searchQuery.trim().toLowerCase();
        if (!term) return leaderboardData;
        return leaderboardData.filter((entry) => (entry.username || "").toLowerCase().includes(term));
    }, [leaderboardData, searchQuery]);

    return (
        <Container as="main" className="max-w-4xl space-y-6 py-8">
            <header>
                <h1 className="text-title mb-1">Global Leaderboard</h1>
                <p className="text-muted">Ranked exclusively by server-verified, human-reviewed challenge approvals.</p>
            </header>

            {!isBackendConnected ? (
                <div className="space-y-6">
                    <Card className="space-y-4 p-8">
                        <StatusBanner variant="warning" title="Global Leaderboard Requires Backend Connection">
                            Rankings are authoritative and computed from verified server accounts only—guest users cannot
                            earn leaderboard points. Connect your backend server and sign in to compete.
                        </StatusBanner>
                        <div className="flex flex-wrap gap-3">
                            <Button as={Link} to="/login">
                                Sign In to Compete
                            </Button>
                            <Button as={Link} to="/practice" variant="secondary">
                                Practice Locally
                            </Button>
                        </div>
                    </Card>
                    <BackendConnectionCard />
                </div>
            ) : (
                <section aria-labelledby="global-rankings-heading" className="space-y-4">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <h2 id="global-rankings-heading" className="text-xl font-semibold">
                            Top Coders
                        </h2>
                        <div className="w-full sm:w-64">
                            <TextField
                                id="leaderboard-search"
                                label="Filter by username"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search coder..."
                            />
                        </div>
                    </div>

                    {loading && (
                        <div className="flex justify-center py-12">
                            <div
                                className="h-12 w-12 animate-spin rounded-full border-4 border-accent border-t-transparent motion-reduce:animate-none"
                                role="status"
                                aria-label="Loading leaderboard"
                            />
                        </div>
                    )}

                    {error && (
                        <StatusBanner variant="error" title="Error loading leaderboard">
                            {error}
                        </StatusBanner>
                    )}

                    {!loading && !error && (
                        visibleGlobalRows.length > 0 ? (
                            <Card className="overflow-x-auto p-0">
                                <table className="w-full text-left">
                                    <caption className="sr-only">Leaderboard ranked by score</caption>
                                    <thead className="border-b border-line bg-sunken text-sm">
                                        <tr>
                                            <th scope="col" className="w-20 px-4 py-3 text-center font-semibold">
                                                Rank
                                            </th>
                                            <th scope="col" className="px-4 py-3 font-semibold">
                                                Coder
                                            </th>
                                            <th scope="col" className="px-4 py-3 text-right font-semibold">
                                                Verified Score
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {visibleGlobalRows.map((entry, index) => {
                                            const isSelf = currentUser && entry?.id === currentUser.id;
                                            return (
                                                <tr
                                                    key={entry?.id ?? index}
                                                    className={`border-b border-line last:border-0 ${isSelf ? "bg-accent/5" : ""}`}
                                                >
                                                    <td
                                                        className={`px-4 py-3 text-center font-mono text-lg font-bold ${
                                                            index < 3 ? "text-accent" : "text-muted"
                                                        }`}
                                                    >
                                                        #{index + 1}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <p className="font-semibold">
                                                            {entry?.username || "Anonymous"}
                                                            {isSelf ? " (You)" : ""}
                                                        </p>
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-mono font-semibold">
                                                        {entry?.score ?? 0} pts
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </Card>
                        ) : (
                            <Card className="p-6 text-center text-sm text-muted">
                                {leaderboardData.length === 0
                                    ? "No approved server submissions yet."
                                    : "No coders matched your filter."}
                            </Card>
                        )
                    )}
                </section>
            )}
        </Container>
    );
}
