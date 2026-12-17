// Dedicated Web Worker entry for the JavaScript runner (Phase 4A).
// The sandboxed worker bootstrap loads harnessCore.js before this script.
self.onmessage = (event) => {
    const { code, functionName, tests, maxOutputBytes } = event.data || {};
    const startedAt = performance.now();
    const result = globalThis.CNLExecutionHarness.executeSubmission({ code, functionName, tests, maxOutputBytes });
    self.postMessage({ ...result, durationMs: Math.round(performance.now() - startedAt) });
};
