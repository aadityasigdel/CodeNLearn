import { describe, expect, it, vi } from "vitest";
import { DEFAULT_MAX_OUTPUT_BYTES, RUN_STATUS } from "../services/execution/contract";
import { createTypeScriptRunner } from "../services/execution/tsRunner";

// Fake compiler worker: `script(worker, message)` decides how it answers, asynchronously.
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

const compilingScript = (js, diagnostics = []) => (worker, message) => {
    if (message.type === "init") emit(worker, { type: "ready" });
    if (message.type === "transpile") {
        emit(worker, { type: "transpiled", id: message.id, js, diagnostics });
    }
};

function createFakeJsRunner(result) {
    return {
        run: vi.fn().mockResolvedValue(result),
        cancel: vi.fn(),
    };
}

const passed = { status: RUN_STATUS.PASSED, stdout: [], stderr: [], tests: [], durationMs: 1 };
const request = { code: "function f(): number { return 1; }", functionName: "f", tests: [] };

describe("createTypeScriptRunner", () => {
    it("transpiles then runs the JavaScript through the JS runner", async () => {
        const worker = createFakeWorker(compilingScript("function f() { return 1; }"));
        const jsRunner = createFakeJsRunner(passed);
        const runner = createTypeScriptRunner({ workerFactory: () => worker, jsRunner });
        const phases = [];

        const result = await runner.run({ ...request, timeoutMs: 1234, onPhase: (phase) => phases.push(phase) });

        expect(result.status).toBe(RUN_STATUS.PASSED);
        expect(phases).toEqual(["loading", "running"]);
        expect(jsRunner.run).toHaveBeenCalledWith({
            code: "function f() { return 1; }",
            functionName: "f",
            tests: [],
            timeoutMs: 1234,
            maxOutputBytes: DEFAULT_MAX_OUTPUT_BYTES,
        });
    });

    it("keeps the compiler warm and skips the loading phase on later runs", async () => {
        const factory = vi.fn(() => createFakeWorker(compilingScript("js")));
        const runner = createTypeScriptRunner({ workerFactory: factory, jsRunner: createFakeJsRunner(passed) });
        const secondPhases = [];

        await runner.run(request);
        await runner.run({ ...request, onPhase: (phase) => secondPhases.push(phase) });

        expect(factory).toHaveBeenCalledTimes(1);
        expect(secondPhases).toEqual(["running"]);
    });

    it("reports syntax errors without running the code", async () => {
        const worker = createFakeWorker(compilingScript("", ["Line 1: ';' expected."]));
        const jsRunner = createFakeJsRunner(passed);
        const runner = createTypeScriptRunner({ workerFactory: () => worker, jsRunner });

        const result = await runner.run(request);

        expect(result.status).toBe(RUN_STATUS.ERROR);
        expect(result.stderr).toEqual(["Line 1: ';' expected."]);
        expect(jsRunner.run).not.toHaveBeenCalled();
    });

    it("reports a compiler load failure", async () => {
        const worker = createFakeWorker((w, message) => {
            if (message.type === "init") emit(w, { type: "init-error", message: "offline" });
        });
        const runner = createTypeScriptRunner({ workerFactory: () => worker, jsRunner: createFakeJsRunner(passed) });

        const result = await runner.run(request);

        expect(result.status).toBe(RUN_STATUS.ERROR);
        expect(result.stderr[0]).toMatch(/offline/);
        expect(worker.terminate).toHaveBeenCalled();
    });

    it("times out when the compiler never loads", async () => {
        const worker = createFakeWorker();
        const runner = createTypeScriptRunner({
            workerFactory: () => worker,
            jsRunner: createFakeJsRunner(passed),
            loadTimeoutMs: 30,
        });

        const result = await runner.run(request);

        expect(result.status).toBe(RUN_STATUS.ERROR);
        expect(result.stderr[0]).toMatch(/took too long/);
        expect(worker.terminate).toHaveBeenCalled();
    });

    it("cancels while the compiler is loading", async () => {
        const worker = createFakeWorker();
        const jsRunner = createFakeJsRunner(passed);
        const runner = createTypeScriptRunner({ workerFactory: () => worker, jsRunner });

        const pending = runner.run(request);
        await new Promise((resolve) => setTimeout(resolve, 10));
        runner.cancel();
        const result = await pending;

        expect(result.status).toBe(RUN_STATUS.CANCELLED);
        expect(jsRunner.run).not.toHaveBeenCalled();
        expect(jsRunner.cancel).toHaveBeenCalled();
    });

    it("cancel delegates to the JS runner while code is executing", () => {
        const jsRunner = createFakeJsRunner(passed);
        const runner = createTypeScriptRunner({ workerFactory: () => createFakeWorker(), jsRunner });

        runner.cancel();

        expect(jsRunner.cancel).toHaveBeenCalledTimes(1);
    });

    it("reports an error when the worker cannot be created", async () => {
        const runner = createTypeScriptRunner({
            workerFactory: () => {
                throw new Error("no worker support");
            },
            jsRunner: createFakeJsRunner(passed),
        });

        const result = await runner.run(request);

        expect(result.status).toBe(RUN_STATUS.ERROR);
        expect(result.stderr[0]).toMatch(/no worker support/);
    });
});
