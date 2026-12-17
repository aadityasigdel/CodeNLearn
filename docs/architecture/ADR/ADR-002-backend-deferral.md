# ADR-002: Defer Recovered Backend and Backend-Dependent Features

- **ADR Number:** ADR-002
- **Title:** Defer Recovered Express/PostgreSQL Backend Until Phase 7
- **Status:** Accepted
- **Date:** 2026-12-01

## Context
During B0 preflight, the sibling directory `D:\drive\OneDrive\Desktop\CourseWork\Syp\BackEndCodeNLearn` (`Server.js`, 519 lines, Express `4.21.2` + `pg 8.13.3`) was located. Inspection revealed missing database schema SQL, missing `GET /api/completed-challenges`, unauthenticated admin/user/challenge CRUD endpoints, hardcoded DB credentials and a placeholder JWT secret (redacted), and Bearer-vs-cookie mismatches with `SubmissionsReview.jsx`.

## Problem
Should R1 resurrect and wire up the recovered `BackEndCodeNLearn` server, or defer all backend functionality so the frontend operates standalone first?

## Decision Drivers
- `PR-01` & `PR-02`: Core learning must work without registration or server setup.
- Security posture (`SEC-001`, `SEC-011`): Reusing unauthenticated admin endpoints and hardcoded secrets is unsafe.
- Delivery speed: Reconstructing PostgreSQL schemas and fixing backend auth would delay R1–R5 (Phases 1–6) educational value.

## Considered Options
1. **Defer Backend Until Phase 7 / R6 (Accepted):** Keep `BackEndCodeNLearn` untouched outside `CodeNLearn`; gate legacy API screens behind explicit "Deferred / Backend Unavailable" UI in R1.
2. **Restore & Patch `BackEndCodeNLearn` in R1:** Reconstruct SQL tables, fix missing endpoints, and secure all routes immediately.

## Trade-Offs & Consequences
- **Advantages:** Eliminates PostgreSQL ops, deployment hosting complexity, and immediate auth/RBAC security debt during Phases 1–6.
- **Disadvantages:** Multi-user accounts, cloud sync, shared leaderboards, and admin submission review remain inactive until Phase 7.
- **Future Implication:** `apiConfig.js` isolates `VITE_API_URL` so Phase 7 can reconnect cleanly to a hardened backend ([ADR-010](ADR-010-future-backend-integration.md)).

## Security Implications
Reduces attack surface to static frontend assets and prevents exposure of legacy unauthenticated `/admin/*` mutations or hardcoded server credentials. Never copy credentials or unsafe patterns from `BackEndCodeNLearn` into `CodeNLearn`.

## References
- [docs/architecture/API_INTEGRATION.md](../API_INTEGRATION.md)
- [docs/audits/LEGACY_AUDIT.md](../../audits/LEGACY_AUDIT.md)
