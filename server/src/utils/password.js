import { randomBytes } from "node:crypto";
import argon2 from "argon2";
import { env } from "../config/env.js";

// Argon2id with the OWASP-recommended baseline (19 MiB memory, 2 iterations, 1 lane).
// The test profile is intentionally cheap so the suite stays fast; it is never used outside NODE_ENV=test.
const HASH_OPTIONS =
    env.NODE_ENV === "test"
        ? { type: argon2.argon2id, memoryCost: 1024, timeCost: 2, parallelism: 1 }
        : { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 };

export function hashPassword(plain) {
    return argon2.hash(plain, HASH_OPTIONS);
}

// Returns false (never throws) for a wrong password or a malformed stored hash.
export async function verifyPassword(hash, plain) {
    try {
        return await argon2.verify(hash, plain);
    } catch {
        return false;
    }
}

let dummyHashPromise = null;

// Spends the same work as a real verification when the account does not exist,
// so response timing does not reveal which emails are registered.
export async function verifyAgainstDummyHash(plain) {
    dummyHashPromise ??= hashPassword(randomBytes(16).toString("hex"));
    const dummyHash = await dummyHashPromise;
    await verifyPassword(dummyHash, plain);
}
