import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useStudySpace } from "../../context/StudySpaceContext";
import { useToast } from "../../context/ToastContext";
import { getLessonById } from "../../data/courses/index";
import Button from "../ui/Button";
import Card from "../ui/Card";
import StatusBanner from "../ui/StatusBanner";
import CodeBlock from "./CodeBlock";

// eslint-disable-next-line react/prop-types
export default function QuizRunner({ quiz, basePath = "/python" }) {
    // eslint-disable-next-line react/prop-types
    const { id: quizId, lessonId, title, passingScore, questions, nextLessonSlug, nextLessonLabel } = quiz;
    const { studySpace, recordQuizScore, resetQuizScore, markLesson } = useStudySpace();
    const { showToast } = useToast();
    const savedQuiz = studySpace.progress.quizzes[quizId];

    const [answers, setAnswers] = useState({});
    const [submitted, setSubmitted] = useState(Boolean(savedQuiz));
    const [score, setScore] = useState(savedQuiz?.lastScore ?? savedQuiz?.bestScore ?? 0);
    const [validationError, setValidationError] = useState("");

    useEffect(() => {
        const stored = studySpace.progress.quizzes[quizId];
        setAnswers({});
        setValidationError("");
        setSubmitted(Boolean(stored));
        setScore(stored?.lastScore ?? stored?.bestScore ?? 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [quizId]);

    // eslint-disable-next-line react/prop-types
    const totalQuestions = questions.length;
    const linkedLesson = getLessonById(lessonId);

    const handleOptionChange = (questionId, optionIndex) => {
        setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
        if (validationError) setValidationError("");
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const answeredCount = Object.keys(answers).length;
        if (answeredCount === 0) {
            setValidationError("Please answer at least one question before submitting.");
            return;
        }

        let calculatedScore = 0;
        for (const q of questions) {
            if (answers[q.id] === q.correctIndex) {
                calculatedScore += 1;
            }
        }

        setScore(calculatedScore);
        setSubmitted(true);
        recordQuizScore(quizId, { score: calculatedScore, total: totalQuestions });
        if (calculatedScore >= passingScore && lessonId) {
            markLesson(lessonId, true);
        }
        showToast(`Quiz submitted: ${calculatedScore}/${totalQuestions}`, {
            variant: calculatedScore >= passingScore ? "success" : "info",
        });
    };

    const handleRetake = () => {
        resetQuizScore(quizId);
        setAnswers({});
        setScore(0);
        setSubmitted(false);
        setValidationError("");
    };

    const getFeedbackMessage = () => {
        if (score === totalQuestions) return "Excellent! You got a perfect score!";
        if (score >= totalQuestions * 0.75) return "Great job! You have a strong grasp of this topic.";
        if (score >= totalQuestions * 0.5) return "Good work! Review the explanations below and keep practicing.";
        return "Keep practicing! Review the lesson and try again to improve your score.";
    };

    return (
        <Card as="section" className="m-4 flex-1 sm:m-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <div>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-accent">
                        Knowledge Check • Passing score: {passingScore}/{totalQuestions}
                    </p>
                    <h1 className="text-title text-ink">{title}</h1>
                </div>
                {linkedLesson && (
                    <Link
                        to={`${basePath}/${linkedLesson.slug}`}
                        className="rounded-control text-sm font-medium text-accent underline underline-offset-2 hover:text-accent-strong"
                    >
                        Review Lesson
                    </Link>
                )}
            </div>

            {submitted ? (
                <div className="space-y-6">
                    <div
                        role="status"
                        className={`rounded-control border-l-4 p-5 text-ink ${
                            score >= passingScore ? "border-ok bg-ok/10" : "border-warn bg-warn/10"
                        }`}
                    >
                        <h2 className="mb-1 text-2xl font-bold">
                            Your score: {score} / {totalQuestions}
                        </h2>
                        <p className="text-sm">{getFeedbackMessage()}</p>
                        {savedQuiz && typeof savedQuiz.bestScore === "number" && (
                            <p className="mt-2 text-xs font-medium">
                                Best recorded score: {savedQuiz.bestScore} / {totalQuestions}
                            </p>
                        )}
                    </div>

                    {/* Per-question review when answers were submitted in this session */}
                    {Object.keys(answers).length > 0 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-ink">Answer Review</h3>
                            {/* eslint-disable-next-line react/prop-types */}
                            {questions.map((q, index) => {
                                const selected = answers[q.id];
                                const isCorrect = selected === q.correctIndex;
                                return (
                                    <div
                                        key={q.id}
                                        className={`rounded-card border p-4 ${
                                            isCorrect ? "border-ok bg-ok/10" : "border-danger bg-danger/10"
                                        }`}
                                    >
                                        <p className="font-semibold text-ink">
                                            {index + 1}. {q.prompt}
                                        </p>
                                        {q.code && <CodeBlock code={q.code} language="python" />}
                                        <p className="mt-2 text-sm text-ink">
                                            <span className="font-medium">Your answer: </span>
                                            {selected !== undefined ? q.options[selected] : "Not answered"}{" "}
                                            {isCorrect ? "(Correct)" : "(Incorrect)"}
                                        </p>
                                        {!isCorrect && (
                                            <p className="mt-1 text-sm text-ok">
                                                <span className="font-medium">Correct answer: </span>
                                                {q.options[q.correctIndex]}
                                            </p>
                                        )}
                                        <p className="mt-2 text-sm text-muted">{q.explanation}</p>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    <div className="flex flex-wrap gap-3 pt-2">
                        <Button type="button" variant="secondary" onClick={handleRetake}>
                            Retake Quiz
                        </Button>
                        {nextLessonSlug ? (
                            <Button as={Link} to={`${basePath}/${nextLessonSlug}`}>
                                {nextLessonLabel || "Next Lesson"}
                            </Button>
                        ) : (
                            <Button as={Link} to="/study">
                                View Progress in Study Space
                            </Button>
                        )}
                    </div>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                    {validationError && <StatusBanner variant="error">{validationError}</StatusBanner>}

                    {/* eslint-disable-next-line react/prop-types */}
                    {questions.map((q, index) => (
                        <fieldset key={q.id} className="rounded-card border border-line p-4">
                            <legend className="px-1 text-lg font-semibold text-ink">
                                {index + 1}. {q.prompt}
                            </legend>
                            {q.code && <CodeBlock code={q.code} language="python" />}
                            <div className="mt-3 space-y-1">
                                {q.options.map((option, optIdx) => (
                                    <label
                                        key={optIdx}
                                        className="flex min-h-11 cursor-pointer items-center gap-3 rounded-control px-2 text-ink hover:bg-sunken"
                                    >
                                        <input
                                            type="radio"
                                            name={q.id}
                                            value={optIdx}
                                            checked={answers[q.id] === optIdx}
                                            onChange={() => handleOptionChange(q.id, optIdx)}
                                            className="h-4 w-4 shrink-0 accent-accent"
                                        />
                                        <span>{option}</span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                    ))}

                    <Button type="submit">Submit Quiz</Button>
                </form>
            )}
        </Card>
    );
}
