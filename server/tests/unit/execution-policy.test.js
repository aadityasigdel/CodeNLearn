import { describe, expect, it } from "vitest";
import { EXECUTION_POLICY, validateExecutionPolicy } from "../../src/worker/executionPolicy.js";

describe("execution sandbox policy", () => {
    it("requires the fail-closed JavaScript policy", () => {
        expect(validateExecutionPolicy()).toEqual(EXECUTION_POLICY);
        expect(EXECUTION_POLICY.network).toBe("disabled");
        expect(EXECUTION_POLICY.user).toBe("non-root");
    });

    it("rejects unsafe policy changes", () => {
        expect(() => validateExecutionPolicy({ ...EXECUTION_POLICY, network: "enabled" })).toThrow();
        expect(() => validateExecutionPolicy({ ...EXECUTION_POLICY, user: "root" })).toThrow();
        expect(() => validateExecutionPolicy({ ...EXECUTION_POLICY, memoryMb: 512 })).toThrow();
    });
});
