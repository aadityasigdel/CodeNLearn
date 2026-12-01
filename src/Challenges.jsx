import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navigation from "./Navigation";

export default function Challenges() {
    const navigate = useNavigate();
    const [challenges, setChallenges] = useState({
        beginner: [],
        intermediate: [],
        advanced: [],
    });
    const [responses, setResponses] = useState({});
    const [completedChallenges, setCompletedChallenges] = useState([]);
    const [activeTab, setActiveTab] = useState("all");
    const [isLoading, setIsLoading] = useState(true);
    const [statusMessage, setStatusMessage] = useState(null);
    const apiBaseUrl = import.meta.env.VITE_API_URL?.trim() || "";
    const isBackendAvailable = Boolean(apiBaseUrl);

    useEffect(() => {
        if (!isBackendAvailable) {
            setIsLoading(false);
            return;
        }

        const fetchData = async () => {
            try {
                setIsLoading(true);
                const token = localStorage.getItem("token");
                const requests = [fetch(`${apiBaseUrl}/api/challenges`)];
                if (token) {
                    requests.push(
                        fetch(`${apiBaseUrl}/api/completed-challenges`, {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        })
                    );
                }

                const [challengesRes, completedRes] = await Promise.all(requests);

                const challengesData = await challengesRes.json();
                const list = Array.isArray(challengesData) ? challengesData : [];
                const categorizedChallenges = {
                    beginner: list.filter(c => c.difficulty === "Beginner"),
                    intermediate: list.filter(c => c.difficulty === "Intermediate"),
                    advanced: list.filter(c => c.difficulty === "Advanced"),
                };
                setChallenges(categorizedChallenges);

                if (completedRes && completedRes.ok) {
                    const completedData = await completedRes.json();
                    if (Array.isArray(completedData)) {
                        setCompletedChallenges(completedData.map(item => item.challenge_id));
                    }
                }
            } catch (error) {
                console.error("Error fetching data:", error);
                setStatusMessage({ type: "error", text: "Failed to load challenges." });
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [apiBaseUrl, isBackendAvailable]);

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

        if (completedChallenges.includes(challengeId)) {
            setStatusMessage({
                type: "info",
                text: "You have already submitted a solution for this challenge.",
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
            const token = localStorage.getItem("token");
            if (!token) {
                navigate("/login");
                return;
            }

            const response = await fetch(
                `${apiBaseUrl}/api/challenges/${challengeId}/submit`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ submitted_code }),
                }
            );

            const data = await response.json();
            if (response.ok) {
                setStatusMessage({
                    type: "success",
                    text: data.message || "Solution submitted successfully!",
                });
                setCompletedChallenges(prev => [...prev, challengeId]);
            } else {
                setStatusMessage({
                    type: "error",
                    text: data.message || "Error submitting solution",
                });
            }
        } catch (error) {
            console.error("Error submitting solution:", error);
            setStatusMessage({
                type: "error",
                text: "Submission failed. Please try again.",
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

    
    return (
        <div className="min-h-screen bg-gray-50">
            <div className="sticky top-0 bg-white shadow z-50">
                <Navigation />
            </div>

            <div className="container mx-auto p-8 ">
                <div className="text-center mb-8 ">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                        Coding Challenges
                    </h1>
                    <p className="text-gray-900">
                        Test your skills 
                    </p>
                </div>

                {!isBackendAvailable && (
                    <div className="bg-amber-50 border-l-4 border-amber-500 text-amber-900 p-4 rounded mb-6">
                        <p className="font-semibold">Standalone Mode — Coding Practice Coming in R3</p>
                        <p className="text-sm mt-1">
                            In-browser Coding Practice (CodeMirror + Web Workers) is planned for Release R3 (Phase 4), and server-side challenge submission is deferred until Phase 7 (R6).
                        </p>
                    </div>
                )}

                {statusMessage && (
                    <div
                        role="status"
                        className={`border-l-4 p-4 rounded mb-6 ${
                            statusMessage.type === "error"
                                ? "bg-red-50 border-red-500 text-red-800"
                                : statusMessage.type === "success"
                                ? "bg-green-50 border-green-500 text-green-800"
                                : "bg-blue-50 border-blue-500 text-blue-800"
                        }`}
                    >
                        {statusMessage.text}
                    </div>
                )}

                <div className="mb-6 flex flex-col md:flex-row gap-4 justify-between items-center ">
                    <div className="flex gap-2">
                        {["all", "beginner", "intermediate", "advanced"].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`p-2 rounded-lg ${activeTab === tab
                                    ? "bg-blue-600 text-white"
                                    : "bg-white text-gray-700"}`}
                            >
                                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex justify-center py-20 ">
                        <div
                            className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"
                            role="status"
                            aria-label="Loading challenges"
                        ></div>
                    </div>
                ) : getFilteredChallenges().length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-lg shadow">
                        <p className="text-gray-900">No challenges found.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {getFilteredChallenges().map((challenge) => {
                            const isSubmitted = completedChallenges.includes(challenge.id);
                            return (
                                <div
                                    key={challenge.id}
                                    className={"bg-white rounded-lg border-2 border-gray-300 p-4 shadow-md shadow-gray-400"}
                                >
                                    <div className="flex justify-between mb-2">
                                        <h3 className="text-lg font-bold">
                                            {challenge.title}
                                        </h3>
                                        {isSubmitted && (
                                            <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                                                Completed
                                            </span>
                                        )}
                                    </div>

                                    <p className="text-gray-900 mb-3">
                                        {challenge.description}
                                    </p>

                                    <div className="flex justify-between mb-3 ">
                                        <span className="text-gray-500 text-sm">
                                            {new Date(challenge.created_at).toLocaleDateString()}
                                        </span>
                                    </div>

                                    <div className="mt-4">
                                        <label className="block mb-2 text-gray-900">
                                            Your Solution
                                        </label>
                                        <textarea
                                            className="w-full p-2 border rounded-lg mb-3"
                                            rows={4}
                                            placeholder={isSubmitted ? "Solution submitted" : "Write your code..."}
                                            value={responses[challenge.id] || ""}
                                            onChange={(e) => handleResponseChange(challenge.id, e.target.value)}
                                            disabled={isSubmitted}
                                        />

                                        <button
                                            className={`w-full p-2 rounded-lg ${isSubmitted
                                                ? "bg-gray-200 text-gray-900"
                                                : "bg-blue-600 text-white"}`}
                                            onClick={() => handleResponseSubmit(challenge.id)}
                                            disabled={isSubmitted}
                                        >
                                            {isSubmitted ? "Completed" : "Submit Solution"}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
