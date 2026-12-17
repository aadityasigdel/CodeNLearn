import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import LearningTopicLinks from "../components/learning/LearningTopicLinks";

function renderLinks(props) {
    return render(
        <MemoryRouter>
            <LearningTopicLinks {...props} />
        </MemoryRouter>,
    );
}

describe("LearningTopicLinks", () => {
    it("shows matching challenge and interview links for a lesson", () => {
        renderLinks({ contentType: "lesson", contentId: "py-03-functions" });

        expect(screen.getByRole("link", { name: "Sum an Array" })).toHaveAttribute(
            "href",
            "/practice?challenge=js-sum-array",
        );
        expect(screen.getByRole("link", { name: "JavaScript: Lexical scope and closures" })).toHaveAttribute(
            "href",
            "/interview/javascript",
        );
    });

    it("links a challenge back to its lesson and interview track", () => {
        renderLinks({ contentType: "challenge", contentId: "js-sum-array" });

        expect(screen.getByRole("link", { name: "Lesson 3: Functions" })).toHaveAttribute(
            "href",
            "/python/pylesson3",
        );
        expect(screen.getByRole("link", { name: "JavaScript: Lexical scope and closures" })).toHaveAttribute(
            "href",
            "/interview/javascript",
        );
    });

    it("links an interview item back to mapped learning activities", () => {
        renderLinks({ contentType: "interviewQuestion", contentId: "javascript-q-closure" });

        expect(screen.getByRole("link", { name: "Lesson 3: Functions" })).toHaveAttribute(
            "href",
            "/python/pylesson3",
        );
        expect(screen.getByRole("link", { name: "Sum an Array" })).toHaveAttribute(
            "href",
            "/practice?challenge=js-sum-array",
        );
    });

    it("shows all mapped activities when given a topic id", () => {
        renderLinks({ topicId: "functions" });

        expect(screen.getByRole("link", { name: "Lesson 3: Functions" })).toHaveAttribute(
            "href",
            "/python/pylesson3",
        );
        expect(screen.getByRole("link", { name: "Sum an Array" })).toHaveAttribute(
            "href",
            "/practice?challenge=js-sum-array",
        );
        expect(screen.getByRole("link", { name: "JavaScript: Lexical scope and closures" })).toHaveAttribute(
            "href",
            "/interview/javascript",
        );
        expect(
            screen.getByRole("link", {
                name: "Recall: What does a closure retain, and when can that become a bug?",
            }),
        ).toHaveAttribute("href", "/interview?tab=review&question=javascript-q-closure");
    });

    it("renders no empty related-links section for unmapped content", () => {
        renderLinks({ contentType: "lesson", contentId: "unknown-lesson" });

        expect(screen.queryByRole("region", { name: "Related learning" })).not.toBeInTheDocument();
    });
});
