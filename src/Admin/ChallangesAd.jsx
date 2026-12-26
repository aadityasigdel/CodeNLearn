import { useEffect, useState } from "react";
import { apiRequest } from "../services/apiClient";
import { isBackendConfigured } from "../services/apiConfig";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Select from "../components/ui/Select";
import StatusBanner from "../components/ui/StatusBanner";
import TextArea from "../components/ui/TextArea";
import TextField from "../components/ui/TextField";
import { useToast } from "../context/ToastContext";

export default function ChallengesAD() {
    const { showToast } = useToast();
    const [challenge, setChallenge] = useState({
        title: "",
        description: "",
        difficulty: "Beginner",
    });
    const [challenges, setChallenges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusMessage, setStatusMessage] = useState(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);
    const isBackendAvailable = isBackendConfigured();

    // Fetch challenges
    useEffect(() => {
        if (!isBackendAvailable) {
            setLoading(false);
            return;
        }

        const fetchData = async () => {
            try {
                setLoading(true);

                const data = await apiRequest("/api/challenges");
                setChallenges(Array.isArray(data) ? data : []);
            } catch (error) {
                setStatusMessage({ variant: "error", text: error.message || "Could not load challenges." });
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [isBackendAvailable]);

    // Challenge management functions
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setChallenge((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isBackendAvailable) {
            setStatusMessage({ variant: "info", text: "Connect a backend server URL to create or update challenges." });
            return;
        }

        try {
            const path = editingId ? `/api/challenges/${editingId}` : "/api/challenges";
            await apiRequest(path, {
                method: editingId ? "PUT" : "POST",
                body: challenge,
            });

            // Refresh challenges
            setChallenges(await apiRequest("/api/challenges"));

            // Reset form
            const wasEditing = Boolean(editingId);
            setChallenge({ title: "", description: "", difficulty: "Beginner" });
            setEditingId(null);
            setStatusMessage({ variant: "success", text: "Challenge saved." });
            showToast(wasEditing ? "Challenge updated." : "Challenge created.", { variant: "success" });
        } catch (error) {
            const msg = error.message || "Could not save this challenge.";
            setStatusMessage({ variant: "error", text: msg });
            showToast(msg, { variant: "error" });
        }
    };

    const handleEdit = (challengeId) => {
        const challengeToEdit = challenges.find((ch) => ch.id === challengeId);
        if (!challengeToEdit) return;
        setChallenge({
            title: challengeToEdit.title,
            description: challengeToEdit.description,
            difficulty: challengeToEdit.difficulty,
        });
        setEditingId(challengeId);
    };

    const handleDelete = async (challengeId) => {
        if (!isBackendAvailable) {
            setStatusMessage({ variant: "info", text: "Connect a backend server URL to delete server challenges." });
            setConfirmDeleteId(null);
            return;
        }

        try {
            await apiRequest(`/api/challenges/${challengeId}`, { method: "DELETE" });
            setChallenges((current) => current.filter((ch) => ch.id !== challengeId));
            setConfirmDeleteId(null);
            setStatusMessage({ variant: "success", text: "Challenge deleted." });
            showToast("Challenge deleted.", { variant: "info" });
        } catch (error) {
            const msg = error.message || "Could not delete this challenge.";
            setStatusMessage({ variant: "error", text: msg });
            showToast(msg, { variant: "error" });
        }
    };

    // Helper functions
    const filteredChallenges = challenges.filter(
        (ch) =>
            ch.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            ch.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getDifficultyBadge = (difficulty) => {
        switch (difficulty) {
            case "Beginner": return "bg-ok/10 text-ok";
            case "Intermediate": return "bg-warn/10 text-ink";
            case "Advanced": return "bg-danger/10 text-danger";
            default: return "bg-sunken text-muted";
        }
    };

    return (
        <>
            <h1 className="sr-only">Manage Challenges</h1>
            {/* Challenge Form */}
            <Card className="mb-10">
                <h2 className="font-display mb-6 text-2xl font-semibold text-ink">
                    {editingId ? "Edit Challenge" : "Create New Challenge"}
                </h2>

                {statusMessage && (
                    <StatusBanner variant={statusMessage.variant} className="mb-4">
                        {statusMessage.text}
                    </StatusBanner>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <TextField
                            id="title"
                            label="Challenge Title *"
                            type="text"
                            value={challenge.title}
                            onChange={handleInputChange}
                            required
                        />

                        <Select
                            id="difficulty"
                            label="Difficulty Level *"
                            value={challenge.difficulty}
                            onChange={handleInputChange}
                            required
                        >
                            <option value="Beginner">Beginner</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                        </Select>
                    </div>

                    <TextArea
                        id="description"
                        label="Challenge Description *"
                        value={challenge.description}
                        onChange={handleInputChange}
                        rows={5}
                        required
                    />

                    <div className="flex justify-end space-x-4">
                        {editingId && (
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => {
                                    setChallenge({ title: "", description: "", difficulty: "Beginner" });
                                    setEditingId(null);
                                }}
                            >
                                Cancel
                            </Button>
                        )}
                        <Button type="submit">
                            {editingId ? "Update Challenge" : "Create Challenge"}
                        </Button>
                    </div>
                </form>
            </Card>

            {/* Challenges List */}
            <Card className="p-0">
                <div className="flex flex-col gap-4 p-6 pb-0 md:flex-row md:items-center md:justify-between">
                    <h2 className="font-display text-2xl font-semibold text-ink">
                        Current Challenges
                    </h2>
                    <TextField
                        id="challenge-search"
                        label="Search challenges"
                        hideLabel
                        type="text"
                        placeholder="Search challenges..."
                        className="w-full md:w-64"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="p-6">
                    {loading ? (
                        <div className="flex justify-center py-10" role="status" aria-live="polite">
                            <span className="h-10 w-10 animate-spin rounded-full border-t-2 border-b-2 border-accent motion-reduce:animate-none" />
                            <span className="sr-only">Loading challenges…</span>
                        </div>
                    ) : filteredChallenges.length === 0 ? (
                        <div className="py-10 text-center">
                            <p className="text-muted">
                                {searchTerm ? "No matching challenges found" : "No challenges available"}
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-line">
                                <caption className="sr-only">Challenges, with edit and delete actions for each</caption>
                                <thead className="bg-sunken">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">Title</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">Description</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">Difficulty</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line bg-paper">
                                    {filteredChallenges.map((ch) => (
                                        <tr key={ch.id} className="hover:bg-sunken">
                                            <td className="max-w-xs whitespace-normal px-6 py-4">
                                                <div className="font-medium text-ink">{ch.title}</div>
                                            </td>
                                            <td className="max-w-md whitespace-normal px-6 py-4">
                                                <div className="line-clamp-2 text-muted">{ch.description}</div>
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4">
                                                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold leading-5 ${getDifficultyBadge(ch.difficulty)}`}>
                                                    {ch.difficulty}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="mr-2 text-accent hover:bg-accent/10"
                                                    onClick={() => handleEdit(ch.id)}
                                                >
                                                    Edit
                                                </Button>
                                                {confirmDeleteId === ch.id ? (
                                                    <span className="inline-flex items-center gap-2">
                                                        <Button
                                                            size="sm"
                                                            variant="danger"
                                                            onClick={() => handleDelete(ch.id)}
                                                        >
                                                            Confirm
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            onClick={() => setConfirmDeleteId(null)}
                                                        >
                                                            Cancel
                                                        </Button>
                                                    </span>
                                                ) : (
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="text-danger hover:bg-danger/10"
                                                        onClick={() => setConfirmDeleteId(ch.id)}
                                                    >
                                                        Delete
                                                    </Button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </Card>
        </>
    );
}
