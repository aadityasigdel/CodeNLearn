/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import LearningTopicLinks from "../components/learning/LearningTopicLinks";
import CodeEditor from "../components/practice/CodeEditor";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import { useAuth } from "../context/AuthContext";
import { useStudySpace } from "../context/StudySpaceContext";
import { useToast } from "../context/ToastContext";
import { getChallengesByLanguage, PRACTICE_LANGUAGES, practiceChallenges } from "../data/practice/index";
import { apiRequest } from "../services/apiClient";
import { RUN_STATUS } from "../services/execution/contract";
import { createJsRunner } from "../services/execution/jsRunner";
import { createPythonRunner } from "../services/execution/pythonRunner";
import { createTypeScriptRunner } from "../services/execution/tsRunner";
import { consumeHintToken, loadHintTokens } from "../services/hintTokens";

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

const FILE_EXT = {
    javascript: "js",
    python: "py",
    typescript: "ts",
};

function initialCodes() {
    return Object.fromEntries(practiceChallenges.map((challenge) => [challenge.id, challenge.starterCode]));
}

function createDefaultRunners() {
    return { javascript: createJsRunner(), python: createPythonRunner(), typescript: createTypeScriptRunner() };
}

function statusPillClasses(status) {
    if (status === RUN_STATUS.PASSED) return "bg-ok/15 text-ok";
    if (status === RUN_STATUS.FAILED || status === RUN_STATUS.ERROR || status === RUN_STATUS.TIMEOUT) {
        return "bg-danger/15 text-danger";
    }
    return "bg-sunken text-muted";
}

