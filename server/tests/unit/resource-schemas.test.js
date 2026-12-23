import { describe, expect, it } from "vitest";
import { challengeBody, challengeQuery } from "../../src/schemas/challenges.schemas.js";
import { profileUpdateBody, usersQuery } from "../../src/schemas/users.schemas.js";
import { reviewBody, submitBody } from "../../src/schemas/submissions.schemas.js";

describe("resource request schemas", () => {
    it("allows only HTTP(S) profile pictures and normalizes blank URLs to null", () => {
        expect(profileUpdateBody.safeParse({ profile_picture: "https://example.test/avatar.png" }).success).toBe(true);
        expect(profileUpdateBody.parse({ profile_picture: "" }).profile_picture).toBeNull();
        expect(profileUpdateBody.safeParse({ profile_picture: "javascript:alert(1)" }).success).toBe(false);
        expect(profileUpdateBody.safeParse({ profile_picture: "file:///avatar.png" }).success).toBe(false);
    });

    it("requires a non-empty profile update and rejects unknown fields", () => {
        expect(profileUpdateBody.safeParse({}).success).toBe(false);
        expect(profileUpdateBody.safeParse({ role: "admin" }).success).toBe(false);
    });

    it("normalizes pagination values and enforces difficulty enums", () => {
        expect(usersQuery.parse({ page: "2", pageSize: "10" })).toMatchObject({ page: 2, pageSize: 10 });
        expect(usersQuery.safeParse({ pageSize: "1000" }).success).toBe(false);
        expect(challengeQuery.safeParse({ difficulty: "Beginner" }).success).toBe(true);
        expect(challengeQuery.parse({ page: "2", pageSize: "25" })).toMatchObject({ page: 2, pageSize: 25 });
        expect(challengeQuery.safeParse({ page: "0" }).success).toBe(false);
        expect(challengeQuery.safeParse({ pageSize: "101" }).success).toBe(false);
        expect(challengeQuery.safeParse({ difficulty: "expert" }).success).toBe(false);
    });

    it("rejects malformed challenge and review payloads", () => {
        expect(challengeBody.safeParse({ title: " ", description: "Prompt", difficulty: "Beginner" }).success).toBe(false);
        expect(challengeBody.safeParse({ title: "Challenge", description: "Prompt", difficulty: "Beginner", role: "admin" }).success).toBe(false);
        expect(reviewBody.safeParse({ approved: "true", feedback: "Reviewed." }).success).toBe(false);
    });

    it("preserves submitted source whitespace while rejecting blank code", () => {
        const source = "  def solve():\n    return 1\n";
        expect(submitBody.parse({ submitted_code: source }).submitted_code).toBe(source);
        expect(submitBody.safeParse({ submitted_code: " \n\t " }).success).toBe(false);
    });
});
