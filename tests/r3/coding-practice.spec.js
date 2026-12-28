import { test, expect } from "@playwright/test";
import process from "node:process";

const referenceSolution =
    "function sumArray(numbers) { return numbers.reduce((total, number) => total + number, 0); }";
const wrongSolution = "function sumArray(numbers) { return 0; }";

async function openPractice(page) {
    await page.goto("/practice?challenge=js-sum-array");
    await expect(page.getByRole("heading", { name: "Sum an Array" })).toBeVisible();
}

async function replaceEditorCode(page, code) {
    const editor = page.getByRole("textbox", { name: "Code editor for Sum an Array" });
    await editor.click();
    await page.keyboard.press("Control+A");
    await page.keyboard.insertText(code);
}

async function openPythonPractice(page) {
    await page.goto("/practice?challenge=py-sum-list");
    await expect(page.getByRole("heading", { name: "Sum a List" })).toBeVisible();
}

async function replacePythonEditorCode(page, code) {
    const editor = page.getByRole("textbox", { name: "Code editor for Sum a List" });
    await editor.click();
    await page.keyboard.press("Control+A");
    await page.keyboard.insertText(code);
}

test.describe("JavaScript real-browser coding practice", () => {
    test("JavaScript reference solution passes visible tests", async ({ page }) => {
        await openPractice(page);
        await replaceEditorCode(page, referenceSolution);
        await page.getByRole("button", { name: "Run tests" }).click();

        await expect(page.getByText("All tests passed", { exact: true })).toBeVisible();
        await expect(page.getByText("Passed: Adds positive numbers", { exact: true })).toBeVisible();
        await expect(page.getByText("Passed: Handles negatives", { exact: true })).toBeVisible();
        await expect(page.getByText("Passed: Empty array returns 0", { exact: true })).toBeVisible();
        await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
    });

    test("learner code cannot access app-origin network or storage", async ({ page }) => {
        await openPractice(page);
        const appOrigin = new URL(page.url()).origin;
        const probeUrl = `${appOrigin}/__r3_isolation_probe__`;
        const probeKey = "__r3_isolation_probe__";
        const appOriginRequests = [];

        await page.route(probeUrl, async (route) => {
            appOriginRequests.push(route.request().url());
            await route.fulfill({ status: 200, body: "unexpected app-origin access" });
        });
        page.on("request", (request) => {
            if (request.url() === probeUrl) appOriginRequests.push(request.url());
        });

        await replaceEditorCode(
            page,
            `function sumArray(numbers) {
                console.log("learner origin: " + globalThis.location.origin);
                for (const storageName of ["localStorage", "sessionStorage"]) {
                    try {
                        globalThis[storageName].setItem(${JSON.stringify(probeKey)}, "worker");
                        console.log(storageName + " write succeeded");
                    } catch (error) {
                        console.log(storageName + " write blocked: " + error.name);
                    }
                }
                if (!globalThis.__r3IsolationFetchAttempted) {
                    globalThis.__r3IsolationFetchAttempted = true;
                    console.log("app-origin fetch attempted");
                    void fetch(${JSON.stringify(probeUrl)}).catch(() => {});
                }
                return numbers.reduce((total, number) => total + number, 0);
            }`,
        );
        await page.getByRole("button", { name: "Run tests" }).click();

        const executionOutput = page.locator("pre").filter({ hasText: "localStorage write blocked:" });
        await expect(page.getByText("All tests passed", { exact: true })).toBeVisible();
        await expect(executionOutput).toContainText("learner origin: null");
        await expect(executionOutput).toContainText(/localStorage write blocked: (SecurityError|TypeError)/);
        await expect(executionOutput).toContainText(/sessionStorage write blocked: (SecurityError|TypeError)/);
        await expect(executionOutput).toContainText("app-origin fetch attempted");
        await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();

        expect(appOriginRequests).toEqual([]);
        await expect.poll(() =>
            page.evaluate(
                ({ key }) => ({
                    localStorage: window.localStorage.getItem(key),
                    sessionStorage: window.sessionStorage.getItem(key),
                }),
                { key: probeKey },
            ),
        ).toEqual({ localStorage: null, sessionStorage: null });
    });

    test("JavaScript wrong solution fails visible tests with exact expected actual text", async ({ page }) => {
        await openPractice(page);
        await replaceEditorCode(page, wrongSolution);
        await page.getByRole("button", { name: "Run tests" }).click();

        await expect(page.getByText("Some tests failed", { exact: true })).toBeVisible();
        await expect(page.getByText(/Expected 6, got 0/)).toBeVisible();
        await expect(page.getByText(/Expected 0, got 0/)).toHaveCount(0);
        await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
    });

    test("JavaScript infinite loop times out and re-enables Run", async ({ page }) => {
        await openPractice(page);
        await replaceEditorCode(
            page,
            "function sumArray(numbers) { while (true) {} }",
        );
        await page.getByRole("button", { name: "Run tests" }).click();

        await expect(page.getByText("Timed out", { exact: true })).toBeVisible({ timeout: 7000 });
        await expect(page.getByText(/Execution stopped after 3000 ms/)).toBeVisible();
        await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
    });

    test("JavaScript manual cancel stops an infinite loop", async ({ page }) => {
        await openPractice(page);
        await replaceEditorCode(
            page,
            "function sumArray(numbers) { while (true) {} }",
        );
        await page.getByRole("button", { name: "Run tests" }).click();
        await page.getByRole("button", { name: "Cancel" }).click();

        await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
        await expect(page.getByText("Run cancelled.", { exact: true })).toBeVisible();
        await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
    });

    test("JavaScript output flood is truncated", async ({ page }) => {
        await openPractice(page);
        await replaceEditorCode(
            page,
            'function sumArray(numbers) { console.log("x".repeat(60000)); return numbers.reduce((total, number) => total + number, 0); }',
        );
        await page.getByRole("button", { name: "Run tests" }).click();

        await expect(page.getByText("All tests passed", { exact: true })).toBeVisible();
        await expect(page.getByText("Output truncated.", { exact: true })).toBeVisible();
        await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
    });
});

