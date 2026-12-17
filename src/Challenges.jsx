import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "./components/ui/Button";
import Card from "./components/ui/Card";
import Container from "./components/ui/Container";
import StatusBanner from "./components/ui/StatusBanner";
import TextArea from "./components/ui/TextArea";
import { useAuth } from "./context/AuthContext";
import { apiRequest } from "./services/apiClient";
import { isBackendConfigured } from "./services/apiConfig";

export default function Challenges() {
    const navigate = useNavigate();
    const [challenges, setChallenges] = useState({
        beginner: [],
        intermediate: [],
        advanced: [],
    });
    const [responses, setResponses] = useState({});
    const [completedChallenges, setCompletedChallenges] = useState([]);
    const [pendingChallenges, setPendingChallenges] = useState([]);
    const [activeTab, setActiveTab] = useState("all");
    const [isLoading, setIsLoading] = useState(true);
    const [statusMessage, setStatusMessage] = useState(null);
    const { user } = useAuth();
    const isBackendAvailable = isBackendConfigured();

    useEffect(() => {
        if (!isBackendAvailable) {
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
                const categorizedChallenges = {
                    beginner: list.filter(c => c.difficulty === "Beginner"),
                    intermediate: list.filter(c => c.difficulty === "Intermediate"),
                    advanced: list.filter(c => c.difficulty === "Advanced"),
                };
                setChallenges(categorizedChallenges);

                setCompletedChallenges(
                    Array.isArray(completedData) ? completedData.map((item) => item.challenge_id) : [],
                );
            } catch (error) {
                setStatusMessage({ type: "error", text: error.message || "Failed to load challenges." });
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [isBackendAvailable, user]);

    const handleResponseChange = (challengeId, value) => {
        setResponses(prev => ({ ...prev, [challengeId]: value }));
    };

    const handleResponseSubmit = async (challengeId) => {
        if (!isBackendAvailable) {
            setStatusMessage({
                type: "info",
                text: "Challenge submission is deferred in standalone mode (Phase 7 / R6).",
            });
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

    const getFilteredChallenges = () => {
        switch (activeTab) {
            case "beginner": return challenges.beginner;
            case "intermediate": return challenges.intermediate;
            case "advanced": return challenges.advanced;
            default: return [...challenges.beginner, ...challenges.intermediate, ...challenges.advanced];
        }
    };

    const visibleChallenges = getFilteredChallenges();

    return (
        <Container as="main" className="py-8">
            <h1 className="text-title mb-1">Coding Challenges</h1>
            <p className="mb-6 text-muted">Test your skills</p>

            {!isBackendAvailable && (
                <StatusBanner variant="warning" title="Standalone Mode" className="mb-6">
                    These shared challenge submissions require the Phase 7 backend. You can still practice locally with visible browser tests.{" "}
                    <Link to="/practice" className="font-medium underline">Open Coding Practice</Link>.
                </StatusBanner>
            )}

            {statusMessage && (
                <StatusBanner
                    variant={statusMessage.type === "error" ? "error" : statusMessage.type === "success" ? "success" : "info"}
                    className="mb-6"
                >
                    {statusMessage.text}
                </StatusBanner>
            )}

            <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Difficulty">
                {["all", "beginner", "intermediate", "advanced"].map((tab) => (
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

            {isLoading ? (
                <div className="flex justify-center py-20">
                    <div
                        className="h-12 w-12 animate-spin rounded-full border-4 border-accent border-t-transparent motion-reduce:animate-none"
                        role="status"
                        aria-label="Loading challenges"
                    ></div>
                </div>
            ) : visibleChallenges.length === 0 ? (
                <Card className="py-16 text-center">
                    <p>No challenges found.</p>
                </Card>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {visibleChallenges.map((challenge) => {
                        const isCompleted = completedChallenges.includes(challenge.id);
                        const isPending = pendingChallenges.includes(challenge.id);
                        const isSubmitted = isCompleted || isPending;
                        const fieldId = `solution-${challenge.id}`;
                        return (
                            <Card key={challenge.id} as="article" className="p-4">
                                <div className="mb-2 flex items-start justify-between gap-2">
                                    <h2 className="text-lg font-bold">{challenge.title}</h2>
                                    {isSubmitted && (
                                        <span className="rounded-control bg-ok/10 px-2 py-1 text-xs font-medium text-ok">
                                            {isPending ? "Pending review" : "Approved"}
                                        </span>
                                    )}
                                </div>

                                <p className="mb-3">{challenge.description}</p>
                                <p className="mb-3 text-sm text-muted">
                                    {new Date(challenge.created_at).toLocaleDateString()}
                                </p>

                                <TextArea
                                    id={fieldId}
                                    label="Your Solution"
                                    className="mb-3"
                                    controlClassName="p-2 font-mono text-sm"
                                    rows={4}
                                    placeholder={isSubmitted ? "Solution submitted" : "Write your code..."}
                                    value={responses[challenge.id] || ""}
                                    onChange={(e) => handleResponseChange(challenge.id, e.target.value)}
                                    disabled={isSubmitted}
                                />

                                <Button
                                    className="w-full"
                                    variant={isSubmitted ? "secondary" : "primary"}
                                    onClick={() => handleResponseSubmit(challenge.id)}
                                    disabled={isSubmitted}
                                >
                                    {isCompleted ? "Approved" : isPending ? "Pending review" : "Submit Solution"}
                                </Button>
                            </Card>
                        );
                    })}
                </div>
            )}
        </Container>
    );
}
