export const EXECUTION_POLICY = Object.freeze({
    language: "javascript",
    wallClockMs: 3_000,
    cpuSeconds: 2,
    memoryMb: 128,
    maxProcesses: 16,
    maxOutputBytes: 64 * 1024,
    network: "disabled",
    filesystem: "temporary-readonly-root",
    user: "non-root",
});

export function validateExecutionPolicy(policy = EXECUTION_POLICY) {
    if (policy.language !== "javascript") throw new Error("Only JavaScript execution is enabled");
    if (policy.wallClockMs > 3_000 || policy.cpuSeconds > 2 || policy.memoryMb > 128) throw new Error("Execution limits exceed the security policy");
    if (policy.maxOutputBytes > 64 * 1024 || policy.network !== "disabled" || policy.user === "root") throw new Error("Sandbox policy is not sufficiently restricted");
    return policy;
}
