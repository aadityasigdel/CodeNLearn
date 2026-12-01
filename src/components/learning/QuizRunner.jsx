import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useStudySpace } from "../../context/StudySpaceContext";
import { getLessonById } from "../../data/courses/index";
import CodeBlock from "./CodeBlock";

// eslint-disable-next-line react/prop-types
export default function QuizRunner({ quiz, basePath = "/python" }) {
    // eslint-disable-next-line react/prop-types
    const { id: quizId, lessonId, title, passingScore, questions, nextLessonSlug, nextLessonLabel } = quiz;
    const { studySpace, recordQuizScore, resetQuizScore, markLesson } = useStudySpace();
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
        <section className="flex-1 p-6 sm:p-8 bg-white shadow-lg rounded-lg m-4 sm:m-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-4 mb-6">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-blue-600 mb-1">
                        Knowledge Check • Passing score: {passingScore}/{totalQuestions}
                    </p>
                    <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
                </div>
                {linkedLesson && (
                    <Link
                        to={`${basePath}/${linkedLesson.slug}`}
                        className="text-sm font-medium text-blue-600 hover:underline"
                    >
                        Review Lesson
                    </Link>
                )}
            </div>

            {submitted ? (
                <div className="space-y-6">
                    <div
                        role="status"
                        className={`p-5 rounded-lg border-l-4 ${
                            score >= passingScore
                                ? "bg-green-50 border-green-500 text-green-900"
                                : "bg-amber-50 border-amber-500 text-amber-900"
                        }`}
                    >
                        <h2 className="text-2xl font-bold mb-1">
                            Your score: {score} / {totalQuestions}
                        </h2>
                        <p className="text-sm">{getFeedbackMessage()}</p>
                        {savedQuiz && typeof savedQuiz.bestScore === "number" && (
                            <p className="text-xs mt-2 font-medium">
                                Best recorded score: {savedQuiz.bestScore} / {totalQuestions}
                            </p>
                        )}
                    </div>

                    {/* Per-question review when answers were submitted in this session */}
                    {Object.keys(answers).length > 0 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-800">Answer Review</h3>
                            {/* eslint-disable-next-line react/prop-types */}
                            {questions.map((q, index) => {
                                const selected = answers[q.id];
                                const isCorrect = selected === q.correctIndex;
                                return (
                                    <div
                                        key={q.id}
                                        className={`p-4 rounded-lg border ${
                                            isCorrect
                                                ? "border-green-200 bg-green-50/50"
                                                : "border-red-200 bg-red-50/50"
                                        }`}
                                    >
                                        <p className="font-semibold text-gray-900">
                                            {index + 1}. {q.prompt}
                                        </p>
                                        {q.code && <CodeBlock code={q.code} language="python" />}
                                        <p className="text-sm mt-2">
                                            <span className="font-medium">Your answer: </span>
                                            {selected !== undefined ? q.options[selected] : "Not answered"}{" "}
                                            {isCorrect ? "(Correct)" : "(Incorrect)"}
                                        </p>
                                        {!isCorrect && (
                                            <p className="text-sm text-green-800 mt-1">
                                                <span className="font-medium">Correct answer: </span>
                                                {q.options[q.correctIndex]}
                                            </p>
                                        )}
                                        <p className="text-sm text-gray-700 mt-2">{q.explanation}</p>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    <div className="flex flex-wrap gap-3 pt-2">
                        <button
                            type="button"
                            onClick={handleRetake}
                            className="bg-orange-500 text-white py-2 px-6 rounded-md font-medium hover:bg-orange-600 transition"
                        >
                            Retake Quiz
                        </button>
                        {nextLessonSlug ? (
                            <Link
                                to={`${basePath}/${nextLessonSlug}`}
                                className="bg-green-600 text-white py-2 px-6 rounded-md font-medium hover:bg-green-700 transition"
                            >
                                {nextLessonLabel || "Next Lesson"}
                            </Link>
                        ) : (
                            <Link
                                to="/study"
                                className="bg-blue-600 text-white py-2 px-6 rounded-md font-medium hover:bg-blue-700 transition"
                            >
                                View Progress in Study Space
                            </Link>
                        )}
                    </div>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                    {validationError && (
                        <div role="alert" className="bg-red-50 border-l-4 border-red-500 text-red-800 p-3 rounded text-sm">
                            {validationError}
                        </div>
                    )}

                    {/* eslint-disable-next-line react/prop-types */}
                    {questions.map((q, index) => (
                        <fieldset key={q.id} className="border border-gray-200 rounded-lg p-4">
                            <legend className="text-lg font-semibold text-gray-800 px-1">
                                {index + 1}. {q.prompt}
                            </legend>
                            {q.code && <CodeBlock code={q.code} language="python" />}
                            <div className="mt-3 space-y-2">
                                {q.options.map((option, optIdx) => (
                                    <label key={optIdx} className="flex items-center gap-2 cursor-pointer text-gray-700">
                                        <input
                                            type="radio"
                                            name={q.id}
                                            value={optIdx}
                                            checked={answers[q.id] === optIdx}
                                            onChange={() => handleOptionChange(q.id, optIdx)}
                                        />
                                        <span>{option}</span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                    ))}

                    <button
                        type="submit"
                        className="bg-blue-600 text-white py-2.5 px-6 rounded-md font-medium hover:bg-blue-700 transition"
                    >
                        Submit Quiz
                    </button>
                </form>
            )}
        </section>
    );
}
