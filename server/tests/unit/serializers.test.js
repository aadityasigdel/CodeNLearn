import { describe, expect, it } from "vitest";
import { serializeUser } from "../../src/utils/serializers.js";

// NFR-B02: serialization is an ALLOWLIST, so a column added to the schema later can never leak by accident.

describe("serializeUser", () => {
    const createdAt = new Date("2026-12-03T00:00:00.000Z");
    const row = {
        id: "7c6f0f0e-0000-4000-8000-000000000001",
        username: "alice",
        email: "alice@example.com",
        role: "learner",
        company: null,
        bio: undefined,
        profilePicture: "https://example.com/a.png",
        phone: "+977-000",
        score: 4,
        createdAt,
        updatedAt: createdAt,
        // Fields that must never appear in a response:
        passwordHash: "$argon2id$v=19$m=19456,t=2,p=1$secret",
        deletedAt: null,
        tokenHash: "deadbeef",
        someFutureColumn: "unreviewed",
    };

    it("returns exactly the allowlisted fields, in snake_case", () => {
        expect(Object.keys(serializeUser(row)).sort()).toEqual(
            [
                "bio",
                "company",
                "created_at",
                "email",
                "id",
                "phone",
                "profile_picture",
                "role",
                "score",
                "updated_at",
                "username",
            ].sort(),
        );
    });

    it("never includes the password hash or any non-allowlisted column", () => {
        const serialized = JSON.stringify(serializeUser(row));

        expect(serialized).not.toContain("argon2");
        expect(serialized).not.toContain("passwordHash");
        expect(serialized).not.toContain("password_hash");
        expect(serialized).not.toContain("deadbeef");
        expect(serialized).not.toContain("someFutureColumn");
        expect(serialized).not.toContain("deleted");
    });

    it("maps missing optional fields to null", () => {
        const out = serializeUser(row);

        expect(out.company).toBeNull();
        expect(out.bio).toBeNull();
        expect(out.profile_picture).toBe("https://example.com/a.png");
    });
});
