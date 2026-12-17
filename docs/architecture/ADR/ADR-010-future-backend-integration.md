# ADR-010: Future Backend Integration Strategy (Phase 7 / R6)

- **ADR Number:** ADR-010
- **Title:** Clean REST API + PostgreSQL Boundary for Phase 7 (R6) Public Expansion
- **Status:** Accepted (concrete stack selection superseded by [ADR-011](ADR-011-backend-technology-stack.md), `2026-12-03`)
- **Date:** 2026-12-01

## Context
Phase 7 (`PR-11`) introduces optional accounts, administrative workflows, shared challenge leaderboards, and optional Study Space cloud synchronization. The versioned-snapshot design is recorded in [CLOUD_SYNC_DESIGN.md](../CLOUD_SYNC_DESIGN.md); its frontend/API/schema implementation, PostgreSQL migration, and integration tests against the disposable test database are verified. Operational deployment gates remain pending. Authoritative server-side code grading is a distinct, higher-risk feature and is deferred to a separate security ADR. The recovered `BackEndCodeNLearn/Server.js` demonstrates the general domain shape (Express + PostgreSQL) but lacks migrations, auth middleware on sensitive endpoints, and secret hygiene (`ADR-002`).

## Problem
How should the frontend prepare for Phase 7 without coupling Phases 1–6 to an unbuilt backend?

## Decision Drivers
- Keep Phases 1–6 completely backend-independent.
- Keep Phases 1–6 independent of backend availability; remote Study Space synchronization remains optional and explicitly consented.
- Enforce real server-side security (`SEC-011`, `SEC-012`) rather than inheriting legacy `Server.js` flaws.

## Considered Options
1. **Clean `VITE_API_URL` + Adapter Boundary Now; Rebuild/Harden Backend in Phase 7 / R6 (Proposed):** Keep `apiConfig.js` disabled by default across frontend-first releases `R1–R5` (Phases 1–6); build a versioned, schema-migrated REST API + PostgreSQL service in Phase 7 (`R6 — Public Expansion`) with `HttpOnly` cookie sessions, RBAC, and isolated grading sandboxes.
2. **Reuse `BackEndCodeNLearn/Server.js` Incrementally:** High risk of carrying forward unauthenticated routes and missing schema state.

## Trade-Offs & Consequences
- **Advantages:** Clean local-first architecture; optional cloud synchronization is separately designed, explicitly consented, and implemented through versioned snapshots.
- **Disadvantages:** Requires PostgreSQL migrations and auth/session endpoints. Server-side code-grading workers are not implied by the API foundation and need separate approval.

## Security Implications
All Phase 7 endpoints must enforce server-side authentication, role checks, parameterized queries, rate limiting, and isolated grading sandboxes (`SEC-011`, `SEC-012`).

## References
- [docs/architecture/API_INTEGRATION.md](../API_INTEGRATION.md)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) (checked `2026-12-01`)
