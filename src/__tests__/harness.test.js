import { describe, expect, it } from "vitest";
import { RUN_STATUS } from "../services/execution/contract";
import { deepEqual, executeSubmission } from "../services/execution/harness";
import { jsChallenges } from "../data/practice/jsChallenges";

describe("deepEqual", () => {
    it("compares primitives, arrays and objects structurally", () => {
        expect(deepEqual(1, 1)).toBe(true);
        expect(deepEqual(NaN, NaN)).toBe(true);
        expect(deepEqual([1, [2]], [1, [2]])).toBe(true);
        expect(deepEqual({ a: 1 }, { a: 1 })).toBe(true);
        expect(deepEqual([1], { 0: 1 })).toBe(false);
        expect(deepEqual({ a: 1 }, { a: 2 })).toBe(false);
        expect(deepEqual(null, {})).toBe(false);
    });
});

describe("executeSubmission", () => {
    const tests = [
        { name: "adds", args: [1, 2], expected: 3 },
        { name: "adds negatives", args: [-1, -2], expected: -3 },
    ];

    it("passes when every test passes", () => {
        const result = executeSubmission({
            code: "function add(a, b) { return a + b; }",
            functionName: "add",
            tests,
        });
        expect(result.status).toBe(RUN_STATUS.PASSED);
        expect(result.tests).toHaveLength(2);
        expect(result.tests.every((test) => test.passed)).toBe(true);
    });

    it("fails and reports expected vs actual", () => {
        const result = executeSubmission({
            code: "function add(a, b) { return a - b; }",
            functionName: "add",
            tests,
        });
        expect(result.status).toBe(RUN_STATUS.FAILED);
        expect(result.tests[0]).toMatchObject({ passed: false, expected: "3", actual: "-1" });
    });

    it("captures console output", () => {
        const result = executeSubmission({
            code: 'function add(a, b) { console.log("sum", a + b); console.error("oops"); return a + b; }',
            functionName: "add",
            tests: [tests[0]],
        });
        expect(result.stdout).toEqual(["sum 3"]);
        expect(result.stderr).toEqual(["oops"]);
    });

    it("bounds combined stdout and stderr and reports truncation", () => {
        const result = executeSubmission({
            code: 'function add() { for (let i = 0; i < 1000; i += 1) console.log("x".repeat(100)); return 1; }',
            functionName: "add",
            tests: [{ name: "runs", args: [], expected: 1 }],
            maxOutputBytes: 64,
        });

        expect(result.outputTruncated).toBe(true);
        expect(result.stderr).toContain("Output truncated.");
        expect(new TextEncoder().encode([...result.stdout, ...result.stderr].join("\n")).length).toBeLessThanOrEqual(64);
    });

    it("reports a syntax error", () => {
        const result = executeSubmission({ code: "function add( {", functionName: "add", tests });
        expect(result.status).toBe(RUN_STATUS.ERROR);
        expect(result.stderr[0]).toMatch(/SyntaxError/);
    });

    it("reports a missing function", () => {
        const result = executeSubmission({ code: "const x = 1;", functionName: "add", tests });
        expect(result.status).toBe(RUN_STATUS.ERROR);
        expect(result.stderr[0]).toMatch(/not found/);
    });

    it("records a thrown error as a failed test", () => {
        const result = executeSubmission({
            code: 'function add() { throw new Error("boom"); }',
            functionName: "add",
            tests: [tests[0]],
        });
        expect(result.status).toBe(RUN_STATUS.FAILED);
        expect(result.tests[0].error).toMatch(/boom/);
    });

    it("rejects an unsafe function name", () => {
        const result = executeSubmission({ code: "", functionName: "a; evil()", tests });
        expect(result.status).toBe(RUN_STATUS.ERROR);
    });
});

describe("jsChallenges data", () => {
    it("has unique ids and valid function names", () => {
        const ids = jsChallenges.map((challenge) => challenge.id);
        expect(new Set(ids).size).toBe(ids.length);
        jsChallenges.forEach((challenge) => {
            expect(challenge.functionName).toMatch(/^[A-Za-z_$][A-Za-z0-9_$]*$/);
            expect(challenge.starterCode).toContain(challenge.functionName);
            expect(challenge.tests.length).toBeGreaterThan(0);
        });
    });
});