// CDN-backed runtimes are opt-in because external startup is not deterministic in CI.
// Python/TypeScript runner behavior is covered by local unit tests; run the real CDN smoke
// tests explicitly with RUN_EXTERNAL_RUNTIME_TESTS=1 when network verification is desired.
test.describe("Python real-browser coding practice", () => {
    test.describe.configure({ mode: "serial", timeout: 90000, skip: !process.env.RUN_EXTERNAL_RUNTIME_TESTS });

    test("Python reference solution passes visible tests", async ({ page }) => {
        await openPythonPractice(page);
        await replacePythonEditorCode(page, "def sum_list(numbers):\n    return sum(numbers)\n");
        await page.getByRole("button", { name: "Run tests" }).click();

        await expect(page.getByText(/Loading the Python runtime/)).toBeVisible();
        await expect(page.getByText("All tests passed", { exact: true })).toBeVisible({ timeout: 70000 });
        await expect(page.getByText("Passed: Adds positive numbers", { exact: true })).toBeVisible();
        await expect(page.getByText("Passed: Handles negatives", { exact: true })).toBeVisible();
        await expect(page.getByText("Passed: Empty list returns 0", { exact: true })).toBeVisible();
        await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
    });

    test("Python wrong solution fails visible tests with exact expected actual text", async ({ page }) => {
        await openPythonPractice(page);
        await replacePythonEditorCode(page, "def sum_list(numbers):\n    return 0\n");
        await page.getByRole("button", { name: "Run tests" }).click();

        await expect(page.getByText("Some tests failed", { exact: true })).toBeVisible({ timeout: 70000 });
        await expect(page.getByText(/Expected 6, got 0/)).toBeVisible();
        await expect(page.getByText(/Expected 0, got 0/)).toHaveCount(0);
        await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
    });

    test("Python runtime syntax error returns Error", async ({ page }) => {
        await openPythonPractice(page);
        await replacePythonEditorCode(page, "def sum_list(numbers)\n    return sum(numbers)\n");
        await page.getByRole("button", { name: "Run tests" }).click();

        await expect(page.getByText("Error", { exact: true })).toBeVisible({ timeout: 70000 });
        await expect(page.getByText(/SyntaxError:/)).toBeVisible();
        await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
    });

    test("Python manual cancel stops an infinite loop", async ({ page }) => {
        await openPythonPractice(page);
        await replacePythonEditorCode(page, "def sum_list(numbers):\n    while True:\n        pass\n");
        await page.getByRole("button", { name: "Run tests" }).click();
        const loadingMessage = page.getByText(/Loading the Python runtime/);
        await expect(loadingMessage).toBeVisible({ timeout: 70000 });
        await expect(loadingMessage).toBeHidden({ timeout: 70000 });
        await expect(page.getByRole("button", { name: "Cancel" })).toBeEnabled();
        await expect(page.getByText("Timed out", { exact: true })).toHaveCount(0);
        await page.getByRole("button", { name: "Cancel" }).click();

        await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
        await expect(page.getByText("Run cancelled.", { exact: true })).toBeVisible();
        await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
    });

    test("Python infinite loop times out and re-enables Run", async ({ page }) => {
        await openPythonPractice(page);
        await replacePythonEditorCode(page, "def sum_list(numbers):\n    while True:\n        pass\n");
        await page.getByRole("button", { name: "Run tests" }).click();

        await expect(page.getByText("Timed out", { exact: true })).toBeVisible({ timeout: 70000 });
        await expect(page.getByText(/Execution stopped after 3000 ms/)).toBeVisible();
        await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
    });
});