// `runners` can be injected (tests) as { javascript, python, typescript }.
export default function Practice({ runners: injectedRunners, challengeIdOverride = null }) {
    const [searchParams] = useSearchParams();
    const isWeeklyMode = Boolean(challengeIdOverride) || searchParams.get("mode") === "weekly";
    const requestedChallenge = practiceChallenges.find(
        (item) => item.id === (challengeIdOverride || searchParams.get("challenge")),
    );
    const runnersRef = useRef(injectedRunners || null);
    if (!runnersRef.current) runnersRef.current = createDefaultRunners();

    const { studySpace, recordCodingAttempt } = useStudySpace();
    const { user, isBackendConnected } = useAuth();
    const { showToast } = useToast();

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
    const [hintTokens, setHintTokens] = useState(() => loadHintTokens());
    const [hintNotice, setHintNotice] = useState("");
    const [showExplanation, setShowExplanation] = useState(false);
    const [showSidebar, setShowSidebar] = useState(true);
    const [serverJob, setServerJob] = useState(null);
    const [serverJobError, setServerJobError] = useState("");

    const running = phase !== "idle";
    const challenges = getChallengesByLanguage(language);
    const isChallengeUnlocked = (index) => {
        if (index <= 0) return true;
        const prev = challenges[index - 1];
        return studySpace.codingAttempts?.[prev.id]?.lastStatus === RUN_STATUS.PASSED;
    };

    const requestedIndex = challenges.findIndex((item) => item.id === challengeId);
    const activeIndex =
        requestedIndex >= 0 && isChallengeUnlocked(requestedIndex) ? requestedIndex : 0;
    const challenge = challenges[activeIndex] || challenges[0];
    const code = codes[challenge.id];
    const saved = studySpace.codingAttempts?.[challenge.id];
    const savedHistory = Array.isArray(saved?.history) ? saved.history : [];

    useEffect(() => {
        const runners = runnersRef.current;
        return () => Object.values(runners).forEach((runner) => runner.cancel());
    }, []);

    useEffect(() => {
        if (!isBackendConnected || !user) {
            setHintTokens(loadHintTokens());
            return;
        }
        let active = true;
        apiRequest("/api/hints")
            .then((state) => {
                if (active && state && typeof state.remaining === "number") {
                    setHintTokens(state);
                }
            })
            .catch(() => {
                // Keep current display if server is temporarily unreachable.
            });
        return () => {
            active = false;
        };
    }, [isBackendConnected, user]);

    useEffect(() => {
        if (!serverJob?.id || !["queued", "running"].includes(serverJob.status)) return undefined;
        let active = true;
        const poll = async () => {
            try {
                const response = await apiRequest(`/api/v1/execution-jobs/${serverJob.id}`);
                if (active) setServerJob(response.job);
            } catch (error) {
                if (active) setServerJobError(error.message || "Unable to read execution status.");
            }
        };
        const timer = window.setInterval(poll, 800);
        poll();
        return () => { active = false; window.clearInterval(timer); };
    }, [serverJob]);

    const resetPanel = () => {
        setResult(null);
        setHintsShown(0);
        setHintNotice("");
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
            const passedCount = outcome.tests.filter((test) => test.passed).length;
            recordCodingAttempt(challenge.id, {
                status: outcome.status,
                passed: passedCount,
                total: outcome.tests.length,
            });
            showToast(
                outcome.status === RUN_STATUS.PASSED
                    ? `All ${outcome.tests.length} tests passed!`
                    : `${STATUS_LABEL[outcome.status] || outcome.status} (${passedCount}/${outcome.tests.length})`,
                { variant: outcome.status === RUN_STATUS.PASSED ? "success" : "warning" },
            );
        }
    };

    const handleServerSubmit = async () => {
        setServerJobError("");
        setServerJob({ status: "submitting" });
        try {
            const response = await apiRequest("/api/v1/execution-jobs", {
                method: "POST",
                body: { language: "javascript", source: code },
            });
            setServerJob(response.job);
        } catch (error) {
            setServerJob(null);
            setServerJobError(error.message || "Could not submit code to the secure worker.");
        }
    };

    const handleShowHint = async () => {
        if (hintsShown >= challenge.hints.length) return;
        if (isBackendConnected && user) {
            try {
                const nextState = await apiRequest("/api/hints/consume", { method: "POST" });
                setHintTokens(nextState);
                setHintNotice("");
                setHintsShown((count) => Math.min(count + 1, challenge.hints.length));
                showToast(`Hint revealed (${nextState.remaining}/${nextState.max} tokens left).`);
            } catch (err) {
                if (err.status === 429) {
                    setHintTokens((prev) => ({ ...prev, remaining: 0 }));
                    setHintNotice(err.message || "No hint tokens left today (0/3). Tokens refresh daily.");
                } else {
                    setHintNotice(err.message || "Could not verify hint token.");
                }
            }
            return;
        }

        const { ok, state } = consumeHintToken();
        setHintTokens(state);
        if (!ok) {
            setHintNotice("No hint tokens left today (0/3). Tokens refresh daily.");
            return;
        }
        setHintNotice("");
        setHintsShown((count) => Math.min(count + 1, challenge.hints.length));
        showToast(`Hint revealed (${state.remaining}/${state.max} tokens left).`);
    };

    const handleReset = () => {
        setCodes((previous) => ({ ...previous, [challenge.id]: challenge.starterCode }));
        setResult(null);
        showToast("Starter code restored.");
    };

    const prevChallenge = activeIndex > 0 ? challenges[activeIndex - 1] : null;
    const nextChallenge = activeIndex >= 0 && activeIndex < challenges.length - 1 ? challenges[activeIndex + 1] : null;
    const nextUnlocked = nextChallenge ? isChallengeUnlocked(activeIndex + 1) : false;

    return (
        <main className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
            <Breadcrumbs
                items={[
                    { label: "Home", to: "/home" },
                    { label: isWeeklyMode ? "Challenges" : "Practice", to: isWeeklyMode ? "/challenges" : "/practice" },
                    { label: challenge.title },
                ]}
            />
            {/* Top Workspace Header & Language Bar */}
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
                <div>
                    <h1 className="text-title">Coding Practice</h1>
                    <p className="mt-1 text-xs text-muted">
                        Runs isolated in a browser worker. Visible tests are a practice aid, not a secure grader.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="flex flex-wrap gap-1.5 rounded-card border border-line bg-sunken p-1" role="group" aria-label="Language">
                        {PRACTICE_LANGUAGES.map((item) => {
                            const langList = getChallengesByLanguage(item.id);
                            const passedCount = langList.filter(
                                (c) => studySpace.codingAttempts?.[c.id]?.lastStatus === "passed",
                            ).length;
                            return (
                                <Button
                                    key={item.id}
                                    size="sm"
                                    disabled={running}
                                    aria-pressed={item.id === language}
                                    variant={item.id === language ? "primary" : "ghost"}
                                    onClick={() => selectLanguage(item.id)}
                                >
                                    <span>{item.label}</span>
                                    <span aria-hidden="true" className="ml-1.5 font-mono text-[11px] opacity-80">
                                        {passedCount}/{langList.length}
                                    </span>
                                </Button>
                            );
                        })}
                    </div>

                    <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => setShowSidebar((prev) => !prev)}
                        className="hidden lg:inline-flex"
                    >
                        {showSidebar ? "Hide list" : "Show list"}
                    </Button>
                </div>
            </header>

            {isWeeklyMode && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-danger/30 bg-danger/10 px-4 py-3 text-sm">
                    <div className="flex items-center gap-2">
                        <span className="rounded-full bg-danger px-2.5 py-0.5 font-mono text-xs font-semibold text-paper">
                            Weekly Hard Challenge
                        </span>
                        <span className="font-medium text-ink">
                            +50 pts reward · Harder problem than standard practice drills.
                        </span>
                    </div>
                    <Button as={Link} to="/challenges" variant="secondary" size="sm">
                        Back to Challenges
                    </Button>
                </div>
            )}

            <div className={`grid gap-5 ${showSidebar ? "lg:grid-cols-[240px_1fr]" : "lg:grid-cols-1"}`}>
                {/* Challenge Navigator Rail */}
                {showSidebar && (
                    <nav aria-label="Challenges" className="rounded-card border border-line bg-raised p-3">
                        <p className="mb-2 px-2 font-mono text-xs font-semibold uppercase tracking-wide text-muted">
                            {PRACTICE_LANGUAGES.find((l) => l.id === language)?.label} Challenges ({challenges.length})
                        </p>
                        <ul className="grid gap-1.5 sm:grid-cols-3 lg:grid-cols-1">
                            {challenges.map((item, idx) => {
                                const attempt = studySpace.codingAttempts?.[item.id];
                                const passed = attempt?.lastStatus === RUN_STATUS.PASSED;
                                const unlocked = isChallengeUnlocked(idx);
                                const active = item.id === challenge.id;
                                return (
                                    <li key={item.id}>
                                        <button
                                            type="button"
                                            disabled={running || !unlocked}
                                            aria-current={active ? "true" : undefined}
                                            onClick={() => selectChallenge(item.id)}
                                            className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-control border px-3 py-2 text-left text-sm transition-colors disabled:opacity-50 ${
                                                active
                                                    ? "border-ink bg-ink text-paper"
                                                    : "border-transparent hover:bg-sunken"
                                            }`}
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate font-medium">
                                                    {idx + 1}. {item.title}
                                                </p>
                                                <p className={`text-xs ${active ? "text-paper/80" : "text-muted"}`}>
                                                    {unlocked ? item.difficulty : "Locked · Pass previous"}
                                                </p>
                                            </div>
                                            {passed ? (
                                                <span
                                                    aria-label="Solved"
                                                    className={`shrink-0 rounded-full px-1.5 py-0.5 font-mono text-xs font-bold ${
                                                        active ? "bg-paper/20 text-paper" : "bg-ok/15 text-ok"
                                                    }`}
                                                >
                                                    ✓
                                                </span>
                                            ) : !unlocked ? (
                                                <span aria-label="Locked" className="shrink-0 font-mono text-xs text-muted">
                                                    Locked
                                                </span>
                                            ) : null}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>
                )}

                {/* Main Two-Pane IDE Split: Problem Statement (Left) + Editor & Console (Right) */}
                <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(300px,0.92fr)_minmax(380px,1.28fr)] xl:items-start">
                    {/* Left Pane: Problem Details, Visible Tests, Hints, Attempt History */}
                    <Card as="section" aria-labelledby="challenge-title" className="space-y-5 p-5">
                        <div className="border-b border-line pb-4">
                            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                <span className="rounded-full bg-sunken px-2.5 py-0.5 font-mono text-xs font-medium text-muted">
                                    {challenge.difficulty}
                                </span>
                                <div className="flex items-center gap-1.5">
                                    <Button
                                        size="sm"
                                        variant="secondary"
                                        disabled={running || !prevChallenge}
                                        onClick={() => prevChallenge && selectChallenge(prevChallenge.id)}
                                    >
                                        ← Prev
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="secondary"
                                        disabled={running || !nextChallenge || !nextUnlocked}
                                        onClick={() => nextChallenge && selectChallenge(nextChallenge.id)}
                                    >
                                        Next →
                                    </Button>
                                </div>
                            </div>
                            <h2 id="challenge-title" className="text-xl font-bold">
                                {challenge.title}
                            </h2>
                            <p className="mt-2 leading-relaxed text-muted">{challenge.description}</p>
                        </div>

                        <div>
                            <h3 className="mb-2 font-mono text-xs font-semibold uppercase tracking-wide text-muted">
                                Visible Test Cases ({challenge.tests.length})
                            </h3>
                            <ul className="space-y-1.5 rounded-control border border-line bg-sunken/60 p-3 text-xs">
                                {challenge.tests.map((test) => (
                                    <li key={test.name} className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="font-medium text-ink">{test.name}</span>
                                        <code className="rounded bg-raised px-1.5 py-0.5 font-mono text-muted">
                                            {challenge.functionName}({(test.args || []).map((a) => JSON.stringify(a)).join(", ")}) → {JSON.stringify(test.expected)}
                                        </code>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <LearningTopicLinks contentType="challenge" contentId={challenge.id} />

                        {/* Hints & Explanation */}
                        <div className="space-y-3 border-t border-line pt-4">
                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={handleShowHint}
                                    disabled={hintsShown >= challenge.hints.length}
                                >
                                    Show hint
                                </Button>
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={() => setShowExplanation((shown) => !shown)}
                                >
                                    {showExplanation ? "Hide explanation" : "Show explanation"}
                                </Button>
                                <span
                                    className="rounded-full bg-sunken px-2.5 py-0.5 font-mono text-xs text-muted"
                                    title="Hint tokens refresh daily"
                                >
                                    Hint tokens: {hintTokens.remaining}/{hintTokens.max} (daily)
                                </span>
                                {challenge.hints.length > 0 && (
                                    <span className="self-center font-mono text-xs text-muted">
                                        Hints {hintsShown}/{challenge.hints.length}
                                    </span>
                                )}
                            </div>

                            {hintNotice && (
                                <p role="status" className="rounded-control bg-warn/10 px-3 py-2 text-xs text-warn">
                                    {hintNotice}
                                </p>
                            )}

                            {hintsShown > 0 && (
                                <ol className="list-decimal space-y-1 rounded-control bg-sunken p-3 pl-7 text-sm">
                                    {challenge.hints.slice(0, hintsShown).map((hint) => (
                                        <li key={hint}>{hint}</li>
                                    ))}
                                </ol>
                            )}
                            {showExplanation && (
                                <p className="rounded-control border-l-4 border-warn bg-warn/10 p-3 text-sm">
                                    {challenge.explanation}
                                </p>
                            )}
                        </div>

                        {savedHistory.length > 0 && (
                            <section className="border-t border-line pt-4" aria-label="Attempt history">
                                <h3 className="font-mono text-xs font-semibold uppercase tracking-wide text-muted">
                                    Attempt history
                                </h3>
                                <p className="mt-1 text-xs text-muted">
                                    {saved.attempts} attempt{saved.attempts === 1 ? "" : "s"}, best {saved.bestPassed}/{saved.total} tests passed
                                </p>
                                <ul className="mt-2 space-y-1 text-xs">
                                    {savedHistory.map((attempt) => (
                                        <li key={attempt.at} className="text-muted">
                                            {new Date(attempt.at).toLocaleString()}:{" "}
                                            {STATUS_LABEL[attempt.status] || attempt.status}
                                            {attempt.total > 0 && ` (${attempt.passed}/${attempt.total})`}
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}
                    </Card>

                    {/* Right Pane: Code Editor Toolbar + Editor + Test Output Console */}
                    <div className="min-w-0 space-y-4">
                        <Card className="overflow-hidden p-0">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-sunken px-4 py-2.5">
                                <span className="font-mono text-xs font-medium text-muted">
                                    {challenge.functionName}.{FILE_EXT[language] || "txt"}
                                </span>
                                <div className="flex flex-wrap gap-2">
                                    <Button size="sm" variant="secondary" onClick={handleReset} disabled={running}>
                                        Reset code
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="danger"
                                        onClick={() => runnersRef.current[language].cancel()}
                                        disabled={!running}
                                    >
                                        Cancel
                                    </Button>
                                    <Button size="sm" onClick={handleRun} disabled={running}>
                                        {running ? "Running..." : "Run tests"}
                                    </Button>
                                    {language === "javascript" && isBackendConnected && user && (
                                        <Button size="sm" variant="secondary" onClick={handleServerSubmit} disabled={serverJob?.status === "queued" || serverJob?.status === "running"}>
                                            Submit to server grader
                                        </Button>
                                    )}
                                </div>
                            </div>

                            <div className="p-3">
                                <CodeEditor
                                    value={code}
                                    language={language}
                                    onChange={(next) => setCodes((previous) => ({ ...previous, [challenge.id]: next }))}
                                    ariaLabel={`Code editor for ${challenge.title}`}
                                    readOnly={running}
                                />
                            </div>
                        </Card>

                        <Card as="section" aria-label="Execution output" className="p-4">
                            <div aria-live="polite" className="space-y-3">
                                {phase === "loading" && (
                                    <p className="rounded-control bg-sunken p-3 text-sm text-muted">
                                        {LOADING_MESSAGE[language]}
                                    </p>
                                )}

                                {!result && phase !== "loading" && (
                                    <p className="text-sm text-muted">
                                        Click <strong className="text-ink">Run tests</strong> to execute your solution against visible test cases.
                                    </p>
                                )}

                                {(serverJob || serverJobError) && (
                                    <div className="mt-3 rounded-control border border-line bg-sunken p-3 text-sm" role="status">
                                        <p className="font-medium text-ink">Server execution: {serverJob?.status || "failed"}</p>
                                        {serverJob?.status === "queued" || serverJob?.status === "running" ? (
                                            <p className="mt-1 text-muted">Your job is {serverJob.status}. Waiting for the isolated worker...</p>
                                        ) : null}
                                        {serverJob?.stdout ? <pre className="mt-2 whitespace-pre-wrap">{serverJob.stdout}</pre> : null}
                                        {serverJob?.stderr ? <pre className="mt-2 whitespace-pre-wrap text-danger">{serverJob.stderr}</pre> : null}
                                        {serverJob?.errorCode ? <p className="mt-1 text-danger">{serverJob.errorCode}</p> : null}
                                        {serverJobError ? <p className="mt-1 text-danger">{serverJobError}</p> : null}
                                    </div>
                                )}

                                {result && (
                                    <div className="space-y-3">
                                        <h3 className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                                            <span className={`rounded-full px-3 py-0.5 text-sm ${statusPillClasses(result.status)}`}>
                                                {STATUS_LABEL[result.status] || result.status}
                                            </span>
                                            <span className="font-mono text-xs font-normal text-muted">
                                                {result.durationMs} ms
                                            </span>
                                        </h3>

                                        {result.tests.length > 0 && (
                                            <ul className="space-y-1.5 text-sm">
                                                {result.tests.map((test) => (
                                                    <li
                                                        key={test.name}
                                                        className={`rounded-control border border-line px-3 py-2 ${
                                                            test.passed ? "text-ok" : "text-danger"
                                                        }`}
                                                    >
                                                        {test.passed ? "Passed" : "Failed"}: {test.name}
                                                        {!test.passed && (
                                                            <span className="block pl-2 text-xs text-ink">
                                                                Expected {test.expected}, got {test.error || test.actual}
                                                            </span>
                                                        )}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}

                                        {result.stdout.length > 0 && (
                                            <div>
                                                <p className="mb-1 font-mono text-xs font-semibold uppercase text-muted">
                                                    Console output
                                                </p>
                                                <pre className="overflow-x-auto rounded-control bg-sunken p-3 text-sm">
                                                    {result.stdout.join("\n")}
                                                </pre>
                                            </div>
                                        )}

                                        {result.stderr.length > 0 && (
                                            <div>
                                                <p className="mb-1 font-mono text-xs font-semibold uppercase text-danger">
                                                    Errors
                                                </p>
                                                <pre className="overflow-x-auto rounded-control bg-danger/10 p-3 text-sm text-danger">
                                                    {result.stderr.join("\n")}
                                                </pre>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </main>
    );
}
