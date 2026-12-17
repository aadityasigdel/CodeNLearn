# ADR-011: Backend Technology Stack Selection (Phase 7 / R6 Kickoff)

- **ADR Number:** ADR-011
- **Title:** Node.js + Express 5 + PostgreSQL + Prisma for the Phase 7 (R6) Backend
- **Status:** Accepted
- **Date:** 2026-12-03

## Context
[ADR-010](ADR-010-future-backend-integration.md) committed to a clean, rebuilt REST API + PostgreSQL service for Phase 7 rather than resurrecting `BackEndCodeNLearn/Server.js`. The project owner has now authorized starting Phase 7 (R6) design work. This ADR fixes the concrete technology choices so implementation can begin from a single, documented stack rather than ad hoc per-feature decisions.

## Problem
Which runtime, web framework, database access layer, and auth approach should the Phase 7 backend use, given: (a) the frontend stays JavaScript/JSX per `TC-01`/[ADR-001](ADR-001-retain-react18-javascript-jsx.md), (b) the team is a small academic team on a FYP timeline, (c) `SEC-011`/`SEC-012` require real server-side auth, RBAC, and (eventually) sandboxed grading, and (d) the request explicitly asks for Postgres with migrations.

## Decision Drivers
- **Delivery speed for a FYP timeline** over maximum throughput — this is a learning platform with low concurrent load, not a high-QPS service.
- **Migration tooling quality** — the owner explicitly asked for a migration-driven workflow, not hand-written SQL run ad hoc.
- **Security defaults** — password hashing, JWT handling, and RBAC must be straightforward to implement correctly (`SEC-011`).
- **Consistency with the existing testing stack** ([ADR-007](ADR-007-testing-stack.md) already standardizes on Vitest).
- **Avoid widening the language surface** — stay in JavaScript (ESM) rather than introducing TypeScript tooling solely for the backend, consistent with the spirit of `TC-01` even though that constraint is scoped to the frontend application.

## Considered Options

### Runtime & Framework
1. **Node.js 22 LTS + Express 5 (Accepted).** Largest ecosystem, lowest learning curve, directly comparable to the legacy `BackEndCodeNLearn` code the team already read, Express v5 (stable since 2026) fixes several v4 footguns (async error handling no longer needs a wrapper).
2. **Fastify.** Materially faster (~75k req/s vs ~35k req/s in 2026 benchmarks) and ships built-in JSON Schema validation, but has a steeper plugin-encapsulation model and a smaller base of tutorials/examiner familiarity. Rejected for this project: the platform's load (a handful of concurrent learners) makes the throughput advantage irrelevant, and Express's simplicity reduces implementation risk on a fixed academic timeline.
3. **NestJS.** Gives large teams structure via DI and decorators, but is TypeScript-first and is significant architectural overhead for a 5-table CRUD + auth API. Rejected as over-engineering for this scope.

### Database Access & Migrations
1. **Prisma (Accepted).** First-class `prisma migrate` workflow (exactly the "migration" tooling requested), a schema file as the single source of truth, a generated type-safe client usable from plain JS via JSDoc, and the largest community/tutorial base (~36M downloads/month in 2026), which matters for an academic project that may need external grading/review.
2. **Drizzle ORM.** Lighter (~2MB vs ~18MB client bundle), faster cold starts, and SQL-closer query builder — a good fit if this were deployed to edge/serverless. Rejected for now because its migration story is less turnkey for a team doing this for the first time, and this backend is not targeting edge runtimes. Worth revisiting if the team outgrows Prisma's performance envelope.
3. **Raw `pg` + hand-written SQL migrations (`node-pg-migrate`).** Maximum control, matches the legacy `Server.js` style, but reintroduces the exact schema-drift risk ADR-010 flagged as a weakness of the legacy backend (no bundled migrations). Rejected.

### Authentication
1. **JWT access token (short-lived, 15 min) + rotating refresh token in an `httpOnly`, `Secure`, `SameSite=Strict` cookie, with a server-side refresh-token table for revocation (Accepted).** Matches `SEC-011`'s preference for `HttpOnly`/`Secure`/`SameSite` cookies, avoids the legacy flaw of storing JWTs in `localStorage` (`SECURITY.md §3.4`, `SEC-005`), and supports revocation (a bare stateless JWT cannot be revoked before expiry).
2. **Pure stateless JWT in `localStorage` (legacy pattern).** Rejected outright — this is the exact XSS-theft risk `SECURITY.md §3.4` already flags as a verified legacy weakness.
3. **Server-side session only (Redis-backed).** Simpler revocation model, but adds an operational dependency (Redis) with no current scaling need. Rejected for now; revisit only if multi-instance horizontal scaling is required.

### Password Hashing
**Argon2id (Accepted)** over bcrypt. Both are acceptable per 2026 guidance, but Argon2id is the memory-hard, competition-winning default and has no material downside for this project's scale.

## Trade-Offs & Consequences
- **Advantages:** Minimal new concepts for the team beyond what `BackEndCodeNLearn` already used (Express, `pg`-family tooling); `prisma migrate dev` / `prisma migrate deploy` gives reviewable, versioned SQL migration files out of the box; cookie-based refresh tokens close the exact XSS/localStorage weakness already documented for this project.
- **Disadvantages:** Express is slower than Fastify/Hono under heavy load (not a concern at this project's scale); Prisma's generated client is heavier than Drizzle's (not a concern for a server deployment, only for edge/serverless bundles); a refresh-token table adds one extra table and a cleanup/expiry job versus pure stateless JWT.
- **Follow-up ADR needed:** Server-side **code grading sandbox** (`SEC-012`) is explicitly out of scope for this ADR — isolating untrusted user code execution (Docker + resource quotas + network isolation, or a managed sandbox service) is a separate, higher-risk decision deferred to a dedicated ADR before that feature is built. The initial Phase 7 backend covers accounts, profiles, challenges, submissions review, and leaderboard only — it does **not** execute submitted code server-side.

## Security Implications
Directly implements `SEC-011` (server-side JWT/session verification + RBAC on every admin/user/submission route) and sets up the environment-variable/secrets hygiene `SEC-001` already requires. Does **not** yet implement `SEC-012` (sandboxed grading) — see Follow-up ADR note above. See [docs/architecture/BACKEND_ARCHITECTURE.md](../BACKEND_ARCHITECTURE.md) for the concrete package list, folder layout, and middleware stack.

## References
- [docs/architecture/API_INTEGRATION.md](../API_INTEGRATION.md)
- [docs/architecture/BACKEND_ARCHITECTURE.md](../BACKEND_ARCHITECTURE.md)
- [docs/architecture/DATABASE_SCHEMA.md](../DATABASE_SCHEMA.md)
- OWASP Authentication Cheat Sheet (checked `2026-12-03`)
- Node.js backend framework and ORM comparisons (checked `2026-12-03`)