async function openTypeScriptPractice(page) {
    await page.goto("/practice?challenge=ts-sum-array");
    await page.getByRole("button", { name: "TypeScript" }).click();
    await expect(page.getByRole("heading", { name: "Sum an Array (Typed)" })).toBeVisible();
}

async function replaceTypeScriptEditorCode(page, code) {
    const editor = page.getByRole("textbox", { name: "Code editor for Sum an Array (Typed)" });
    await editor.click();
    await page.keyboard.press("Control+A");
    await page.keyboard.insertText(code);
}

test.describe("TypeScript real-browser coding practice", () => {
    test.describe.configure({ mode: "serial", timeout: 90000, skip: !process.env.RUN_EXTERNAL_RUNTIME_TESTS });

    test("TypeScript reference pass exercises the real CDN compiler and JS runner", async ({ page }) => {
        const compilerRequests = [];
        const compilerFailures = [];
        const compilerResponses = [];
        page.on("request", (request) => {
            if (request.url().includes("cdn.jsdelivr.net")) compilerRequests.push(request.url());
        });
        page.on("response", (response) => {
            if (response.url().includes("cdn.jsdelivr.net")) {
                compilerResponses.push({ url: response.url(), status: response.status() });
            }
        });
        page.on("requestfailed", (request) => {
            if (request.url().includes("cdn.jsdelivr.net")) {
                compilerFailures.push({ url: request.url(), error: request.failure()?.errorText || "unknown" });
            }
        });

        await openTypeScriptPractice(page);
        await replaceTypeScriptEditorCode(
            page,
            "function sumArray(numbers: number[]): number { return numbers.reduce((total, number) => total + number, 0); }",
        );
        await page.getByRole("button", { name: "Run tests" }).click();

        await expect(page.getByText("All tests passed", { exact: true })).toBeVisible({ timeout: 60000 });
        await expect(page.getByText("Passed: Adds positive numbers", { exact: true })).toBeVisible();
        await expect(page.getByText("Passed: Handles negatives", { exact: true })).toBeVisible();
        await expect(page.getByText("Passed: Empty array returns 0", { exact: true })).toBeVisible();
        await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();

        expect(compilerRequests).toContain(
            "https://cdn.jsdelivr.net/npm/typescript@5.6.3/lib/typescript.js",
        );
        expect(compilerFailures).toEqual([]);
        expect(compilerResponses).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    url: "https://cdn.jsdelivr.net/npm/typescript@5.6.3/lib/typescript.js",
                    status: 200,
                }),
            ]),
        );
    });

    test("TypeScript wrong implementation fails visible tests", async ({ page }) => {
        await openTypeScriptPractice(page);
        await replaceTypeScriptEditorCode(
            page,
            "function sumArray(numbers: number[]): number { return 1; }",
        );
        await page.getByRole("button", { name: "Run tests" }).click();

        await expect(page.getByText("Some tests failed", { exact: true })).toBeVisible({ timeout: 60000 });
        await expect(page.getByText(/Failed: Adds positive numbers/)).toBeVisible();
        await expect(page.getByText(/Expected 6, got 1/)).toBeVisible();
        await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
    });

    test("TypeScript syntax diagnostics stop before JS execution", async ({ page }) => {
        await openTypeScriptPractice(page);
        await replaceTypeScriptEditorCode(
            page,
            "function sumArray(numbers: number[]): number { return numbers.reduce((total, number) => total + number, 0);",
        );
        await page.getByRole("button", { name: "Run tests" }).click();

        await expect(page.getByText("Error", { exact: true })).toBeVisible({ timeout: 60000 });
        await expect(page.getByText(/Line 1:/)).toBeVisible();
        await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
    });

    test("TypeScript cancel while compiler loading remains cancelled", async ({ page }) => {
        await page.route("https://cdn.jsdelivr.net/**", async (route) => {
            await new Promise((resolve) => setTimeout(resolve, 1200));
            await route.continue();
        });

        await openTypeScriptPractice(page);
        await replaceTypeScriptEditorCode(
            page,
            "function sumArray(numbers: number[]): number { return 0; }",
        );
        await page.getByRole("button", { name: "Run tests" }).click();

        await expect(page.getByText(/Loading the TypeScript compiler/)).toBeVisible();
        await page.getByRole("button", { name: "Cancel" }).click();
        await expect(page.getByText("Cancelled", { exact: true })).toBeVisible({ timeout: 60000 });
        await expect(page.getByText("Run cancelled.", { exact: true })).toBeVisible();
        await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
    });

    test("TypeScript cancel after execution starts delegates to the JS runner", async ({ page }) => {
        await openTypeScriptPractice(page);
        await replaceTypeScriptEditorCode(
            page,
            "function sumArray(numbers: number[]): number { while (true) {} return 0; }",
        );
        await page.getByRole("button", { name: "Run tests" }).click();

        const loadingMessage = page.getByText(/Loading the TypeScript compiler/);
        await expect(loadingMessage).toBeVisible({ timeout: 60000 });
        await expect(loadingMessage).toBeHidden({ timeout: 60000 });
        await expect(page.getByRole("button", { name: "Running..." })).toBeVisible();
        await expect(page.getByRole("button", { name: "Cancel" })).toBeEnabled({ timeout: 60000 });
        await page.getByRole("button", { name: "Cancel" }).click();

        await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
        await expect(page.getByText("Run cancelled.", { exact: true })).toBeVisible();
        await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
    });

    test("TypeScript infinite loop timeout is reported by the JS runner", async ({ page }) => {
        await openTypeScriptPractice(page);
        await replaceTypeScriptEditorCode(
            page,
            "function sumArray(numbers: number[]): number { while (true) {} return 0; }",
        );
        await page.getByRole("button", { name: "Run tests" }).click();

        await expect(page.getByText("Timed out", { exact: true })).toBeVisible({ timeout: 60000 });
        await expect(page.getByText(/Execution stopped after 3000 ms/)).toBeVisible();
        await expect(page.getByRole("button", { name: "Run tests" })).toBeEnabled();
    });
});
