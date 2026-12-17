import harnessCoreSource from "./harnessCore.js?raw";
import jsWorkerSource from "./jsWorker.js?raw";
import outputBufferCoreSource from "./outputBufferCore.js?raw";
import { createEmptyResult, DEFAULT_MAX_OUTPUT_BYTES, DEFAULT_TIMEOUT_MS, RUN_STATUS } from "./contract.js";
import { createIsolatedWorker } from "./isolatedWorker.js";

function defaultWorkerFactory() {
    return createIsolatedWorker({
        workerSource: `${outputBufferCoreSource}\n${harnessCoreSource}\n${jsWorkerSource}`,
    });
}

/**
 * JavaScript runner (Phase 4A). Each run uses a fresh dedicated Web Worker so an
 * infinite loop can never freeze the UI: on timeout or cancel the worker is
 * terminated outright. A custom workerFactory can be injected for testing.
 */
export function createJsRunner({ workerFactory = defaultWorkerFactory } = {}) {
    let active = null;

    function run({
        code,
        functionName,
        tests = [],
        timeoutMs = DEFAULT_TIMEOUT_MS,
        maxOutputBytes = DEFAULT_MAX_OUTPUT_BYTES,
    }) {
        if (active) active.settle({ status: RUN_STATUS.CANCELLED, stderr: ["Run cancelled."] });

        return new Promise((resolve) => {
            const startedAt = Date.now();
            let settled = false;
            let timer = null;
            let worker = null;

            const entry = {
                settle(partial) {
                    if (settled) return;
                    settled = true;
                    clearTimeout(timer);
                    if (worker) worker.terminate();
                    if (active === entry) active = null;
                    resolve({
                        ...createEmptyResult(),
                        durationMs: Date.now() - startedAt,
                        ...partial,
                    });
                },
            };
            active = entry;

            try {
                worker = workerFactory();
            } catch (error) {
                entry.settle({
                    status: RUN_STATUS.ERROR,
                    stderr: [`Could not start the code runner: ${error.message}`],
                });
                return;
            }

            timer = setTimeout(() => {
                entry.settle({
                    status: RUN_STATUS.TIMEOUT,
                    stderr: [`Execution stopped after ${timeoutMs} ms. Check for an infinite loop.`],
                });
            }, timeoutMs);

            worker.onmessage = (event) => entry.settle(event.data);
            worker.onerror = (event) =>
                entry.settle({
                    status: RUN_STATUS.ERROR,
                    stderr: [event.message || "The code runner crashed."],
                });

            try {
                worker.postMessage({ code, functionName, tests, maxOutputBytes });
            } catch (error) {
                entry.settle({
                    status: RUN_STATUS.ERROR,
                    stderr: [`Could not send code to the runner: ${error.message}`],
                });
            }
        });
    }

    function cancel() {
        if (active) active.settle({ status: RUN_STATUS.CANCELLED, stderr: ["Run cancelled."] });
    }

    return { language: "javascript", run, cancel };
}
