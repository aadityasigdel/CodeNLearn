/* eslint-disable react/prop-types */
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Container from "../components/ui/Container";
import LearningTopicLinks from "../components/learning/LearningTopicLinks";
import InterviewStudyMaterials from "../components/interview/InterviewStudyMaterials";
import StatusBanner from "../components/ui/StatusBanner";
import { useStudySpace } from "../context/StudySpaceContext";
import { PYTHON_FUNDAMENTALS_COURSE } from "../data/courses/pythonFundamentals";
import { INTERVIEW_TRACKS } from "../data/interviews/index";
import { practiceChallenges } from "../data/practice/index";
import {
    calculateInterviewReadiness,
    searchLearningContent,
    selectMockInterviewQuestions,
    summarizeMockInterview,
} from "../services/interviewInsights";
import { createReviewQueue } from "../services/reviewScheduler";

const TABS = [
    { id: "catalog", label: "Browse tracks" },
    { id: "materials", label: "Study materials" },
    { id: "review", label: "Recall cards" },
    { id: "mock", label: "Timed mock" },
];
const DIFFICULTIES = ["Foundational", "Intermediate", "Senior/System"];
const SEARCHABLE_CONTENT = {
    lessons: PYTHON_FUNDAMENTALS_COURSE.lessons,
    challenges: practiceChallenges,
    interviewTracks: INTERVIEW_TRACKS,
};

