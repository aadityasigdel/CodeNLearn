import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BackendConnectionCard from "./components/BackendConnectionCard";
import Button from "./components/ui/Button";
import Card from "./components/ui/Card";
import Container from "./components/ui/Container";
import { Skeleton } from "./components/ui/Skeleton";
import StatusBanner from "./components/ui/StatusBanner";
import TextArea from "./components/ui/TextArea";
import { useAuth } from "./context/AuthContext";
import { useToast } from "./context/ToastContext";
import { practiceChallenges } from "./data/practice";
import { apiRequest } from "./services/apiClient";

const WeeklyRunner = lazy(() => import("./pages/Practice"));

const DIFFICULTY_TABS = ["all", "beginner", "intermediate", "advanced"];

function getIsoWeekNumber(date = new Date()) {
    const tmp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = tmp.getUTCDay() || 7;
    tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
    return Math.ceil(((tmp - yearStart) / 86400000 + 1) / 7);
}

export default function Challenges() {
    const navigate = useNavigate();
    const { user, isBackendConnected } = useAuth();
    const { showToast } = useToast();

    const [remoteChallenges, setRemoteChallenges] = useState([]);
    const [responses, setResponses] = useState({});
    const [completedChallenges, setCompletedChallenges] = useState([]);
    const [pendingChallenges, setPendingChallenges] = useState([]);
    const [activeTab, setActiveTab] = useState("all");
    const [isLoading, setIsLoading] = useState(isBackendConnected);
    const [statusMessage, setStatusMessage] = useState(null);
    const [activeWeeklyId, setActiveWeeklyId] = useState(null);

    const weeklyHardChallenges = useMemo(() => {
        const hardPool = practiceChallenges.filter((c) => c.difficulty === "Advanced" || c.difficulty === "Intermediate");
        if (hardPool.length === 0) return [];
        const week = getIsoWeekNumber();
        const start = week % hardPool.length;
        return [hardPool[start], hardPool[(start + 1) % hardPool.length], hardPool[(start + 2) % hardPool.length]];
    }, []);

    useEffect(() => {
        if (!isBackendConnected) {
            setRemoteChallenges([]);
            setCompletedChallenges([]);
            setIsLoading(false);
            return;
        }

        const fetchData = async () => {
            try {
                setIsLoading(true);
                const requests = [apiRequest("/api/challenges")];
                if (user) requests.push(apiRequest("/api/challenges/me/completed"));
                const [challengesData, completedData] = await Promise.all(requests);
                const list = Array.isArray(challengesData) ? challengesData : [];
                setRemoteChallenges(list);
                setCompletedChallenges(
                    Array.isArray(completedData) ? completedData.map((item) => item.challenge_id) : [],
                );
            } catch (error) {
                setStatusMessage({ type: "error", text: error.message || "Failed to load server challenges." });
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [isBackendConnected, user]);

    const handleResponseChange = (challengeId, value) => {
        setResponses((prev) => ({ ...prev, [challengeId]: value }));
    };

    const handleResponseSubmit = async (challengeId) => {
        if (!user) {
            navigate("/login");
            return;
        }

        if (completedChallenges.includes(challengeId) || pendingChallenges.includes(challengeId)) {
            setStatusMessage({
                type: "info",
                text: "A solution for this challenge is already submitted or approved.",
            });
            return;
        }

        const submitted_code = responses[challengeId];
        if (!submitted_code || submitted_code.trim() === "") {
            setStatusMessage({
                type: "error",
                text: "Please write a solution before submitting.",
            });
            return;
        }

        try {
            await apiRequest(`/api/challenges/${challengeId}/submissions`, {
                method: "POST",
                body: { submitted_code },
            });
            setPendingChallenges((previous) => [...new Set([...previous, challengeId])]);
            setStatusMessage({
                type: "success",
                text: "Solution submitted for human review. Browser-side tests are not server grading.",
            });
            showToast("Solution submitted for review.", { variant: "success" });
        } catch (error) {
            setStatusMessage({
                type: "error",
                text: error.message || "Submission failed. Please try again.",
            });
        }
    };

    const visibleChallenges =
        activeTab === "all"
            ? remoteChallenges
            : remoteChallenges.filter((item) => item.difficulty?.toLowerCase() === activeTab);

    return (
        <Container as="main" className="space-y-8 py-8">
            <header>
                <h1 className="text-title mb-1">Challenges &amp; Weekly Hard Tracks</h1>
                <p className="text-muted">
                    Run automated browser test suites instantly or submit solutions to a connected server for human-reviewed leaderboard points.
                </p>
            </header>

            {/* Weekly Hard Challenges (Automatic Browser Runner) */}
            <section aria-labelledby="weekly-hard-heading" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <p className="font-mono text-xs uppercase tracking-wide text-accent">
                            Week {getIsoWeekNumber()} · Automatic Verification
                        </p>
                        <h2 id="weekly-hard-heading" className="text-xl font-semibold">
                            Weekly Hard Challenges
                        </h2>
                    </div>
                    <Button as={Link} to="/practice" variant="secondary" size="sm">
                        Open Full Practice IDE
                    </Button>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    {weeklyHardChallenges.map((item) => (
                        <Card key={item.id} className="flex flex-col justify-between p-5">
                            <div>
                                <div className="mb-2 flex items-center justify-between gap-2">
                                    <span className="rounded-full bg-danger/15 px-2.5 py-0.5 font-mono text-xs font-medium text-danger">
                                        {item.difficulty}
                                    </span>
                                    <span className="font-mono text-xs uppercase text-muted">{item.language}</span>
                                </div>
                                <h3 className="text-lg font-semibold">{item.title}</h3>
                                <p className="mt-1.5 text-sm text-muted">{item.description}</p>
                            </div>
                            <Button
                                type="button"
                                size="sm"
                                className="mt-4 w-full"
                                onClick={() => setActiveWeeklyId(item.id)}
                            >
                                {activeWeeklyId === item.id ? "Running Below" : "Run Weekly Challenge"}
                            </Button>
                        </Card>
                    ))}
                </div>

                {activeWeeklyId && (
                    <div className="mt-6 rounded-card border border-line bg-raised p-4 shadow-raised">
                        <div className="mb-3 flex items-center justify-between border-b border-line pb-3">
                            <span className="font-mono text-xs font-semibold uppercase tracking-wide text-danger">
                                Weekly Challenge Runner
                            </span>
                            <Button type="button" variant="secondary" size="sm" onClick={() => setActiveWeeklyId(null)}>
                                Close Runner
                            </Button>
                        </div>
                        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
                            <WeeklyRunner key={activeWeeklyId} challengeIdOverride={activeWeeklyId} />
                        </Suspense>
                    </div>
                )}
            </section>

            {!isBackendConnected ? (
                <div className="space-y-6">
                    <Card className="space-y-4 p-8">
                        <StatusBanner variant="warning" title="Challenge Submissions Require Backend Connection">
                            Submitting work for leaderboard credit requires a connected backend account. You can still run
                            all Weekly Hard Challenges and Practice problems automatically in your browser.
                        </StatusBanner>
                        <div className="flex flex-wrap gap-3">
                            <Button as={Link} to="/login">
                                Sign In to Submit
                            </Button>
                            <Button as={Link} to="/practice" variant="secondary">
                                Open Coding Practice
                            </Button>
                        </div>
                    </Card>
                    <BackendConnectionCard />
                </div>
            ) : (
                <>
                    {statusMessage && (
                        <StatusBanner
                            variant={
                                statusMessage.type === "error"
                                    ? "error"
                                    : statusMessage.type === "success"
                                      ? "success"
                                      : "info"
                            }
                        >
                            {statusMessage.text}
                        </StatusBanner>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap gap-2" role="group" aria-label="Difficulty">
                            {DIFFICULTY_TABS.map((tab) => (
                                <Button
                                    key={tab}
                                    aria-pressed={activeTab === tab}
                                    variant={activeTab === tab ? "primary" : "secondary"}
                                    onClick={() => setActiveTab(tab)}
                                >
                                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                                </Button>
                            ))}
                        </div>
                        <span className="font-mono text-xs text-muted">
                            Showing {visibleChallenges.length} server challenge{visibleChallenges.length === 1 ? "" : "s"}
                        </span>
                    </div>

                    {isLoading ? (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading challenges">
                            <Skeleton className="h-56 w-full rounded-card" />
                            <Skeleton className="h-56 w-full rounded-card" />
                            <Skeleton className="h-56 w-full rounded-card" />
                        </div>
                    ) : visibleChallenges.length === 0 ? (
                        <Card className="p-8 text-center">
                            <h2 className="text-xl font-semibold">No server challenges published yet</h2>
                            <p className="mt-2 text-sm text-muted">
                                Administrators can add challenges from the Admin dashboard, or you can solve automated challenges above.
                            </p>
                            <Button as={Link} to="/practice" className="mt-4">
                                Open Coding Practice
                            </Button>
                        </Card>
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {visibleChallenges.map((challenge) => {
                                const isDone = completedChallenges.includes(challenge.id);
                                const isPending = pendingChallenges.includes(challenge.id);
                                return (
                                    <Card key={challenge.id} className="flex flex-col justify-between p-6">
                                        <div>
                                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                                <span className="rounded-full bg-sunken px-2.5 py-0.5 font-mono text-xs uppercase text-muted">
                                                    {challenge.difficulty}
                                                </span>
                                                {(isDone || isPending) && (
                                                    <span className="rounded-full bg-ok/15 px-2.5 py-0.5 font-mono text-xs font-medium text-ok">
                                                        {isDone ? "Approved" : "Pending Review"}
                                                    </span>
                                                )}
                                            </div>
                                            <h2 className="text-lg font-semibold">{challenge.title}</h2>
                                            <p className="mt-2 whitespace-pre-line text-sm text-muted">{challenge.description}</p>
                                        </div>

                                        {!isDone && !isPending && (
                                            <div className="mt-4 space-y-3 border-t border-line pt-4">
                                                <TextArea
                                                    id={`solution-${challenge.id}`}
                                                    label="Your Solution"
                                                    rows={4}
                                                    value={responses[challenge.id] || ""}
                                                    onChange={(e) => handleResponseChange(challenge.id, e.target.value)}
                                                    placeholder="Paste or write your solution for admin review..."
                                                />
                                                <Button className="w-full" onClick={() => handleResponseSubmit(challenge.id)}>
                                                    {user ? "Submit for Review" : "Sign in to Submit"}
                                                </Button>
                                            </div>
                                        )}
                                    </Card>
                                );
                            })}
                        </div>
                    )}
                </>
            )}
        </Container>
    );
}
