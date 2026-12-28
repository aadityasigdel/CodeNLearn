import { existsSync } from "node:fs";
import path from "node:path";
import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import InterviewStudyMaterials from "../components/interview/InterviewStudyMaterials";
import { INTERVIEW_STUDY_MATERIALS } from "../data/interviews/studyMaterials";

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
    ["Master JavaScript & Node.js Foundation Guide (ES1–ES7)", "Master_JavaScript_Node_Foundation_Guide_ES1_ES7.pdf"],
    ["Master JavaScript & Node.js Foundation Guide (Compact)", "master_js_node_foundation_guide.pdf"],
    [
        "Master Backend Engineering Compendium (Weeks 1–6 Complete)",
        "Master_Backend_Engineering_Compendium_Weeks_1_to_6_Complete.pdf",
    ],
    ["Master Backend Engineering Compendium (Weeks 1–6)", "Master_Backend_Engineering_Compendium_Weeks_1_to_6.pdf"],
    ["Master Backend Compendium Volume 3", "master_backend_compendium_vol3.pdf"],
    ["Weeks 2–3: Express & PostgreSQL Architecture", "week2_3_express_postgres.pdf"],
    ["Backend Engineering Compendium · Week 3", "master_backend_compendium_week3.pdf"],
    ["Backend Engineering Compendium · Week 4", "master_backend_compendium_week4.pdf"],
    ["Weeks 4–5: Security & DevOps Hardening", "week4_5_security_devops.pdf"],
    ["Backend Engineering Compendium · Week 5", "master_backend_compendium_week5.pdf"],
    ["Backend Engineering Compendium · Week 6", "master_backend_compendium_week6.pdf"],
    ["Master Backend Interview Code Lab", "master_backend_interview_code_lab.pdf"],
];

describe("Interview study materials", () => {
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it("renders all 24 accessible PDF links with safe new-tab behavior and backed public files", () => {
        render(<InterviewStudyMaterials />);

        expect(screen.getAllByRole("link")).toHaveLength(expectedMaterials.length + 6);
        for (const [title, filename] of expectedMaterials) {
            const link = screen.getByRole("link", { name: title });
            expect(link).toHaveAttribute("href", `/interview-resources/${filename}`);
            expect(link).toHaveAttribute("target", "_blank");
            expect(link).toHaveAttribute("rel", "noopener noreferrer");
        }

        const publicRoot = path.resolve(globalThis.process.cwd(), "public");
        for (const item of INTERVIEW_STUDY_MATERIALS) {
            const publicFile = path.resolve(publicRoot, item.href.replace(/^\/+/, ""));
            expect(existsSync(publicFile)).toBe(true);
        }
    });

    it("groups resources across Day 1 batches and backend compendiums", () => {
        render(<InterviewStudyMaterials />);

        const batch1 = screen.getByRole("heading", { name: /batch 1/i }).closest("section");
        const batch2 = screen.getByRole("heading", { name: /batch 2/i }).closest("section");
        const batch3 = screen.getByRole("heading", { name: /batch 3/i }).closest("section");
        const foundations = screen.getByRole("heading", { name: /Foundations & Compendiums/i }).closest("section");
        const weekly = screen.getByRole("heading", { name: /Weekly Backend Guides & Labs/i }).closest("section");

        expect(within(batch1).getAllByRole("link")).toHaveLength(5);
        expect(within(batch2).getAllByRole("link")).toHaveLength(4);
        expect(within(batch3).getAllByRole("link")).toHaveLength(3);
        expect(within(foundations).getAllByRole("link")).toHaveLength(5);
        expect(within(weekly).getAllByRole("link")).toHaveLength(7);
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
        expect(
            screen.getByRole("link", { name: "Master Backend Interview Code Lab" }),
        ).toHaveAttribute(
            "href",
            "/CodeNLearn/interview-resources/master_backend_interview_code_lab.pdf",
        );
    });
});