function InterviewCatalog({ studySpace, onOpenTrack }) {
    const [query, setQuery] = useState("");
    const [difficulty, setDifficulty] = useState("");
    const readiness = calculateInterviewReadiness(INTERVIEW_TRACKS, studySpace);
    const results = useMemo(() => searchLearningContent(SEARCHABLE_CONTENT, query), [query]);
    const visibleTracks = INTERVIEW_TRACKS.filter((track) => {
        const hasDifficulty =
            !difficulty || track.questions.some((question) => question.difficulty === difficulty);
        const hasSearch = !query || results.some((result) => result.trackId === track.id);
        return hasDifficulty && hasSearch;
    });
    const needsReview = readiness
        .filter((entry) => entry.needsReview)
        .sort((left, right) => left.score - right.score);

    return (
        <div className="space-y-10">
            <section aria-labelledby="interview-search-heading" className="max-w-3xl">
                <h2 id="interview-search-heading" className="text-2xl font-semibold">
                    Find your next topic
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_15rem]">
                    <label className="block text-sm font-medium">
                        Search lessons, challenges, and interview questions
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Try closures, indexes, or Python variables"
                            className="mt-1 min-h-11 w-full rounded-control border border-line bg-raised px-3 text-ink placeholder:text-muted"
                        />
                    </label>
                    <label className="block text-sm font-medium">
                        Difficulty
                        <select
                            value={difficulty}
                            onChange={(event) => setDifficulty(event.target.value)}
                            className="mt-1 min-h-11 w-full rounded-control border border-line bg-raised px-3 text-ink"
                        >
                            <option value="">All levels</option>
                            {DIFFICULTIES.map((level) => (
                                <option key={level} value={level}>
                                    {level}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
                {query && (
                    <p className="mt-2 text-sm text-muted" role="status">
                        {results.length} matching {results.length === 1 ? "item" : "items"}
                    </p>
                )}
            </section>

            {query && (
                <section aria-labelledby="search-results-heading">
                    <h2 id="search-results-heading" className="text-2xl font-semibold">
                        Search results
                    </h2>
                    {results.length ? (
                        <ul className="mt-3 divide-y divide-line border-y border-line">
                            {results.map((result) => (
                                <li key={result.id} className="py-3">
                                    <Link
                                        to={result.href}
                                        className="font-medium text-accent underline underline-offset-2 hover:text-accent-strong"
                                    >
                                        {result.title}
                                    </Link>
                                    <p className="mt-1 text-xs text-muted">
                                        {result.type} · {result.trackTitle}
                                    </p>
                                    {result.excerpt && <p className="mt-1 max-w-prose text-sm">{result.excerpt}</p>}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mt-3 text-sm text-muted">
                            No lessons, challenges, or interview questions match that search.
                        </p>
                    )}
                </section>
            )}

            {needsReview.length > 0 && (
                <section aria-labelledby="recommendations-heading">
                    <h2 id="recommendations-heading" className="text-2xl font-semibold">
                        Good places to strengthen
                    </h2>
                    <p className="mt-1 max-w-prose text-sm text-muted">
                        These suggestions come from your saved quiz scores and recall ratings on this device.
                    </p>
                    <ul className="mt-3 divide-y divide-line border-y border-line">
                        {needsReview.slice(0, 3).map((entry) => (
                            <li key={entry.trackId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                                <span>
                                    <span className="font-medium">{entry.title}</span>
                                    <span className="ml-2 text-sm text-muted">Readiness {entry.score}%</span>
                                </span>
                                <Button size="sm" variant="secondary" onClick={() => onOpenTrack(entry.trackId)}>
                                    Review track
                                </Button>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {(!query || visibleTracks.length > 0) && (
            <section aria-labelledby="tracks-heading">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h2 id="tracks-heading" className="text-2xl font-semibold">
                            Interview tracks
                        </h2>
                        <p className="mt-1 text-sm text-muted">
                            {visibleTracks.length} of {INTERVIEW_TRACKS.length} tracks · answers and progress stay on this device
                        </p>
                    </div>
                </div>
                {visibleTracks.length ? (
                    <ul className="mt-3 divide-y divide-line border-y border-line">
                        {visibleTracks.map((track) => {
                            const trackReadiness = readiness.find((item) => item.trackId === track.id);
                            const trackResults = results.filter((result) => result.trackId === track.id);
                            return (
                                <li key={track.id} className="grid gap-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                                    <div className="min-w-0">
                                        <p className="text-xs font-medium text-accent">{track.category}</p>
                                        <h3 className="mt-1 text-xl font-semibold">{track.title}</h3>
                                        <p className="mt-1 max-w-3xl text-sm text-muted">{track.description}</p>
                                        <p className="mt-2 text-xs text-muted">
                                            {track.questions.length} questions · {track.concepts.length} concept guides ·{" "}
                                            {trackReadiness.score === null
                                                ? "Not started"
                                                : `Readiness ${trackReadiness.score}%`}
                                        </p>
                                        {query && trackResults.length > 0 && (
                                            <ul className="mt-2 space-y-1 text-sm">
                                                {trackResults.slice(0, 2).map((result) => (
                                                    <li key={result.id}>
                                                        <span className="font-medium">{result.type}: </span>
                                                        {result.title}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                    <Button
                                        variant="secondary"
                                        className="justify-self-start sm:justify-self-end"
                                        onClick={() => onOpenTrack(track.id)}
                                    >
                                        Open track
                                    </Button>
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    <p className="mt-4 rounded-control border border-line p-4 text-sm text-muted">
                        No interview tracks match those filters. Try another search or choose a different difficulty.
                    </p>
                )}
            </section>
            )}
        </div>
    );
}

function InterviewTrack({ track, studySpace, onBack, onBookmark, onNote, onQuizScore, onTrackProgress }) {
    const [answers, setAnswers] = useState({});
    const [submittedScore, setSubmittedScore] = useState(null);
    const [quizError, setQuizError] = useState("");
    const [questionDifficulty, setQuestionDifficulty] = useState("");
    const savedQuiz = studySpace.progress.quizzes[track.assessment.id];
    const visibleQuestions = questionDifficulty
        ? track.questions.filter((question) => question.difficulty === questionDifficulty)
        : track.questions;

    useEffect(() => {
        setAnswers({});
        setSubmittedScore(null);
        setQuizError("");
        onTrackProgress(track.id, { visited: true, lastVisitedAt: new Date().toISOString() });
    }, [onTrackProgress, track.id]);

    const submitAssessment = (event) => {
        event.preventDefault();
        if (Object.keys(answers).length !== track.assessment.questions.length) {
            setQuizError("Answer every question before checking your score.");
            return;
        }
        const score = track.assessment.questions.reduce(
            (total, question) => total + (answers[question.id] === question.correctIndex ? 1 : 0),
            0,
        );
        onQuizScore(track.assessment.id, { score, total: track.assessment.questions.length });
        const previous = studySpace.progress.interview[track.id] || {};
        const previousBest = Number.isFinite(previous.bestAssessmentScore) ? previous.bestAssessmentScore : 0;
        onTrackProgress(track.id, {
            lastAssessmentAt: new Date().toISOString(),
            lastAssessmentScore: score,
            bestAssessmentScore: Math.max(previousBest, score),
            assessmentCompleted: previous.assessmentCompleted || score >= track.assessment.passingScore,
        });
        setSubmittedScore(score);
        setQuizError("");
    };

    return (
        <div className="space-y-8">
            <div>
                <Button variant="ghost" size="sm" onClick={onBack} className="mb-3">
                    Back to all tracks
                </Button>
                <p className="text-sm font-medium text-accent">{track.category}</p>
                <h2 className="mt-1 text-3xl font-semibold">{track.title}</h2>
                <p className="mt-2 max-w-3xl text-muted">{track.description}</p>
            </div>

            <section aria-labelledby="concept-guides-heading">
                <h3 id="concept-guides-heading" className="text-2xl font-semibold">
                    Concept guides
                </h3>
                <div className="mt-3 divide-y divide-line border-y border-line">
                    {track.concepts.map((concept) => (
                        <details key={concept.id} className="py-4">
                            <summary className="cursor-pointer text-lg font-medium underline decoration-line-strong underline-offset-4">
                                {concept.title}
                            </summary>
                            <div className="mt-3 max-w-3xl space-y-3">
                                <p className="text-sm leading-6">{concept.summary}</p>
                                <pre className="overflow-x-auto rounded-control bg-code-bg p-4 text-sm text-code-fg">
                                    <code>{concept.example}</code>
                                </pre>
                                <p className="text-sm">
                                    <span className="font-semibold">Watch for: </span>
                                    {concept.pitfall}
                                </p>
                                <p className="text-xs text-muted">Topics: {concept.tags.join(", ")}</p>
                                <LearningTopicLinks
                                    contentType="interviewConcept"
                                    contentId={concept.id}
                                />
                            </div>
                        </details>
                    ))}
                </div>
            </section>

            <section aria-labelledby="interview-questions-heading">
                <h3 id="interview-questions-heading" className="text-2xl font-semibold">
                    Practice questions
                </h3>
                <label className="mt-3 block max-w-xs text-sm font-medium">
                    Filter questions by difficulty
                    <select
                        value={questionDifficulty}
                        onChange={(event) => setQuestionDifficulty(event.target.value)}
                        className="mt-1 min-h-11 w-full rounded-control border border-line bg-raised px-3 text-ink"
                    >
                        <option value="">All levels</option>
                        {DIFFICULTIES.map((level) => <option key={level} value={level}>{level}</option>)}
                    </select>
                </label>
                <div className="mt-3 divide-y divide-line border-y border-line">
                    {visibleQuestions.length ? visibleQuestions.map((question) => {
                        const saved = studySpace.bookmarks.includes(question.id);
                        const noteId = `interview-note:${question.id}`;
                        const note = studySpace.notes[noteId]?.content || "";
                        return (
                            <details key={question.id} className="py-4">
                                <summary className="cursor-pointer text-lg font-medium">
                                    <span>{question.prompt}</span>
                                    <span className="ml-2 text-xs font-normal text-muted">{question.difficulty}</span>
                                </summary>
                                <div className="mt-4 max-w-3xl space-y-4">
                                    <p className="text-sm leading-6">
                                        <span className="font-semibold">A strong answer: </span>
                                        {question.answer.summary}
                                    </p>
                                    <p className="text-sm leading-6">
                                        <span className="font-semibold">Why: </span>
                                        {question.answer.rationale}
                                    </p>
                                    <p className="text-sm leading-6">
                                        <span className="font-semibold">Trade-offs: </span>
                                        {question.answer.tradeoffs}
                                    </p>
                                    <div>
                                        <p className="text-sm font-semibold">Follow-up prompts</p>
                                        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted">
                                            {question.followUps.map((followUp) => (
                                                <li key={followUp}>{followUp}</li>
                                            ))}
                                        </ul>
                                    </div>
                                    <LearningTopicLinks
                                        contentType="interviewQuestion"
                                        contentId={question.id}
                                    />
                                    <Button
                                        size="sm"
                                        variant="secondary"
                                        aria-pressed={saved}
                                        aria-label={`${saved ? "Remove bookmark" : "Bookmark question"}: ${question.prompt}`}
                                        onClick={() => onBookmark(question.id)}
                                    >
                                        {saved ? "Remove bookmark" : "Bookmark question"}
                                    </Button>
                                    <label className="block text-sm font-medium">
                                        Your private note
                                        <textarea
                                            value={note}
                                            onChange={(event) => onNote(noteId, event.target.value)}
                                            rows={3}
                                            placeholder="Capture a point to revisit"
                                            className="mt-1 w-full resize-y rounded-control border border-line bg-raised p-3 text-ink placeholder:text-muted"
                                        />
                                    </label>
                                </div>
                            </details>
                        );
                    }) : (
                        <p className="py-4 text-sm text-muted">No questions are available at this difficulty.</p>
                    )}
                </div>
            </section>

            <Card as="section">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h3 className="text-2xl font-semibold">{track.assessment.title}</h3>
                        <p className="mt-1 text-sm text-muted">
                            Passing score: {track.assessment.passingScore}/{track.assessment.questions.length}
                            {savedQuiz && ` · Best: ${savedQuiz.bestScore}/${savedQuiz.total}`}
                        </p>
                    </div>
                    {submittedScore !== null && (
                        <p role="status" className="text-sm font-semibold">
                            Score: {submittedScore}/{track.assessment.questions.length}
                            {submittedScore >= track.assessment.passingScore ? " · Pass" : " · Keep practicing"}
                        </p>
                    )}
                </div>
                {quizError && <StatusBanner variant="error" className="mt-4">{quizError}</StatusBanner>}
                <form onSubmit={submitAssessment} className="mt-5 space-y-5">
                    {track.assessment.questions.map((question, index) => (
                        <fieldset key={question.id} className="rounded-control border border-line p-4">
                            <legend className="px-1 font-medium">
                                {index + 1}. {question.prompt}
                            </legend>
                            <div className="mt-2 space-y-1">
                                {question.options.map((option, optionIndex) => (
                                    <label
                                        key={option}
                                        className="flex min-h-11 cursor-pointer items-center gap-3 rounded-control px-2 text-sm hover:bg-sunken"
                                    >
                                        <input
                                            type="radio"
                                            name={question.id}
                                            checked={answers[question.id] === optionIndex}
                                            onChange={() =>
                                                setAnswers((previous) => ({ ...previous, [question.id]: optionIndex }))
                                            }
                                            className="h-4 w-4 accent-accent"
                                        />
                                        {option}
                                    </label>
                                ))}
                            </div>
                            {submittedScore !== null && (
                                <p className="mt-2 text-sm text-muted">{question.explanation}</p>
                            )}
                        </fieldset>
                    ))}
                    <Button type="submit">{submittedScore === null ? "Check answers" : "Submit again"}</Button>
                </form>
            </Card>

            <section aria-labelledby="sources-heading">
                <h3 id="sources-heading" className="text-xl font-semibold">
                    Further reading
                </h3>
                <ul className="mt-2 space-y-1">
                    {track.sources.map((source) => (
                        <li key={source.url}>
                            <a
                                href={source.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm font-medium text-accent underline underline-offset-2 hover:text-accent-strong"
                            >
                                {source.title}
                            </a>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
}

function RecallCards({ studySpace, onRate, selectedQuestionId }) {
    const queue = createReviewQueue(INTERVIEW_TRACKS, studySpace.reviewSchedule);
    const [revealedId, setRevealedId] = useState("");
    const selectedQuestion = queue.find((item) => item.id === selectedQuestionId);
    const question = selectedQuestion || queue[0];

    useEffect(() => {
        setRevealedId("");
    }, [question?.id]);

    return (
        <section>
            <h2 className="text-2xl font-semibold">Recall cards</h2>
            <p className="mt-1 text-sm text-muted">
                {queue.length
                    ? `${queue.length} question${queue.length === 1 ? "" : "s"} ready to review`
                    : "You are up to date. Rated answers return when their interval is due."}
            </p>
            {question && (
                <Card as="article" className="mt-5 max-w-3xl">
                    <p className="text-xs font-medium text-accent">{question.trackTitle} · {question.difficulty}</p>
                    <h3 className="mt-2 text-xl font-semibold">{question.prompt}</h3>
                    {revealedId === question.id ? (
                        <div className="mt-4 space-y-3">
                            <p className="text-sm leading-6">{question.answer.summary}</p>
                            <p className="text-sm leading-6">{question.answer.rationale}</p>
                            <p className="text-sm leading-6">{question.answer.tradeoffs}</p>
                            <p className="text-sm font-medium">How well could you recall this?</p>
                            <div className="flex flex-wrap gap-2">
                                {[
                                    ["again", "Again"],
                                    ["hard", "Hard"],
                                    ["good", "Good"],
                                    ["easy", "Easy"],
                                ].map(([rating, label]) => (
                                    <Button key={rating} size="sm" variant="secondary" onClick={() => onRate(question.id, rating)}>
                                        {label}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <Button className="mt-4" onClick={() => setRevealedId(question.id)}>
                            Show answer
                        </Button>
                    )}
                </Card>
            )}
        </section>
    );
}

function MockInterview({ onSave }) {
    const [difficulty, setDifficulty] = useState("");
    const [questionCount, setQuestionCount] = useState(5);
    const [durationMinutes, setDurationMinutes] = useState(10);
    const [selectedTrackIds, setSelectedTrackIds] = useState(() => INTERVIEW_TRACKS.map((track) => track.id));
    const [phase, setPhase] = useState("ready");
    const [questions, setQuestions] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [ratings, setRatings] = useState([]);
    const [remainingSeconds, setRemainingSeconds] = useState(600);
    const [startedAt, setStartedAt] = useState(null);
    const [summary, setSummary] = useState(null);

    const finishInterview = useCallback(
        (finalRatings = ratings) => {
            if (startedAt === null || !questions.length) return;
            const result = summarizeMockInterview(questions, finalRatings, startedAt, Date.now());
            onSave(result);
            setSummary(result);
            setPhase("finished");
        },
        [onSave, questions, ratings, startedAt],
    );

    useEffect(() => {
        if (phase !== "running") return undefined;
        const timer = window.setInterval(() => {
            setRemainingSeconds((remaining) => Math.max(0, remaining - 1));
        }, 1000);
        return () => window.clearInterval(timer);
    }, [phase]);

    useEffect(() => {
        if (phase === "running" && remainingSeconds === 0) finishInterview();
    }, [finishInterview, phase, remainingSeconds]);

    const startInterview = () => {
        const selectedTracks = INTERVIEW_TRACKS.filter((track) => selectedTrackIds.includes(track.id));
        const selected = selectMockInterviewQuestions(selectedTracks, {
            count: questionCount,
            difficulty: difficulty || undefined,
        });
        if (selected.length === 0) return;
        setQuestions(selected);
        setCurrentIndex(0);
        setRatings([]);
        setRemainingSeconds(durationMinutes * 60);
        setStartedAt(Date.now());
        setSummary(null);
        setPhase("running");
    };

    const rateAnswer = (rating) => {
        setRatings((previous) => [
            ...previous.filter((entry) => entry.questionId !== question.id),
            { questionId: question.id, rating },
        ]);
    };

    const continueInterview = () => {
        if (currentIndex + 1 >= questions.length) {
            finishInterview();
        } else {
            setCurrentIndex((index) => index + 1);
        }
    };

    const question = questions[currentIndex];
    const currentRating = ratings.find((entry) => entry.questionId === question?.id);
    const timerLabel = `${Math.floor(remainingSeconds / 60)}:${String(remainingSeconds % 60).padStart(2, "0")}`;

    if (phase === "finished" && summary) {
        return (
            <section aria-labelledby="mock-summary-heading">
                <h2 id="mock-summary-heading" className="text-2xl font-semibold">Mock interview summary</h2>
                <p className="mt-2 max-w-prose text-sm">
                    Attempted: {summary.attemptedQuestionIds.length}. Unattempted: {summary.unattemptedQuestionIds.length}. Your average self-rating was{" "}
                    {summary.overallRating ? `${summary.overallRating}/4` : "not recorded"}.
                </p>
                <p className="mt-1 text-sm text-muted">
                    Completed in {Math.floor(summary.durationSeconds / 60)}m {summary.durationSeconds % 60}s. This summary is saved locally.
                </p>
                <ol className="mt-4 divide-y divide-line border-y border-line">
                    {questions.map((item) => {
                        const savedRating = summary.ratings.find((entry) => entry.questionId === item.id);
                        return (
                            <li key={item.id} className="py-4">
                                <h3 className="font-medium">{item.prompt}</h3>
                                <p className="mt-1 text-xs text-muted">
                                    {savedRating ? `Self-rating: ${savedRating.rating}/4` : "Not rated"}
                                </p>
                                <p className="mt-2 max-w-3xl text-sm">
                                    <span className="font-semibold">Model answer: </span>
                                    {item.answer.summary}
                                </p>
                            </li>
                        );
                    })}
                </ol>
                <Button className="mt-4" variant="secondary" onClick={() => setPhase("ready")}>
                    Set up another mock
                </Button>
            </section>
        );
    }

    if (phase === "running" && question) {
        return (
            <Card as="section" aria-labelledby="mock-question-heading" className="max-w-3xl">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-medium text-accent">
                        Question {currentIndex + 1} of {questions.length} · {question.trackTitle}
                    </p>
                    <p role="timer" aria-label="Time remaining" className="font-mono text-lg tabular-nums">
                        {timerLabel}
                    </p>
                </div>
                <h2 id="mock-question-heading" className="mt-5 text-2xl font-semibold">{question.prompt}</h2>
                <p className="mt-3 text-sm text-muted">
                    Think your answer through, then rate your confidence before moving on.
                </p>
                {currentRating ? (
                    <div className="mt-5 max-w-3xl space-y-3">
                        <p className="text-sm font-semibold">Model answer</p>
                        <p className="text-sm leading-6">{question.answer.summary}</p>
                        <p className="text-sm leading-6">{question.answer.rationale}</p>
                        <p className="text-sm leading-6">
                            <span className="font-semibold">Trade-offs: </span>
                            {question.answer.tradeoffs}
                        </p>
                        <Button onClick={continueInterview}>
                            {currentIndex + 1 === questions.length ? "Finish and review answers" : "Continue to next question"}
                        </Button>
                    </div>
                ) : (
                    <div className="mt-5 flex flex-wrap gap-2">
                        {[
                            [1, "Not yet"],
                            [2, "Needs work"],
                            [3, "Solid"],
                            [4, "Strong"],
                        ].map(([rating, label]) => (
                            <Button key={rating} variant="secondary" onClick={() => rateAnswer(rating)}>
                                {label}
                            </Button>
                        ))}
                    </div>
                )}
                <Button className="mt-5" variant="ghost" onClick={() => finishInterview()}>
                    Finish mock early
                </Button>
            </Card>
        );
    }

    return (
        <section aria-labelledby="mock-setup-heading" className="max-w-3xl">
            <h2 id="mock-setup-heading" className="text-2xl font-semibold">Timed mock interview</h2>
            <p className="mt-1 max-w-prose text-sm text-muted">
                Work through a short set of prompts against a ten-minute clock, then save a private self-rating summary.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <fieldset className="sm:col-span-2">
                    <legend className="text-sm font-medium">Tracks</legend>
                    <label className="mt-2 flex min-h-11 items-center gap-2 text-sm font-medium">
                        <input
                            type="checkbox"
                            checked={selectedTrackIds.length === INTERVIEW_TRACKS.length}
                            onChange={(event) =>
                                setSelectedTrackIds(
                                    event.target.checked ? INTERVIEW_TRACKS.map((track) => track.id) : [],
                                )
                            }
                            className="h-4 w-4 accent-accent"
                        />
                        All tracks
                    </label>
                    <div className="mt-1 grid gap-x-4 sm:grid-cols-2">
                        {INTERVIEW_TRACKS.map((track) => (
                            <label key={track.id} className="flex min-h-11 items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    checked={selectedTrackIds.includes(track.id)}
                                    onChange={(event) =>
                                        setSelectedTrackIds((previous) =>
                                            event.target.checked
                                                ? [...previous, track.id]
                                                : previous.filter((id) => id !== track.id),
                                        )
                                    }
                                    className="h-4 w-4 accent-accent"
                                />
                                {track.title}
                            </label>
                        ))}
                    </div>
                </fieldset>
                <label className="block text-sm font-medium">
                    Difficulty
                    <select
                        value={difficulty}
                        onChange={(event) => setDifficulty(event.target.value)}
                        className="mt-1 min-h-11 w-full rounded-control border border-line bg-raised px-3 text-ink"
                    >
                        <option value="">Mixed levels</option>
                        {DIFFICULTIES.map((level) => <option key={level} value={level}>{level}</option>)}
                    </select>
                </label>
                <label className="block text-sm font-medium">
                    Questions
                    <select
                        value={questionCount}
                        onChange={(event) => setQuestionCount(Number(event.target.value))}
                        className="mt-1 min-h-11 w-full rounded-control border border-line bg-raised px-3 text-ink"
                    >
                        {[3, 5, 8].map((count) => <option key={count} value={count}>{count} questions</option>)}
                    </select>
                </label>
                <label className="block text-sm font-medium">
                    Duration
                    <select
                        value={durationMinutes}
                        onChange={(event) => setDurationMinutes(Number(event.target.value))}
                        className="mt-1 min-h-11 w-full rounded-control border border-line bg-raised px-3 text-ink"
                    >
                        {[5, 10, 15].map((minutes) => (
                            <option key={minutes} value={minutes}>{minutes} minutes</option>
                        ))}
                    </select>
                </label>
            </div>
            <Button className="mt-5" onClick={startInterview} disabled={selectedTrackIds.length === 0}>
                Start {durationMinutes}-minute mock
            </Button>
        </section>
    );
}

export default function Interview() {
    const { trackId } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const initialTab = searchParams.get("tab");
    const [activeTab, setActiveTab] = useState(
        TABS.some((tab) => tab.id === initialTab) ? initialTab : "catalog",
    );
    const {
        studySpace,
        toggleSavedBookmark,
        upsertNote,
        recordQuizScore,
        recordInterviewTrackProgress,
        rateInterviewQuestion,
        recordMockInterview,
    } = useStudySpace();
    const track = INTERVIEW_TRACKS.find((item) => item.id === trackId);

    const openTrack = (id) => navigate(`/interview/${id}`);

    return (
        <Container as="main" className="space-y-8 py-8">
            <header className="max-w-3xl">
                <h1 className="text-title">Interview Academy</h1>
                <p className="mt-2 text-muted">
                    Build clear answers through focused guides, retrieval practice, and realistic timed prompts. Your progress stays on this device.
                </p>
            </header>

            {trackId && !track ? (
                <section>
                    <StatusBanner variant="warning" title="Track not found">
                        That interview track is not available. Browse the current tracks to continue.
                    </StatusBanner>
                    <Button className="mt-4" as={Link} to="/interview">Browse tracks</Button>
                </section>
            ) : track ? (
                <InterviewTrack
                    key={track.id}
                    track={track}
                    studySpace={studySpace}
                    onBack={() => navigate("/interview")}
                    onBookmark={toggleSavedBookmark}
                    onNote={upsertNote}
                    onQuizScore={recordQuizScore}
                    onTrackProgress={recordInterviewTrackProgress}
                />
            ) : (
                <>
                    <nav aria-label="Interview learning tools" className="flex flex-wrap gap-2 border-b border-line pb-3">
                        {TABS.map((tab) => (
                            <Button
                                key={tab.id}
                                variant={activeTab === tab.id ? "primary" : "ghost"}
                                aria-current={activeTab === tab.id ? "page" : undefined}
                                onClick={() => setActiveTab(tab.id)}
                            >
                                {tab.label}
                            </Button>
                        ))}
                    </nav>
                    {activeTab === "catalog" && (
                        <InterviewCatalog studySpace={studySpace} onOpenTrack={openTrack} />
                    )}
                    {activeTab === "materials" && <InterviewStudyMaterials />}
                    {activeTab === "review" && (
                        <RecallCards
                            studySpace={studySpace}
                            onRate={rateInterviewQuestion}
                            selectedQuestionId={searchParams.get("question")}
                        />
                    )}
                    {activeTab === "mock" && <MockInterview onSave={recordMockInterview} />}
                    {studySpace.mockInterviewHistory.length > 0 && activeTab !== "mock" && (
                        <p className="text-xs text-muted">
                            {studySpace.mockInterviewHistory.length} mock interview
                            {studySpace.mockInterviewHistory.length === 1 ? "" : "s"} saved in Study Space.
                        </p>
                    )}
                </>
            )}
        </Container>
    );
}
