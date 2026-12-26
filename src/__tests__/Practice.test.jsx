import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import { StudySpaceProvider } from "../context/StudySpaceContext";
import Practice from "../pages/Practice";
import { RUN_STATUS } from "../services/execution/contract";
import { loadStudySpace, saveCodingAttempt } from "../services/storage";

// CodeMirror needs real layout APIs that jsdom lacks, so the editor is replaced by a textarea.
vi.mock("../components/practice/CodeEditor", () => ({
    default: ({ value, onChange, ariaLabel }) => (
        <textarea aria-label={ariaLabel} value={value} onChange={(event) => onChange(event.target.value)} />
    ),
}));

function createFakeRunner(outcome) {
    return {
        run: vi.fn().mockResolvedValue(outcome),
        cancel: vi.fn(),
    };
}

function renderPractice(runners, path = "/practice") {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <AuthProvider>
                <StudySpaceProvider>
                    <Practice runners={runners} />
                </StudySpaceProvider>
            </AuthProvider>
        </MemoryRouter>,
    );
}

const failedOutcome = {
    status: RUN_STATUS.FAILED,
    stdout: [],
    stderr: [],
    durationMs: 3,
    tests: [{ name: "Adds positive numbers", passed: false, expected: "6", actual: "0" }],
};

describe("Practice page", () => {
    it("shows the first challenge and the not-a-secure-grader notice", () => {
        renderPractice({ javascript: createFakeRunner({}), python: createFakeRunner({}) });
        expect(screen.getByRole("heading", { name: "Sum an Array" })).toBeInTheDocument();
        expect(screen.getByText(/not a secure grader/i)).toBeInTheDocument();
    });

    it("opens the challenge selected from learning search results once unlocked", () => {
        saveCodingAttempt("js-sum-array", { status: "passed", passed: 3, total: 3 });
        renderPractice(
            { javascript: createFakeRunner({}), python: createFakeRunner({}), typescript: createFakeRunner({}) },
            "/practice?challenge=js-reverse-string",
        );
        expect(screen.getByRole("heading", { name: "Reverse a String" })).toBeInTheDocument();
        expect(screen.getByLabelText(/Code editor for Reverse a String/).value).toContain("function reverseString");
    });

    it("runs the tests, shows the results and persists the attempt", async () => {
        const javascript = createFakeRunner(failedOutcome);
        renderPractice({ javascript, python: createFakeRunner({}) });

        fireEvent.click(screen.getByRole("button", { name: "Run tests" }));

        await waitFor(() => expect(screen.getByText("Some tests failed")).toBeInTheDocument());
        expect(javascript.run).toHaveBeenCalledWith(expect.objectContaining({ functionName: "sumArray" }));
        expect(screen.getByText(/Expected 6, got 0/)).toBeInTheDocument();

        await waitFor(() => expect(screen.getByLabelText("Attempt history")).toBeInTheDocument());
        const stored = loadStudySpace().data.codingAttempts["js-sum-array"];
        expect(stored.attempts).toBe(1);
        expect(stored.history[0]).toMatchObject({ status: RUN_STATUS.FAILED, passed: 0, total: 1 });
    });

    it("does not record a cancelled run", async () => {
        const javascript = createFakeRunner({
            status: RUN_STATUS.CANCELLED,
            stdout: [],
            stderr: ["Run cancelled."],
            durationMs: 1,
            tests: [],
        });
        renderPractice({ javascript, python: createFakeRunner({}) });

        fireEvent.click(screen.getByRole("button", { name: "Run tests" }));

        await waitFor(() => expect(screen.getByText("Cancelled")).toBeInTheDocument());
        expect(loadStudySpace().data.codingAttempts["js-sum-array"]).toBeUndefined();
    });

    it("switches to Python and uses the Python runner", async () => {
        const javascript = createFakeRunner({});
        const python = createFakeRunner({
            status: RUN_STATUS.PASSED,
            stdout: [],
            stderr: [],
            durationMs: 5,
            tests: [{ name: "Adds positive numbers", passed: true, expected: "6", actual: "6" }],
        });
        renderPractice({ javascript, python });

        fireEvent.click(screen.getByRole("button", { name: "Python" }));
        expect(screen.getByRole("heading", { name: "Sum a List" })).toBeInTheDocument();
        expect(screen.getByLabelText(/Code editor for Sum a List/).value).toContain("def sum_list");

        fireEvent.click(screen.getByRole("button", { name: "Run tests" }));

        await waitFor(() => expect(screen.getByText("All tests passed")).toBeInTheDocument());
        expect(python.run).toHaveBeenCalledWith(expect.objectContaining({ functionName: "sum_list" }));
        expect(javascript.run).not.toHaveBeenCalled();
    });

    it("switches to TypeScript and uses the TypeScript runner", async () => {
        const javascript = createFakeRunner({});
        const typescript = createFakeRunner({
            status: RUN_STATUS.ERROR,
            stdout: [],
            stderr: ["Line 1: ';' expected."],
            durationMs: 2,
            tests: [],
        });
        renderPractice({ javascript, python: createFakeRunner({}), typescript });

        fireEvent.click(screen.getByRole("button", { name: "TypeScript" }));
        expect(screen.getByRole("heading", { name: "Sum an Array (Typed)" })).toBeInTheDocument();
        expect(screen.getByLabelText(/Code editor for Sum an Array \(Typed\)/).value).toContain("number[]");

        fireEvent.click(screen.getByRole("button", { name: "Run tests" }));

        await waitFor(() => expect(screen.getByText("Error")).toBeInTheDocument());
        expect(screen.getByText(/';' expected/)).toBeInTheDocument();
        expect(typescript.run).toHaveBeenCalledWith(expect.objectContaining({ functionName: "sumArray" }));
        expect(javascript.run).not.toHaveBeenCalled();
    });

    it("reveals hints one at a time and the explanation on request", () => {
        renderPractice({ javascript: createFakeRunner({}), python: createFakeRunner({}) });

        fireEvent.click(screen.getByRole("button", { name: "Show hint" }));
        expect(screen.getByText(/Start with a variable total = 0/)).toBeInTheDocument();
        expect(screen.queryByText(/Loop through the array/)).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Show explanation" }));
        expect(screen.getByText(/running total while iterating/)).toBeInTheDocument();
    });

    it("resets the code to the starter template", () => {
        renderPractice({ javascript: createFakeRunner({}), python: createFakeRunner({}) });
        const editor = screen.getByLabelText(/Code editor for Sum an Array/);

        fireEvent.change(editor, { target: { value: "changed" } });
        expect(editor.value).toBe("changed");

        fireEvent.click(screen.getByRole("button", { name: "Reset code" }));
        expect(editor.value).toContain("function sumArray");
    });

    it("keeps separate code for each unlocked challenge", () => {
        saveCodingAttempt("js-sum-array", { status: "passed", passed: 3, total: 3 });
        renderPractice({ javascript: createFakeRunner({}), python: createFakeRunner({}) });
        fireEvent.change(screen.getByLabelText(/Code editor for Sum an Array/), { target: { value: "mine" } });

        fireEvent.click(screen.getByRole("button", { name: /Reverse a String/ }));
        expect(screen.getByLabelText(/Code editor for Reverse a String/).value).toContain("function reverseString");

        fireEvent.click(screen.getByRole("button", { name: /Sum an Array/ }));
        expect(screen.getByLabelText(/Code editor for Sum an Array/).value).toBe("mine");
    });

    it("locks subsequent challenges until the previous challenge is passed", () => {
        const firstRender = renderPractice({ javascript: createFakeRunner({}), python: createFakeRunner({}) });

        const prev = screen.getByRole("button", { name: "← Prev" });
        const next = screen.getByRole("button", { name: "Next →" });
        expect(prev).toBeDisabled();
        expect(next).toBeDisabled();
        expect(screen.getByRole("button", { name: /Reverse a String/ })).toBeDisabled();
        firstRender.unmount();

        saveCodingAttempt("js-sum-array", { status: "passed", passed: 3, total: 3 });
        renderPractice({ javascript: createFakeRunner({}), python: createFakeRunner({}) });
        const nextButton = screen.getByRole("button", { name: "Next →" });
        expect(nextButton).toBeEnabled();
        fireEvent.click(nextButton);
        expect(screen.getByRole("heading", { name: "Reverse a String" })).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Hide list" }));
        expect(screen.queryByRole("navigation", { name: "Challenges" })).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Show list" }));
        expect(screen.getByRole("navigation", { name: "Challenges" })).toBeInTheDocument();
    });
});
