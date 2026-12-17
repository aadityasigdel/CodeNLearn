import pythonWorkerSource from "./pythonWorker.js?raw";
import outputBufferCoreSource from "./outputBufferCore.js?raw";
import { createEmptyResult, DEFAULT_MAX_OUTPUT_BYTES, DEFAULT_TIMEOUT_MS, RUN_STATUS } from "./contract.js";
import { createIsolatedWorker } from "./isolatedWorker.js";

export const PYTHON_LOAD_TIMEOUT_MS = 60000;

function defaultWorkerFactory() {
    // Classic worker on purpose: pythonWorker.js has no imports and uses importScripts for Pyodide.
    return createIsolatedWorker({
        workerSource: `${outputBufferCoreSource}\n${pythonWorkerSource}`,
        scriptOrigins: ["https://cdn.jsdelivr.net"],
        connectOrigins: ["https://cdn.jsdelivr.net"],
    });
}

/**
 * Python runner (Phase 4B). Keeps one lazily created Pyodide worker warm between runs so
 * the ~10 MB runtime is loaded once per page. The execution timeout starts only after the
 * runtime is ready. A timeout or cancel terminates the worker (the only reliable way to stop
 * an infinite loop); the next run transparently starts a fresh worker.
 *
 * run() accepts an optional onPhase callback that receives "loading" and then "running".
 */
export function createPythonRunner({ workerFactory = defaultWorkerFactory, loadTimeoutMs = PYTHON_LOAD_TIMEOUT_MS } = {}) {
    let worker = null;
    let ready = false;
    let active = null;
    let nextId = 1;

    function dropWorker() {
        if (worker) worker.terminate();
        worker = null;
        ready = false;
    }

    function settle(entry, partial, { terminate = false } = {}) {
        if (entry.settled) return;
        entry.settled = true;
        clearTimeout(entry.loadTimer);
        clearTimeout(entry.runTimer);
        if (terminate) dropWorker();
        if (active === entry) active = null;
        entry.resolve({
            ...createEmptyResult(),
            durationMs: Date.now() - entry.startedAt,
            ...partial,
        });
    }

    function startExecution(entry) {
        if (entry.settled || entry.phase === "running") return;
        clearTimeout(entry.loadTimer);
        entry.phase = "running";
        if (entry.onPhase) entry.onPhase("running");
        entry.runTimer = setTimeout(() => {
            settle(
                entry,
                {
                    status: RUN_STATUS.TIMEOUT,
                    stderr: [`Execution stopped after ${entry.timeoutMs} ms. Check for an infinite loop.`],
                },
                { terminate: true },
            );
        }, entry.timeoutMs);
        try {
            worker.postMessage({
                type: "run",
                id: entry.id,
                code: entry.code,
                functionName: entry.functionName,
                tests: entry.tests,
                maxOutputBytes: entry.maxOutputBytes,
            });
        } catch (error) {
            settle(entry, { status: RUN_STATUS.ERROR, stderr: [`Could not send code to the runner: ${error.message}`] }, {
                terminate: true,
            });
        }
    }

    function handleMessage(message) {
        if (!message || !active) return;
        if (message.type === "ready") {
            ready = true;
            if (active.phase === "loading") startExecution(active);
        } else if (message.type === "init-error") {
            settle(
                active,
                { status: RUN_STATUS.ERROR, stderr: [`Could not load the Python runtime: ${message.message}`] },
                { terminate: true },
            );
        } else if (message.type === "result" && message.id === active.id) {
            settle(active, message.result);
        }
    }

    function run({
        code,
        functionName,
        tests = [],
        timeoutMs = DEFAULT_TIMEOUT_MS,
        maxOutputBytes = DEFAULT_MAX_OUTPUT_BYTES,
        onPhase,
    } = {}) {
        if (active) settle(active, { status: RUN_STATUS.CANCELLED, stderr: ["Run cancelled."] }, { terminate: true });

        return new Promise((resolve) => {
            const entry = {
                id: nextId++,
                resolve,
                startedAt: Date.now(),
                settled: false,
                phase: "loading",
                loadTimer: null,
                runTimer: null,
                code,
                functionName,
                tests,
                timeoutMs,
                maxOutputBytes,
                onPhase,
            };
            active = entry;

            if (!worker) {
                try {
                    worker = workerFactory();
                } catch (error) {
                    settle(entry, {
                        status: RUN_STATUS.ERROR,
                        stderr: [`Could not start the code runner: ${error.message}`],
                    });
                    return;
                }
                ready = false;
                worker.onmessage = (event) => handleMessage(event.data);
                worker.onerror = (event) => {
                    if (active) {
                        settle(
                            active,
                            { status: RUN_STATUS.ERROR, stderr: [event.message || "The Python runner crashed."] },
                            { terminate: true },
                        );
                    } else {
                        dropWorker();
                    }
                };
                try {
                    worker.postMessage({ type: "init" });
                } catch (error) {
                    settle(entry, {
                        status: RUN_STATUS.ERROR,
                        stderr: [`Could not start the Python runtime: ${error.message}`],
                    }, { terminate: true });
                    return;
                }
            }

            if (ready) {
                startExecution(entry);
            } else {
                if (onPhase) onPhase("loading");
                entry.loadTimer = setTimeout(() => {
                    settle(
                        entry,
                        {
                            status: RUN_STATUS.TIMEOUT,
                            stderr: ["The Python runtime took too long to load. Check your connection and try again."],
                        },
                        { terminate: true },
                    );
                }, loadTimeoutMs);
            }
        });
    }

    function cancel() {
        if (active) settle(active, { status: RUN_STATUS.CANCELLED, stderr: ["Run cancelled."] }, { terminate: true });
    }

    return { language: "python", run, cancel };
}
