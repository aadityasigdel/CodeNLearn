/* global importScripts, loadPyodide */

// Python runner worker (Phase 4B). Classic, self-contained Web Worker with no imports
// so it works unchanged in Vite dev and production builds.
//
// Pyodide is loaded lazily on the first "init"/"run" message from a pinned CDN version
// (about 10 MB, cached by the browser afterwards). The main thread keeps this worker warm
// between runs and terminates it for hard timeouts and cancellation.

const PYODIDE_VERSION = "0.26.4";
const PYODIDE_BASE_URL = "https://cdn.jsdelivr.net/pyodide/v" + PYODIDE_VERSION + "/full/";

const PYTHON_HARNESS = String.raw`
import copy
import json


def _cnl_format(value):
    try:
        return json.dumps(value)
    except (TypeError, ValueError):
        return repr(value)


def _cnl_equal(actual, expected):
    if isinstance(actual, bool) != isinstance(expected, bool):
        return False
    if isinstance(actual, tuple):
        actual = list(actual)
    return actual == expected


def cnl_run(code, function_name, tests_json):
    tests = json.loads(tests_json)
    namespace = {"__name__": "__learner__"}
    try:
        exec(compile(code, "<your code>", "exec"), namespace)
    except BaseException as error:
        return json.dumps({
            "status": "error",
            "message": type(error).__name__ + ": " + str(error),
            "tests": [],
        })

    target = namespace.get(function_name)
    if not callable(target):
        return json.dumps({
            "status": "error",
            "message": 'Function "' + function_name + '" was not found. Keep the function name unchanged.',
            "tests": [],
        })

    results = []
    for index, test in enumerate(tests):
        name = test.get("name") or "Test " + str(index + 1)
        expected = test.get("expected")
        entry = {"name": name, "expected": _cnl_format(expected)}
        try:
            actual = target(*copy.deepcopy(test.get("args", [])))
            entry["passed"] = _cnl_equal(actual, expected)
            entry["actual"] = _cnl_format(actual)
        except BaseException as error:
            entry["passed"] = False
            entry["actual"] = ""
            entry["error"] = type(error).__name__ + ": " + str(error)
        results.append(entry)

    status = "passed" if all(item["passed"] for item in results) else "failed"
    return json.dumps({"status": status, "tests": results})
`;

let runtimePromise = null;
let activeOutputBuffer = null;

function loadRuntime() {
    if (!runtimePromise) {
        runtimePromise = (async () => {
            importScripts(PYODIDE_BASE_URL + "pyodide.js");
            const pyodide = await loadPyodide({ indexURL: PYODIDE_BASE_URL });
            pyodide.setStdout({ batched: (line) => activeOutputBuffer?.write("stdout", line) });
            pyodide.setStderr({ batched: (line) => activeOutputBuffer?.write("stderr", line) });
            pyodide.runPython(PYTHON_HARNESS);
            return pyodide;
        })().catch((error) => {
            runtimePromise = null;
            throw error;
        });
    }
    return runtimePromise;
}

async function handleRun(message) {
    const startedAt = performance.now();
    const output = globalThis.CNLCreateOutputBuffer(message.maxOutputBytes);
    activeOutputBuffer = output;
    let result;
    try {
        const pyodide = await loadRuntime();
        const runLearnerCode = pyodide.globals.get("cnl_run");
        let raw;
        try {
            raw = runLearnerCode(message.code, message.functionName, JSON.stringify(message.tests || []));
        } finally {
            runLearnerCode.destroy();
        }
        const parsed = JSON.parse(raw);
        if (parsed.message) output.write("stderr", parsed.message);
        result = {
            status: parsed.status,
            ...output.snapshot(),
            tests: parsed.tests || [],
        };
    } catch (error) {
        result = {
            status: "error",
            ...output.snapshot(),
            tests: [],
        };
        output.write("stderr", String((error && error.message) || error));
        result.stderr = output.snapshot().stderr;
        result.outputTruncated = output.snapshot().outputTruncated;
    } finally {
        activeOutputBuffer = null;
    }
    result.durationMs = Math.round(performance.now() - startedAt);
    self.postMessage({ type: "result", id: message.id, result });
}

self.onmessage = async (event) => {
    const message = event.data || {};
    if (message.type === "init") {
        try {
            await loadRuntime();
            self.postMessage({ type: "ready" });
        } catch (error) {
            self.postMessage({ type: "init-error", message: String((error && error.message) || error) });
        }
        return;
    }
    if (message.type === "run") {
        await handleRun(message);
    }
};
