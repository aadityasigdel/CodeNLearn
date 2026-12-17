import { describe, expect, it, vi } from "vitest";
import { RUN_STATUS } from "../services/execution/contract";
import { createPythonRunner } from "../services/execution/pythonRunner";

// Fake worker: `script(worker, message)` decides how it answers, asynchronously like a real worker.
function createFakeWorker(script) {
    const worker = {
        onmessage: null,
        onerror: null,
        terminate: vi.fn(),
        messages: [],
        postMessage: vi.fn((message) => {
            worker.messages.push(message);
            if (script) setTimeout(() => script(worker, message), 0);
        }),
    };
    return worker;
}

const emit = (worker, data) => worker.onmessage({ data });

const passingScript = (worker, message) => {
    if (message.type === "init") emit(worker, { type: "ready" });
    if (message.type === "run") {
        emit(worker, {
            type: "result",
            id: message.id,
            result: { status: RUN_STATUS.PASSED, stdout: ["hi"], stderr: [], tests: [], durationMs: 2 },
        });
    }
};

const request = { code: "def f(): pass", functionName: "f", tests: [] };

describe("createPythonRunner", () => {
    it("loads the runtime, reports phases, and returns the result", async () => {
        const worker = createFakeWorker(passingScript);
        const runner = createPythonRunner({ workerFactory: () => worker });
        const phases = [];

        const result = await runner.run({ ...request, onPhase: (phase) => phases.push(phase) });

        expect(result.status).toBe(RUN_STATUS.PASSED);
        expect(result.stdout).toEqual(["hi"]);
        expect(phases).toEqual(["loading", "running"]);
        expect(worker.messages.map((message) => message.type)).toEqual(["init", "run"]);
        expect(worker.terminate).not.toHaveBeenCalled();
    });

    it("passes the output limit to the Python worker", async () => {
        const worker = createFakeWorker(passingScript);
        const runner = createPythonRunner({ workerFactory: () => worker });

        await runner.run({ ...request, maxOutputBytes: 128 });

        expect(worker.messages.find((message) => message.type === "run").maxOutputBytes).toBe(128);
    });

    it("keeps the runtime warm between runs", async () => {
        const factory = vi.fn(() => createFakeWorker(passingScript));
        const runner = createPythonRunner({ workerFactory: factory });

        await runner.run(request);
        const second = await runner.run(request);

        expect(second.status).toBe(RUN_STATUS.PASSED);
        expect(factory).toHaveBeenCalledTimes(1);
    });

    it("terminates the worker on timeout and starts a fresh one next time", async () => {
        const workers = [];
        const factory = vi.fn(() => {
            const worker = createFakeWorker((w, message) => {
                if (message.type === "init") emit(w, { type: "ready" });
                // Never answers "run": simulates an infinite loop.
            });
            workers.push(worker);
            return worker;
        });
        const runner = createPythonRunner({ workerFactory: factory });

        const result = await runner.run({ ...request, timeoutMs: 30 });

        expect(result.status).toBe(RUN_STATUS.TIMEOUT);
        expect(workers[0].terminate).toHaveBeenCalledTimes(1);

        const next = runner.run({ ...request, timeoutMs: 30 });
        await next;
        expect(factory).toHaveBeenCalledTimes(2);
    });

    it("cancels a run and terminates the worker", async () => {
        const worker = createFakeWorker((w, message) => {
            if (message.type === "init") emit(w, { type: "ready" });
        });
        const runner = createPythonRunner({ workerFactory: () => worker });

        const pending = runner.run({ ...request, timeoutMs: 5000 });
        await new Promise((resolve) => setTimeout(resolve, 20));
        runner.cancel();
        const result = await pending;

        expect(result.status).toBe(RUN_STATUS.CANCELLED);
        expect(worker.terminate).toHaveBeenCalledTimes(1);
    });

    it("times out when the runtime never finishes loading", async () => {
        const worker = createFakeWorker();
        const runner = createPythonRunner({ workerFactory: () => worker, loadTimeoutMs: 30 });

        const result = await runner.run(request);

        expect(result.status).toBe(RUN_STATUS.TIMEOUT);
        expect(result.stderr[0]).toMatch(/took too long to load/);
        expect(worker.terminate).toHaveBeenCalled();
    });

    it("reports a runtime load failure", async () => {
        const worker = createFakeWorker((w, message) => {
            if (message.type === "init") emit(w, { type: "init-error", message: "offline" });
        });
        const runner = createPythonRunner({ workerFactory: () => worker });

        const result = await runner.run(request);

        expect(result.status).toBe(RUN_STATUS.ERROR);
        expect(result.stderr[0]).toMatch(/offline/);
    });

    it("reports a worker crash", async () => {
        const worker = createFakeWorker((w) => w.onerror({ message: "boom" }));
        const runner = createPythonRunner({ workerFactory: () => worker });

        const result = await runner.run(request);

        expect(result.status).toBe(RUN_STATUS.ERROR);
        expect(result.stderr).toEqual(["boom"]);
    });

    it("reports an error when the worker cannot be created", async () => {
        const runner = createPythonRunner({
            workerFactory: () => {
                throw new Error("no worker support");
            },
        });

        const result = await runner.run(request);

        expect(result.status).toBe(RUN_STATUS.ERROR);
        expect(result.stderr[0]).toMatch(/no worker support/);
    });

    it("reports a message-cloning failure instead of leaving the run pending", async () => {
        const worker = createFakeWorker((w, message) => {
            if (message.type === "init") emit(w, { type: "ready" });
        });
        const originalPostMessage = worker.postMessage;
        worker.postMessage = vi.fn((message) => {
            if (message.type === "run") throw new DOMException("cannot clone", "DataCloneError");
            originalPostMessage(message);
        });
        const runner = createPythonRunner({ workerFactory: () => worker });

        const result = await runner.run(request);

        expect(result.status).toBe(RUN_STATUS.ERROR);
        expect(result.stderr[0]).toMatch(/Could not send code/);
        expect(worker.terminate).toHaveBeenCalled();
    });

    it("cancel is a no-op when nothing is running", () => {
        const runner = createPythonRunner({ workerFactory: () => createFakeWorker() });
        expect(() => runner.cancel()).not.toThrow();
    });
});
