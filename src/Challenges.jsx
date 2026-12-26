import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BackendConnectionCard from "./components/BackendConnectionCard";
import Button from "./components/ui/Button";
import Card from "./components/ui/Card";
import Container from "./components/ui/Container";
import StatusBanner from "./components/ui/StatusBanner";
import TextArea from "./components/ui/TextArea";
import { useAuth } from "./context/AuthContext";
import { useStudySpace } from "./context/StudySpaceContext";
import { practiceChallenges } from "./data/practice";
import { apiRequest } from "./services/apiClient";

const DIFFICULTY_TABS = ["all", "beginner", "intermediate", "advanced"];

export default function Challenges() {
    const navigate = useNavigate();
    const { user, isBackendConnected } = useAuth();
    const { studySpace } = useStudySpace();

    const [remoteChallenges, setRemoteChallenges] = useState([]);
    const [responses, setResponses] = useState({});
    const [completedChallenges, setCompletedChallenges] = useState([]);
    const [pendingChallenges, setPendingChallenges] = useState([]);
    const [activeTab, setActiveTab] = useState("all");
    const [isLoading, setIsLoading] = useState(isBackendConnected);
    const [statusMessage, setStatusMessage] = useState(null);
    const [showConnection, setShowConnection] = useState(false);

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
        if (!isBackendConnected) {
            navigate(`/practice?challenge=${encodeURIComponent(challengeId)}`);
            return;
        }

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
        } catch (error) {
            setStatusMessage({
                type: "error",
                text: error.message || "Submission failed. Please try again.",
            });
        }
    };

    const sourceList = isBackendConnected
        ? remoteChallenges.map((c) => ({ ...c, source: "server" }))
        : practiceChallenges.map((c) => ({
              id: c.id,
              title: c.title,
              description: c.description,
              difficulty: c.difficulty,
              language: c.language,
              tags: c.tags || [],
              source: "local",
          }));

    const visibleChallenges =
        activeTab === "all"
            ? sourceList
            : sourceList.filter((item) => item.difficulty?.toLowerCase() === activeTab);

    return (
        <Container as="main" className="py-8">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-title mb-1">Coding Challenges</h1>
                    <p className="text-muted">
                        {isBackendConnected
                            ? "Live server challenges backed by human submission review and verified points."
                            : "Interactive browser-executed challenges tracked locally in your Study Space."}
                    </p>
                </div>
                {!isBackendConnected && (
                    <Button variant="secondary" onClick={() => setShowConnection((prev) => !prev)}>
                        {showConnection ? "Hide Server Setup" : "Connect Backend for Review"}
                    </Button>
                )}
            </div>

            {showConnection && <div className="mb-6"><BackendConnectionCard compact /></div>}

            {statusMessage && (
                <StatusBanner
                    variant={
                        statusMessage.type === "error"
                            ? "error"
                            : statusMessage.type === "success"
                              ? "success"
                              : "info"
                    }
                    className="mb-6"
                >
                    {statusMessage.text}
                </StatusBanner>
            )}

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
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
                    Showing {visibleChallenges.length} challenge{visibleChallenges.length === 1 ? "" : "s"}
                </span>
            </div>

            {isLoading ? (
                <div className="flex justify-center py-20">
                    <div
                        className="h-12 w-12 animate-spin rounded-full border-4 border-accent border-t-transparent motion-reduce:animate-none"
                        role="status"
                        aria-label="Loading challenges"
                    />
                </div>
            ) : visibleChallenges.length === 0 ? (
                <Card className="p-8 text-center">
                    <h2 className="text-xl font-semibold">No matching challenges</h2>
                    <p className="mt-2 text-sm text-muted">
                        Try another difficulty filter or open the Coding Practice workspace directly.
                    </p>
                    <div className="mt-4 flex justify-center gap-3">
                        <Button variant="secondary" onClick={() => setActiveTab("all")}>
                            Show All Difficulties
                        </Button>
                        <Button as={Link} to="/practice">
                            Open Coding Practice
                        </Button>
                    </div>
                </Card>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {visibleChallenges.map((challenge) => {
                        if (challenge.source === "local") {
                            const attempt = studySpace.codingAttempts?.[challenge.id];
                            const passed = attempt?.lastStatus === "passed";
                            return (
                                <Card key={challenge.id} className="flex flex-col justify-between p-6">
                                    <div>
                                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                            <span className="rounded-full bg-sunken px-2.5 py-0.5 font-mono text-xs uppercase text-muted">
                                                {challenge.difficulty} · {challenge.language}
                                            </span>
                                            {attempt && (
                                                <span
                                                    className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-medium ${
                                                        passed ? "bg-ok/15 text-ok" : "bg-warn/15 text-warn"
                                                    }`}
                                                >
                                                    {passed
                                                        ? `Passed (${attempt.bestPassed}/${attempt.total})`
                                                        : `Best ${attempt.bestPassed}/${attempt.total}`}
                                                </span>
                                            )}
                                        </div>
                                        <h2 className="text-lg font-semibold">{challenge.title}</h2>
                                        <p className="mt-2 text-sm text-muted">{challenge.description}</p>
                                    </div>

                                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-4">
                                        <span className="font-mono text-xs text-muted">
                                            {(challenge.tags || []).slice(0, 2).join(" · ") || "Visible test suite"}
                                        </span>
                                        <Button as={Link} to={`/practice?challenge=${encodeURIComponent(challenge.id)}`}>
                                            {passed ? "Review Code" : "Solve Challenge"}
                                        </Button>
                                    </div>
                                </Card>
                            );
                        }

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
        </Container>
    );
}
