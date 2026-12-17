// Shared execution contract for in-browser coding practice (Phase 4).
//
// Every language runner (JavaScript in 4A, Python in 4B, TypeScript in 4C)
// exposes the same shape:
//
//   {
//     language: string,
//     run({ code, functionName, tests, timeoutMs }) => Promise<RunResult>,
//     cancel() => void,
//   }
//
// RunResult:
//   {
//     status: one of RUN_STATUS,
//     stdout: string[],
//     stderr: string[],
//     tests: [{ name, passed, expected, actual, error? }],
//     durationMs: number,
//   }
//
// NOTE: Browser-delivered tests are visible and inspectable by the learner.
// They are a practice aid, not a secure or tamper-proof grader (see SECURITY.md).

export const RUN_STATUS = Object.freeze({
    IDLE: "idle",
    RUNNING: "running",
    PASSED: "passed",
    FAILED: "failed",
    ERROR: "error",
    TIMEOUT: "timeout",
    CANCELLED: "cancelled",
});

export const DEFAULT_TIMEOUT_MS = 3000;
export const DEFAULT_MAX_OUTPUT_BYTES = 50 * 1024;

export function createEmptyResult(status = RUN_STATUS.IDLE) {
    return { status, stdout: [], stderr: [], tests: [], durationMs: 0, outputTruncated: false };
}
