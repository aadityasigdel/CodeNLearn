import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_MAX_OUTPUT_BYTES, RUN_STATUS } from "../services/execution/contract";
import { createJsRunner } from "../services/execution/jsRunner";

function createFakeWorker(onPost) {
    const worker = {
        onmessage: null,
        onerror: null,
        terminate: vi.fn(),
        postMessage: vi.fn((message) => {
            if (onPost) onPost(worker, message);
        }),
    };
    return worker;
}

const request = { code: "function f() {}", functionName: "f", tests: [], maxOutputBytes: DEFAULT_MAX_OUTPUT_BYTES };

describe("createJsRunner", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("resolves with the worker result and terminates the worker", async () => {
        const worker = createFakeWorker((w) => {
            w.onmessage({ data: { status: RUN_STATUS.PASSED, stdout: ["hi"], stderr: [], tests: [], durationMs: 4 } });
        });
        const runner = createJsRunner({ workerFactory: () => worker });

        const result = await runner.run(request);

        expect(result.status).toBe(RUN_STATUS.PASSED);
        expect(result.stdout).toEqual(["hi"]);
        expect(worker.postMessage).toHaveBeenCalledWith(request);
        expect(worker.terminate).toHaveBeenCalledTimes(1);
    });

    it("terminates the worker and reports a timeout", async () => {
        const worker = createFakeWorker();
        const runner = createJsRunner({ workerFactory: () => worker });

        const pending = runner.run({ ...request, timeoutMs: 100 });
        vi.advanceTimersByTime(100);
        const result = await pending;

        expect(result.status).toBe(RUN_STATUS.TIMEOUT);
        expect(worker.terminate).toHaveBeenCalledTimes(1);
    });

    it("cancels a running execution", async () => {
        const worker = createFakeWorker();
        const runner = createJsRunner({ workerFactory: () => worker });

        const pending = runner.run(request);
        runner.cancel();
        const result = await pending;

        expect(result.status).toBe(RUN_STATUS.CANCELLED);
        expect(worker.terminate).toHaveBeenCalledTimes(1);
    });

    it("cancel is a no-op when nothing is running", () => {
        const runner = createJsRunner({ workerFactory: () => createFakeWorker() });
        expect(() => runner.cancel()).not.toThrow();
    });

    it("reports a worker crash as an error", async () => {
        const worker = createFakeWorker((w) => {
            w.onerror({ message: "crashed" });
        });
        const runner = createJsRunner({ workerFactory: () => worker });

        const result = await runner.run(request);

        expect(result.status).toBe(RUN_STATUS.ERROR);
        expect(result.stderr).toEqual(["crashed"]);
    });

    it("reports an error when the worker cannot be created", async () => {
        const runner = createJsRunner({
            workerFactory: () => {
                throw new Error("no worker support");
            },
        });

        const result = await runner.run(request);

        expect(result.status).toBe(RUN_STATUS.ERROR);
        expect(result.stderr[0]).toMatch(/no worker support/);
    });

    it("reports a message-cloning failure and terminates the worker", async () => {
        const worker = createFakeWorker();
        worker.postMessage.mockImplementation(() => {
            throw new DOMException("cannot clone", "DataCloneError");
        });
        const runner = createJsRunner({ workerFactory: () => worker });

        const result = await runner.run(request);

        expect(result.status).toBe(RUN_STATUS.ERROR);
        expect(result.stderr[0]).toMatch(/Could not send code/);
        expect(worker.terminate).toHaveBeenCalledTimes(1);
    });

    it("cancels the previous run when a new one starts", async () => {
        const workers = [];
        const runner = createJsRunner({
            workerFactory: () => {
                const worker = createFakeWorker();
                workers.push(worker);
                return worker;
            },
        });

        const first = runner.run(request);
        const second = runner.run(request);
        const firstResult = await first;
        runner.cancel();
        const secondResult = await second;

        expect(firstResult.status).toBe(RUN_STATUS.CANCELLED);
        expect(secondResult.status).toBe(RUN_STATUS.CANCELLED);
        expect(workers).toHaveLength(2);
    });
});
