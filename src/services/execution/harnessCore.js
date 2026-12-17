(() => {
    const RUN_STATUS = {
        PASSED: "passed",
        FAILED: "failed",
        ERROR: "error",
    };
    const IDENTIFIER_PATTERN = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

    function formatValue(value) {
        if (value === undefined) return "undefined";
        if (typeof value === "function") return "[Function]";
        if (typeof value === "number" && Number.isNaN(value)) return "NaN";
        try {
            return JSON.stringify(value);
        } catch {
            return String(value);
        }
    }

    function formatLogArg(value) {
        return typeof value === "string" ? value : formatValue(value);
    }

    function deepEqual(a, b) {
        if (a === b) return true;
        if (typeof a === "number" && typeof b === "number" && Number.isNaN(a) && Number.isNaN(b)) {
            return true;
        }
        if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) {
            return false;
        }
        if (Array.isArray(a) !== Array.isArray(b)) return false;
        const keysA = Object.keys(a);
        const keysB = Object.keys(b);
        if (keysA.length !== keysB.length) return false;
        return keysA.every((key) => Object.prototype.hasOwnProperty.call(b, key) && deepEqual(a[key], b[key]));
    }

    function cloneArgs(args) {
        if (typeof structuredClone === "function") {
            try {
                return structuredClone(args);
            } catch {
                return args;
            }
        }
        return args;
    }

    function errorResult(output, message) {
        output.write("stderr", message);
        return { status: RUN_STATUS.ERROR, ...output.snapshot(), tests: [] };
    }

    function executeSubmission({ code, functionName, tests = [], maxOutputBytes }) {
        const output = globalThis.CNLCreateOutputBuffer(maxOutputBytes);

        if (typeof code !== "string" || !IDENTIFIER_PATTERN.test(functionName || "")) {
            return errorResult(output, "Invalid submission: code or function name is missing.");
        }

        const sandboxConsole = {
            log: (...args) => output.write("stdout", args.map(formatLogArg).join(" ")),
            info: (...args) => output.write("stdout", args.map(formatLogArg).join(" ")),
            warn: (...args) => output.write("stderr", args.map(formatLogArg).join(" ")),
            error: (...args) => output.write("stderr", args.map(formatLogArg).join(" ")),
        };

        let target;
        try {
            const factory = new Function(
                "console",
                `"use strict";\n${code}\n;return typeof ${functionName} === "function" ? ${functionName} : undefined;`,
            );
            target = factory(sandboxConsole);
        } catch (error) {
            return errorResult(output, `${error.name}: ${error.message}`);
        }

        if (!target) {
            return errorResult(
                output,
                `Function "${functionName}" was not found. Keep the function name unchanged.`,
            );
        }

        const results = tests.map((test, index) => {
            const name = test.name || `Test ${index + 1}`;
            const expected = formatValue(test.expected);
            try {
                const actualValue = target(...cloneArgs(test.args || []));
                return {
                    name,
                    passed: deepEqual(actualValue, test.expected),
                    expected,
                    actual: formatValue(actualValue),
                };
            } catch (error) {
                return {
                    name,
                    passed: false,
                    expected,
                    actual: "",
                    error: `${error.name}: ${error.message}`,
                };
            }
        });

        return {
            status: results.every((result) => result.passed) ? RUN_STATUS.PASSED : RUN_STATUS.FAILED,
            ...output.snapshot(),
            tests: results,
        };
    }

    globalThis.CNLExecutionHarness = { deepEqual, executeSubmission, formatValue };
})();
