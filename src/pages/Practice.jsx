/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import CodeEditor from "../components/practice/CodeEditor";
import LearningTopicLinks from "../components/learning/LearningTopicLinks";
import Button from "../components/ui/Button";
import Container from "../components/ui/Container";
import { useStudySpace } from "../context/StudySpaceContext";
import { getChallengesByLanguage, PRACTICE_LANGUAGES, practiceChallenges } from "../data/practice/index";
import { RUN_STATUS } from "../services/execution/contract";
import { createJsRunner } from "../services/execution/jsRunner";
import { createPythonRunner } from "../services/execution/pythonRunner";
import { createTypeScriptRunner } from "../services/execution/tsRunner";

const STATUS_LABEL = {
    [RUN_STATUS.PASSED]: "All tests passed",
    [RUN_STATUS.FAILED]: "Some tests failed",
    [RUN_STATUS.ERROR]: "Error",
    [RUN_STATUS.TIMEOUT]: "Timed out",
    [RUN_STATUS.CANCELLED]: "Cancelled",
};

const LOADING_MESSAGE = {
    python: "Loading the Python runtime. The first run downloads about 10 MB, then it is cached.",
    typescript: "Loading the TypeScript compiler. The first run downloads it, then it is cached.",
};

function initialCodes() {
    return Object.fromEntries(practiceChallenges.map((challenge) => [challenge.id, challenge.starterCode]));
}

function createDefaultRunners() {
    return { javascript: createJsRunner(), python: createPythonRunner(), typescript: createTypeScriptRunner() };
}

