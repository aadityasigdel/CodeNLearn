import { test, expect } from "@playwright/test";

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

test.describe("Python real-browser coding practice", () => {
    test.describe.configure({ mode: "serial", timeout: 90000 });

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
