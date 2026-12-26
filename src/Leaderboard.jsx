import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import BackendConnectionCard from "./components/BackendConnectionCard";
import Button from "./components/ui/Button";
import Card from "./components/ui/Card";
import Container from "./components/ui/Container";
import StatusBanner from "./components/ui/StatusBanner";
import TextField from "./components/ui/TextField";
import { useAuth } from "./context/AuthContext";
import { useStudySpace } from "./context/StudySpaceContext";
import { COURSES } from "./data/courses";
import { INTERVIEW_TRACKS } from "./data/interviews";
import { practiceChallenges } from "./data/practice";
import { apiRequest } from "./services/apiClient";
import { calculateInterviewReadiness } from "./services/interviewInsights";

export default function Leaderboard() {
    const { user: currentUser, isBackendConnected } = useAuth();
    const { studySpace } = useStudySpace();
    const [leaderboardData, setLeaderboardData] = useState([]);
    const [loading, setLoading] = useState(isBackendConnected);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [showConnection, setShowConnection] = useState(false);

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

    const localSummary = useMemo(() => {
        const allLessons = COURSES.flatMap((course) => course.lessons);
        const lessonsDone = allLessons.filter(
            (lesson) => studySpace.progress.lessons[lesson.id]?.completed,
        ).length;
        const quizList = Object.values(studySpace.progress.quizzes || {});
        const quizzesDone = quizList.filter((q) => q.total > 0 && q.bestScore > 0).length;
        const challengesDone = practiceChallenges.filter(
            (c) => studySpace.codingAttempts?.[c.id]?.lastStatus === "passed",
        ).length;
        const readiness = calculateInterviewReadiness(INTERVIEW_TRACKS, studySpace);
        const avgReadiness =
            readiness.length > 0
                ? Math.round(readiness.reduce((sum, item) => sum + item.score, 0) / readiness.length)
                : 0;
        const mockCount = (studySpace.mockInterviewHistory || []).length;

        const breakdown = [
            {
                category: "Lessons Completed",
                progress: `${lessonsDone} / ${allLessons.length} across ${COURSES.length} languages`,
                points: lessonsDone * 10,
                href: "/lessons",
            },
            {
                category: "Quizzes Attempted",
                progress: `${quizzesDone} active`,
                points: quizzesDone * 15,
                href: "/study",
            },
            {
                category: "Coding Practice Passed",
                progress: `${challengesDone} / ${practiceChallenges.length}`,
                points: challengesDone * 25,
                href: "/practice",
            },
            {
                category: "Mock Interviews Completed",
                progress: `${mockCount} logged · ${avgReadiness}% readiness`,
                points: mockCount * 20,
                href: "/interview",
            },
        ];

        const totalPoints = breakdown.reduce((sum, row) => sum + row.points, 0);
        return { breakdown, totalPoints };
    }, [studySpace]);

    const visibleGlobalRows = useMemo(() => {
        const term = searchQuery.trim().toLowerCase();
        if (!term) return leaderboardData;
        return leaderboardData.filter((entry) => (entry.username || "").toLowerCase().includes(term));
    }, [leaderboardData, searchQuery]);

    return (
        <Container as="main" className="max-w-4xl space-y-6 py-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-title mb-1">{isBackendConnected ? "Global Leaderboard" : "Mastery Standings"}</h1>
                    <p className="text-muted">
                        {isBackendConnected
                            ? "Live rankings backed by verified human-reviewed challenge approvals."
                            : "Live mastery points tracked on this device across lessons, quizzes, coding tests, and interview mocks."}
                    </p>
                </div>
                {!isBackendConnected && (
                    <Button variant="secondary" onClick={() => setShowConnection((prev) => !prev)}>
                        {showConnection ? "Hide Server Setup" : "Connect Backend for Global Rank"}
                    </Button>
                )}
            </div>

            {showConnection && <BackendConnectionCard compact />}

            <Card className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
                    <div>
                        <p className="font-mono text-xs uppercase tracking-wide text-muted">Personal Local Score</p>
                        <p className="font-display text-3xl font-bold">{localSummary.totalPoints} pts</p>
                    </div>
                    <Button as={Link} to="/practice">
                        Earn More Points in Practice
                    </Button>
                </div>
                <ul className="mt-4 divide-y divide-line">
                    {localSummary.breakdown.map((row) => (
                        <li key={row.category} className="flex flex-wrap items-center justify-between gap-2 py-3">
                            <div>
                                <Link to={row.href} className="font-medium text-accent hover:underline">
                                    {row.category}
                                </Link>
                                <p className="text-xs text-muted">{row.progress}</p>
                            </div>
                            <span className="font-mono text-sm font-semibold">+{row.points} pts</span>
                        </li>
                    ))}
                </ul>
            </Card>

            {isBackendConnected && (
                <section aria-labelledby="global-rankings-heading" className="space-y-4">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <h2 id="global-rankings-heading" className="text-xl font-semibold">
                            Top Coders (Server Verified)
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