// `runners` can be injected (tests) as { javascript, python, typescript }.
export default function Practice({ runners: injectedRunners }) {
    const [searchParams] = useSearchParams();
    const requestedChallenge = practiceChallenges.find((item) => item.id === searchParams.get("challenge"));
    const runnersRef = useRef(injectedRunners || null);
    if (!runnersRef.current) runnersRef.current = createDefaultRunners();

    const { studySpace, recordCodingAttempt } = useStudySpace();

    const [language, setLanguage] = useState(
        requestedChallenge?.language || PRACTICE_LANGUAGES[0].id,
    );
    const [challengeId, setChallengeId] = useState(
        requestedChallenge?.id || getChallengesByLanguage(PRACTICE_LANGUAGES[0].id)[0].id,
    );
    const [codes, setCodes] = useState(initialCodes);
    const [phase, setPhase] = useState("idle");
    const [result, setResult] = useState(null);
    const [hintsShown, setHintsShown] = useState(0);
    const [showExplanation, setShowExplanation] = useState(false);

    const running = phase !== "idle";
    const challenges = getChallengesByLanguage(language);
    const challenge = practiceChallenges.find((item) => item.id === challengeId);
    const code = codes[challengeId];
    const saved = studySpace.codingAttempts?.[challengeId];
    const savedHistory = Array.isArray(saved?.history) ? saved.history : [];

    useEffect(() => {
        const runners = runnersRef.current;
        return () => Object.values(runners).forEach((runner) => runner.cancel());
    }, []);

    const resetPanel = () => {
        setResult(null);
        setHintsShown(0);
        setShowExplanation(false);
    };

    const selectLanguage = (nextLanguage) => {
        setLanguage(nextLanguage);
        setChallengeId(getChallengesByLanguage(nextLanguage)[0].id);
        resetPanel();
    };

    const selectChallenge = (id) => {
        setChallengeId(id);
        resetPanel();
    };

    const handleRun = async () => {
        setPhase("running");
        setResult(null);
        const outcome = await runnersRef.current[language].run({
            code,
            functionName: challenge.functionName,
            tests: challenge.tests,
            onPhase: (nextPhase) => setPhase(nextPhase),
        });
        setPhase("idle");
        setResult(outcome);
        if (outcome.status !== RUN_STATUS.CANCELLED) {
            recordCodingAttempt(challengeId, {
                status: outcome.status,
                passed: outcome.tests.filter((test) => test.passed).length,
                total: outcome.tests.length,
            });
        }
    };

    const handleReset = () => {
        setCodes((previous) => ({ ...previous, [challengeId]: challenge.starterCode }));
        setResult(null);
    };

    return (
        <Container as="main" className="py-8">
            <h1 className="text-title mb-2">Coding Practice</h1>
            <p className="mb-6 max-w-prose text-sm text-muted">
                Challenges run in your browser in a separate worker. The tests are visible to you and are a
                practice aid, not a secure grader.
            </p>

            <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Language">
                {PRACTICE_LANGUAGES.map((item) => (
                    <Button
                        key={item.id}
                        disabled={running}
                        aria-pressed={item.id === language}
                        variant={item.id === language ? "primary" : "secondary"}
                        onClick={() => selectLanguage(item.id)}
                    >
                        {item.label}
                    </Button>
                ))}
            </div>

            <div className="flex flex-col gap-6 md:flex-row">
                <nav aria-label="Challenges" className="md:w-60 md:shrink-0">
                    <ul className="space-y-1">
                        {challenges.map((item) => (
                            <li key={item.id}>
                                <button
                                    type="button"
                                    disabled={running}
                                    aria-current={item.id === challengeId ? "true" : undefined}
                                    onClick={() => selectChallenge(item.id)}
                                    className={`min-h-11 w-full rounded-control border px-3 py-2 text-left text-sm transition-colors disabled:opacity-60 ${
                                        item.id === challengeId
                                            ? "border-ink bg-ink text-paper"
                                            : "border-line bg-raised hover:bg-sunken"
                                    }`}
                                >
                                    {item.title}
                                    <span className="block text-xs opacity-80">{item.difficulty}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>

                <section className="min-w-0 flex-1" aria-labelledby="challenge-title">
                    <h2 id="challenge-title" className="text-xl font-semibold">
                        {challenge.title}
                    </h2>
                    <p className="mb-3 text-muted">{challenge.description}</p>
                    <LearningTopicLinks contentType="challenge" contentId={challenge.id} />

                    <CodeEditor
                        value={code}
                        language={language}
                        onChange={(next) => setCodes((previous) => ({ ...previous, [challengeId]: next }))}
                        ariaLabel={`Code editor for ${challenge.title}`}
                        readOnly={running}
                    />

                    <div className="mt-3 flex flex-wrap gap-2">
                        <Button onClick={handleRun} disabled={running}>
                            {running ? "Running..." : "Run tests"}
                        </Button>
                        <Button variant="danger" onClick={() => runnersRef.current[language].cancel()} disabled={!running}>
                            Cancel
                        </Button>
                        <Button variant="secondary" onClick={handleReset} disabled={running}>
                            Reset code
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={() => setHintsShown((count) => Math.min(count + 1, challenge.hints.length))}
                            disabled={hintsShown >= challenge.hints.length}
                        >
                            Show hint
                        </Button>
                        <Button variant="secondary" onClick={() => setShowExplanation((shown) => !shown)}>
                            {showExplanation ? "Hide explanation" : "Show explanation"}
                        </Button>
                    </div>

                    <div aria-live="polite" className="mt-2 text-sm text-muted">
                        {phase === "loading" && <p>{LOADING_MESSAGE[language]}</p>}
                    </div>

                    {hintsShown > 0 && (
                        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
                            {challenge.hints.slice(0, hintsShown).map((hint) => (
                                <li key={hint}>{hint}</li>
                            ))}
                        </ol>
                    )}
                    {showExplanation && (
                        <p className="mt-3 rounded-control border-l-4 border-warn bg-warn/10 p-3 text-sm">
                            {challenge.explanation}
                        </p>
                    )}

                    <div aria-live="polite" className="mt-4">
                        {result && (
                            <div>
                                <h3 className="font-semibold">
                                    <span>{STATUS_LABEL[result.status] || result.status}</span>
                                    <span className="ml-2 text-sm font-normal text-muted">{result.durationMs} ms</span>
                                </h3>
                                {result.tests.length > 0 && (
                                    <ul className="mt-2 space-y-1 text-sm">
                                        {result.tests.map((test) => (
                                            <li key={test.name} className={test.passed ? "text-ok" : "text-danger"}>
                                                {test.passed ? "Passed" : "Failed"}: {test.name}
                                                {!test.passed && (
                                                    <span className="block pl-4 text-ink">
                                                        Expected {test.expected}, got {test.error || test.actual}
                                                    </span>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                {result.stdout.length > 0 && (
                                    <pre className="mt-2 overflow-x-auto rounded-control bg-sunken p-2 text-sm">
                                        {result.stdout.join("\n")}
                                    </pre>
                                )}
                                {result.stderr.length > 0 && (
                                    <pre className="mt-2 overflow-x-auto rounded-control bg-danger/10 p-2 text-sm text-danger">
                                        {result.stderr.join("\n")}
                                    </pre>
                                )}
                            </div>
                        )}
                    </div>

                    {savedHistory.length > 0 && (
                        <section className="mt-6" aria-label="Attempt history">
                            <h3 className="font-semibold">Attempt history</h3>
                            <p className="text-sm text-muted">
                                {saved.attempts} attempt{saved.attempts === 1 ? "" : "s"}, best {saved.bestPassed}/{saved.total} tests passed
                            </p>
                            <ul className="mt-1 space-y-1 text-sm">
                                {savedHistory.map((attempt) => (
                                    <li key={attempt.at}>
                                        {new Date(attempt.at).toLocaleString()}: {STATUS_LABEL[attempt.status] || attempt.status}
                                        {attempt.total > 0 && ` (${attempt.passed}/${attempt.total})`}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                </section>
            </div>
        </Container>
    );
}
