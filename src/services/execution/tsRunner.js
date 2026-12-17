import tsTranspileWorkerSource from "./tsTranspileWorker.js?raw";
import { createEmptyResult, DEFAULT_MAX_OUTPUT_BYTES, DEFAULT_TIMEOUT_MS, RUN_STATUS } from "./contract.js";
import { createJsRunner } from "./jsRunner.js";
import { createIsolatedWorker } from "./isolatedWorker.js";

export const TYPESCRIPT_LOAD_TIMEOUT_MS = 60000;

function defaultWorkerFactory() {
    // Classic worker on purpose: tsTranspileWorker.js has no imports and uses importScripts.
    return createIsolatedWorker({
        workerSource: tsTranspileWorkerSource,
        scriptOrigins: ["https://cdn.jsdelivr.net"],
    });
}

function failure(startedAt, status, messages) {
    return { ...createEmptyResult(), status, stderr: messages, durationMs: Date.now() - startedAt };
}

/**
 * TypeScript runner (Phase 4C). Stage 1 transpiles the learner's TypeScript to JavaScript in a
 * lazily loaded compiler worker (kept warm between runs). Stage 2 hands the JavaScript to the
 * existing JavaScript runner, so timeouts, cancellation and the test harness are shared.
 * Only syntax errors are reported; full type checking is not performed.
 *
 * run() accepts an optional onPhase callback ("loading" only on the first run, then "running").
 */
export function createTypeScriptRunner({
    workerFactory = defaultWorkerFactory,
    jsRunner = createJsRunner(),
    loadTimeoutMs = TYPESCRIPT_LOAD_TIMEOUT_MS,
} = {}) {
    let worker = null;
    let ready = false;
    let pending = null;
    let nextId = 1;

    function dropWorker() {
        if (worker) worker.terminate();
        worker = null;
        ready = false;
    }

    function transpile(code) {
        if (pending) pending.finish({ cancelled: true });

        return new Promise((resolve) => {
            const entry = { id: nextId++, done: false, sent: false, timer: null };

            entry.finish = (outcome, { terminate = false } = {}) => {
                if (entry.done) return;
                entry.done = true;
                clearTimeout(entry.timer);
                if (terminate) dropWorker();
                if (pending === entry) pending = null;
                resolve(outcome);
            };
            entry.send = () => {
                if (entry.sent || entry.done) return;
                entry.sent = true;
                try {
                    worker.postMessage({ type: "transpile", id: entry.id, code });
                } catch (error) {
                    entry.finish({ error: `Could not send code to the TypeScript compiler: ${error.message}` }, {
                        terminate: true,
                    });
                }
            };
            pending = entry;

            entry.timer = setTimeout(() => {
                entry.finish(
                    { error: "The TypeScript compiler took too long to load. Check your connection and try again." },
                    { terminate: true },
                );
            }, loadTimeoutMs);

            if (!worker) {
                try {
                    worker = workerFactory();
                } catch (error) {
                    entry.finish({ error: `Could not start the code runner: ${error.message}` });
                    return;
                }
                ready = false;
                worker.onmessage = (event) => {
                    const message = event.data;
                    if (!message || !pending) return;
                    if (message.type === "ready") {
                        ready = true;
                        pending.send();
                    } else if (message.type === "init-error") {
                        pending.finish(
                            { error: `Could not load the TypeScript compiler: ${message.message}` },
                            { terminate: true },
                        );
                    } else if (message.type === "transpiled" && message.id === pending.id) {
                        pending.finish({ js: message.js, diagnostics: message.diagnostics || [] });
                    }
                };
                worker.onerror = (event) => {
                    if (pending) {
                        pending.finish({ error: event.message || "The TypeScript compiler crashed." }, { terminate: true });
                    } else {
                        dropWorker();
                    }
                };
                try {
                    worker.postMessage({ type: "init" });
                } catch (error) {
                    entry.finish({ error: `Could not start the TypeScript compiler: ${error.message}` }, {
                        terminate: true,
                    });
                    return;
                }
            }

            if (ready) entry.send();
        });
    }

    async function run({
        code,
        functionName,
        tests = [],
        timeoutMs = DEFAULT_TIMEOUT_MS,
        maxOutputBytes = DEFAULT_MAX_OUTPUT_BYTES,
        onPhase,
    } = {}) {
        const startedAt = Date.now();
        if (!ready && onPhase) onPhase("loading");

        const outcome = await transpile(code);

        if (outcome.cancelled) return failure(startedAt, RUN_STATUS.CANCELLED, ["Run cancelled."]);
        if (outcome.error) return failure(startedAt, RUN_STATUS.ERROR, [outcome.error]);
        if (outcome.diagnostics.length > 0) return failure(startedAt, RUN_STATUS.ERROR, outcome.diagnostics);

        if (onPhase) onPhase("running");
        return jsRunner.run({ code: outcome.js, functionName, tests, timeoutMs, maxOutputBytes });
    }

    function cancel() {
        if (pending) pending.finish({ cancelled: true }, { terminate: true });
        jsRunner.cancel();
    }

    return { language: "typescript", run, cancel };
}
