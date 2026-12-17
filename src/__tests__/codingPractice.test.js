import { describe, expect, it } from "vitest";
import { getChallengesByLanguage, PRACTICE_LANGUAGES, practiceChallenges } from "../data/practice/index";
import { RUN_STATUS } from "../services/execution/contract";
import { executeSubmission } from "../services/execution/harness";
import { validatePracticeChallenges } from "../services/practiceValidator";
import { loadStudySpace, saveCodingAttempt } from "../services/storage";

describe("saveCodingAttempt", () => {
    it("records the first attempt", () => {
        saveCodingAttempt("js-sum-array", { status: "failed", passed: 1, total: 3 });
        const entry = loadStudySpace().data.codingAttempts["js-sum-array"];

        expect(entry.attempts).toBe(1);
        expect(entry.bestPassed).toBe(1);
        expect(entry.total).toBe(3);
        expect(entry.lastStatus).toBe("failed");
        expect(entry.history).toHaveLength(1);
        expect(entry.history[0]).toMatchObject({ status: "failed", passed: 1, total: 3 });
    });

    it("tracks attempts and the best score, newest first", () => {
        saveCodingAttempt("py-sum-list", { status: "failed", passed: 2, total: 3 });
        saveCodingAttempt("py-sum-list", { status: "failed", passed: 1, total: 3 });
        saveCodingAttempt("py-sum-list", { status: "passed", passed: 3, total: 3 });
        const entry = loadStudySpace().data.codingAttempts["py-sum-list"];

        expect(entry.attempts).toBe(3);
        expect(entry.bestPassed).toBe(3);
        expect(entry.lastStatus).toBe("passed");
        expect(entry.history[0].status).toBe("passed");
    });

    it("keeps only the 10 most recent attempts", () => {
        for (let index = 0; index < 12; index += 1) {
            saveCodingAttempt("js-reverse-string", { status: "failed", passed: 0, total: 3 });
        }
        const entry = loadStudySpace().data.codingAttempts["js-reverse-string"];

        expect(entry.attempts).toBe(12);
        expect(entry.history).toHaveLength(10);
    });

    it("never stores source code or non-numeric counts", () => {
        saveCodingAttempt("js-sum-array", { status: "error", passed: NaN, total: undefined });
        const entry = loadStudySpace().data.codingAttempts["js-sum-array"];

        expect(entry.history[0]).toMatchObject({ passed: 0, total: 0 });
        expect(Object.keys(entry.history[0]).sort()).toEqual(["at", "passed", "status", "total"]);
    });

    it("keeps attempts for different challenges separate", () => {
        saveCodingAttempt("js-sum-array", { status: "passed", passed: 3, total: 3 });
        saveCodingAttempt("py-sum-list", { status: "failed", passed: 0, total: 3 });
        const { codingAttempts } = loadStudySpace().data;

        expect(codingAttempts["js-sum-array"].lastStatus).toBe("passed");
        expect(codingAttempts["py-sum-list"].lastStatus).toBe("failed");
    });
});

describe("practice challenge data", () => {
    it("has unique ids across all languages", () => {
        const ids = practiceChallenges.map((challenge) => challenge.id);
        expect(new Set(ids).size).toBe(ids.length);
    });

    it("offers at least one challenge for every listed language", () => {
        PRACTICE_LANGUAGES.forEach((language) => {
            expect(getChallengesByLanguage(language.id).length).toBeGreaterThan(0);
        });
    });

    it("gives every challenge valid, visible tests and a function in its starter code", () => {
        practiceChallenges.forEach((challenge) => {
            expect(challenge.functionName).toMatch(/^[A-Za-z_$][A-Za-z0-9_$]*$/);
            expect(challenge.starterCode).toContain(challenge.functionName);
            expect(challenge.referenceSolution).toContain(challenge.functionName);
            expect(challenge.tests.length).toBeGreaterThanOrEqual(3);
            expect(challenge.tests.length).toBeLessThanOrEqual(5);
            expect(challenge.hints.length).toBeGreaterThanOrEqual(1);
            expect(challenge.hints.length).toBeLessThanOrEqual(2);
            expect(challenge.explanation.length).toBeGreaterThan(0);
            challenge.tests.forEach((test) => {
                expect(Array.isArray(test.args)).toBe(true);
                expect(test).toHaveProperty("expected");
            });
        });
    });

    it("validates the full challenge shape and rejects under-tested or solution-less content", () => {
        expect(validatePracticeChallenges(practiceChallenges)).toEqual([]);
        const invalid = {
            ...practiceChallenges[0],
            tests: practiceChallenges[0].tests.slice(0, 2),
            referenceSolution: "",
        };
        expect(validatePracticeChallenges([invalid])).toEqual(
            expect.arrayContaining([
                expect.stringContaining("3 to 5 visible tests"),
                expect.stringContaining("matching reference solution"),
            ]),
        );
    });

    it("runs every JavaScript reference solution against all visible tests", () => {
        getChallengesByLanguage("javascript").forEach((challenge) => {
            const result = executeSubmission({
                code: challenge.referenceSolution,
                functionName: challenge.functionName,
                tests: challenge.tests,
            });

            expect(result.status).toBe(RUN_STATUS.PASSED);
            expect(result.tests.every((test) => test.passed)).toBe(true);
        });
    });

    it("uses Python def syntax for Python challenges", () => {
        getChallengesByLanguage("python").forEach((challenge) => {
            expect(challenge.starterCode).toContain(`def ${challenge.functionName}(`);
        });
    });
});
