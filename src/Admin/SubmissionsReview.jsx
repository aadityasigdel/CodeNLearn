import { useEffect, useState } from 'react';
import { apiRequest } from '../services/apiClient';
import { isBackendConfigured } from '../services/apiConfig';
import { useToast } from '../context/ToastContext';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import StatusBanner from '../components/ui/StatusBanner';
import TextArea from '../components/ui/TextArea';

export default function SubmissionsReview() {
    const [submissions, setSubmissions] = useState([]);
    const [feedbacks, setFeedbacks] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const pageSize = 10;
    const isBackendAvailable = isBackendConfigured();
    const { showToast } = useToast();

    const fetchSubmissions = async (targetPage = page) => {
        if (!isBackendAvailable) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const data = await apiRequest(`/api/submissions?page=${targetPage}&pageSize=${pageSize}`);
            if (Array.isArray(data)) {
                setSubmissions(data);
                setTotalCount(data.length);
                setTotalPages(1);
            } else if (data && Array.isArray(data.items)) {
                setSubmissions(data.items);
                setTotalCount(data.total ?? data.items.length);
                setTotalPages(Math.max(1, data.totalPages ?? 1));
            } else {
                throw new Error('Unexpected submissions response format');
            }
        } catch (error) {
            setError(`Failed to load submissions: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSubmissions(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isBackendAvailable, page]);

    const handleFeedbackChange = (submissionId, feedback) => {
        setFeedbacks(prev => ({ ...prev, [submissionId]: feedback }));
    };

    const handleApprove = async (submissionId, approved) => {
        if (!isBackendAvailable) {
            setError("Connect a backend server URL to review submitted solutions.");
            return;
        }

        try {
            await apiRequest(`/api/submissions/${submissionId}/review`, {
                method: "POST",
                body: {
                    approved,
                    feedback: feedbacks[submissionId] || (approved ? "Good job!" : "Needs improvement")
                }
            });

            await fetchSubmissions(); // Refresh submissions after approval
            showToast(approved ? 'Submission approved.' : 'Submission rejected.', {
                variant: approved ? 'success' : 'info',
            });
        } catch (error) {
            setError(`Failed to submit review: ${error.message}`);
        }
    };

    return (
        <Card>
            <h1 className="font-display mb-6 text-2xl font-semibold text-ink">
                Pending Submissions ({totalCount})
            </h1>

            {error && (
                <StatusBanner variant="error" title="Error" className="mb-4">
                    <p>{error}</p>
                    <Button variant="ghost" size="sm" className="mt-2 px-0 text-danger hover:bg-transparent hover:underline" onClick={fetchSubmissions}>
                        Retry
                    </Button>
                </StatusBanner>
            )}

            {loading ? (
                <div className="flex justify-center py-10" role="status" aria-live="polite">
                    <span className="h-10 w-10 animate-spin rounded-full border-t-2 border-b-2 border-accent motion-reduce:animate-none" />
                    <span className="sr-only">Loading submissions…</span>
                </div>
            ) : submissions.length === 0 ? (
                <div className="py-10 text-center">
                    <p className="text-muted">
                        {error ? 'Could not load submissions' : 'No submissions pending review'}
                    </p>
                    {!error && (
                        <Button variant="secondary" size="sm" className="mt-3" onClick={fetchSubmissions}>
                            Refresh
                        </Button>
                    )}
                </div>
            ) : (
                <div className="space-y-6">
                    {submissions.map((sub) => (
                        <div key={sub.id} className="rounded-card border border-line p-4">
                            <div className="mb-2 flex items-start justify-between">
                                <div>
                                    <h3 className="text-lg font-semibold text-ink">{sub.title}</h3>
                                    <p className="text-sm text-muted">Submitted by: {sub.username}</p>
                                </div>
                                <span className="text-sm text-muted">
                                    {new Date(sub.submitted_at).toLocaleString()}
                                </span>
                            </div>

                            <div className="mb-4 overflow-x-auto rounded-control bg-sunken p-3">
                                <pre className="whitespace-pre-wrap font-mono text-sm text-ink">{sub.submitted_code}</pre>
                            </div>

                            <TextArea
                                id={`feedback-${sub.id}`}
                                label={`Feedback for ${sub.title}`}
                                hideLabel
                                value={feedbacks[sub.id] || ""}
                                onChange={(e) => handleFeedbackChange(sub.id, e.target.value)}
                                placeholder="Provide feedback..."
                                className="mb-3"
                                rows={3}
                            />

                            <div className="flex justify-end space-x-3">
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    className="bg-danger/10 text-danger hover:bg-danger/20"
                                    onClick={() => handleApprove(sub.id, false)}
                                >
                                    Reject
                                </Button>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    className="bg-ok/10 text-ok hover:bg-ok/20"
                                    onClick={() => handleApprove(sub.id, true)}
                                >
                                    Approve
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {totalPages > 1 && (
                <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
                    <Button
                        size="sm"
                        variant="secondary"
                        disabled={loading || page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                        ← Previous
                    </Button>
                    <span className="font-mono text-xs text-muted">
                        Page {page} of {totalPages}
                    </span>
                    <Button
                        size="sm"
                        variant="secondary"
                        disabled={loading || page >= totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    >
                        Next →
                    </Button>
                </div>
            )}
        </Card>
    );
}
