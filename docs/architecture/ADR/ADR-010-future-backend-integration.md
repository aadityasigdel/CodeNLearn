# ADR-010: Future Backend Integration Strategy (Phase 7 / R6)

- **ADR Number:** ADR-010
- **Title:** Clean REST API + PostgreSQL Boundary for Phase 7 (R6) Public Expansion
- **Status:** Proposed
- **Date:** 2026-12-01

## Context
Phase 7 (`PR-11`) introduces optional user accounts, cloud synchronization of Study Space data, admin CMS workflows, shared leaderboards, and authoritative server-side code grading. The recovered `BackEndCodeNLearn/Server.js` demonstrates the general domain shape (Express + PostgreSQL) but lacks migrations, auth middleware on sensitive endpoints, and secret hygiene (`ADR-002`).

## Problem
How should the frontend prepare for Phase 7 without coupling Phases 1–6 to an unbuilt backend?

## Decision Drivers
- Keep Phases 1–6 completely backend-independent.
- Avoid rewriting UI components twice when cloud sync is added.
- Enforce real server-side security (`SEC-011`, `SEC-012`) rather than inheriting legacy `Server.js` flaws.

## Considered Options
1. **Clean `VITE_API_URL` + Adapter Boundary Now; Rebuild/Harden Backend in Phase 7 / R6 (Proposed):** Keep `apiConfig.js` disabled by default across frontend-first releases `R1–R5` (Phases 1–6); build a versioned, schema-migrated REST API + PostgreSQL service in Phase 7 (`R6 — Public Expansion`) with `HttpOnly` cookie sessions, RBAC, and isolated grading sandboxes.
2. **Reuse `BackEndCodeNLearn/Server.js` Incrementally:** High risk of carrying forward unauthenticated routes and missing schema state.

## Trade-Offs & Consequences
- **Advantages:** Clean local-first architecture today; allows importing/merging local `cnl:v1` JSON data into a user's cloud account upon first opt-in login in Phase 7.
- **Disadvantages:** Requires authoring PostgreSQL migrations, auth/session endpoints, and containerized code-grading workers when Phase 7 starts.

## Security Implications
All Phase 7 endpoints must enforce server-side authentication, role checks, parameterized queries, rate limiting, and isolated grading sandboxes (`SEC-011`, `SEC-012`).

## References
- [docs/architecture/API_INTEGRATION.md](../API_INTEGRATION.md)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) (checked `2026-12-01`)
