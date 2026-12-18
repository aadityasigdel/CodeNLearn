import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import InterviewStudyMaterials from "../components/interview/InterviewStudyMaterials";

const expectedMaterials = [
    ["Combined Revision and Strict Assessment", "Day_1_Batch_1_Combined_Revision_and_Strict_Assessment.pdf"],
    ["JavaScript Execution Fundamentals", "Day_1_Batch_1_JavaScript_Execution_Fundamentals.pdf"],
    ["Call Stack and Memory Allocation", "Day_1_Batch_1_Topic_2_Call_Stack_and_Memory_Allocation.pdf"],
    ["Hoisting: var, let, and const", "Day_1_Batch_1_Topic_3_Hoisting_var_let_const.pdf"],
    ["Temporal Dead Zone (TDZ)", "Day_1_Batch_1_Topic_4_Temporal_Dead_Zone_TDZ.pdf"],
    ["JavaScript Types and Coercion", "Day_1_Batch_2_JavaScript_Types_and_Coercion.pdf"],
    ["Null vs. Undefined", "Day_1_Batch_2_Topic_2_Null_vs_Undefined.pdf"],
    ["Type Conversion and Coercion", "Day_1_Batch_2_Topic_3_Type_Conversion_and_Coercion.pdf"],
    ["Equality, Truthiness, and Falsiness", "Day_1_Batch_2_Topic_4_Equality_Truthy_Falsy.pdf"],
    ["Lexical Scope and Closures", "Day_1_Batch_3_Topic_1_Lexical_Scope_and_Closures.pdf"],
    ["The this Keyword", "Day_1_Batch_3_Topic_2_The_this_Keyword.pdf"],
    ["Prototypes and Prototypal Inheritance", "Day_1_Batch_3_Topic_3_Prototypes_and_Prototypal_Inheritance.pdf"],
];

describe("Interview study materials", () => {
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it("renders all 12 accessible PDF links with safe new-tab behavior", () => {
        render(<InterviewStudyMaterials />);

        expect(screen.getAllByRole("link")).toHaveLength(expectedMaterials.length);
        for (const [title, filename] of expectedMaterials) {
            const link = screen.getByRole("link", { name: title });
            expect(link).toHaveAttribute("href", `/interview-resources/${filename}`);
            expect(link).toHaveAttribute("target", "_blank");
            expect(link).toHaveAttribute("rel", "noopener noreferrer");
        }
    });

    it("groups resources by their existing Day 1 batches", () => {
        render(<InterviewStudyMaterials />);

        const batch1 = screen.getByRole("heading", { name: /batch 1/i }).closest("section");
        const batch2 = screen.getByRole("heading", { name: /batch 2/i }).closest("section");
        const batch3 = screen.getByRole("heading", { name: /batch 3/i }).closest("section");

        expect(within(batch1).getAllByRole("link")).toHaveLength(5);
        expect(within(batch2).getAllByRole("link")).toHaveLength(4);
        expect(within(batch3).getAllByRole("link")).toHaveLength(3);
    });

    it("prefixes PDF links with the Vite project base path", () => {
        vi.stubEnv("BASE_URL", "/CodeNLearn/");

        render(<InterviewStudyMaterials />);

        expect(
            screen.getByRole("link", { name: "Combined Revision and Strict Assessment" }),
        ).toHaveAttribute(
            "href",
            "/CodeNLearn/interview-resources/Day_1_Batch_1_Combined_Revision_and_Strict_Assessment.pdf",
        );
    });
});
