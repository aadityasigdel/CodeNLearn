import "./outputBufferCore.js";
import "./harnessCore.js";

const harness = globalThis.CNLExecutionHarness;

export const deepEqual = harness.deepEqual;
export const executeSubmission = harness.executeSubmission;
export const formatValue = harness.formatValue;
