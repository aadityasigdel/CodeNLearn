# Code N Learn Server-Side Code Execution Threat Model

## Executive summary

The proposed execution service accepts authenticated learner JavaScript, places it on a queue, and runs it in a separate short-lived container. The highest risks are sandbox escape, resource exhaustion, cross-user result access, and accidental secret/network exposure. The API must never execute learner code directly; the worker boundary, deny-by-default container policy, and persisted job ownership checks are the primary security controls.

## Scope and assumptions

- In scope: authenticated JavaScript submissions, API job creation/status/result endpoints, queue transport, worker containers, persisted submission source/results, and operational logs.
- Deployment assumption: API and workers run as separate processes/containers on the same host initially; the worker has no host mounts, Docker socket, or network access.
- Only authenticated learners may submit code; every result is ownership-scoped.
- Submission source and result metadata are persisted for audit/history; secrets and environment variables are never persisted with jobs.
- Out of scope: Python/TypeScript server execution, public anonymous execution, production hosting-provider controls, and authoritative grading claims before independent sandbox review.

## System model

### Primary components

- Express API: authenticated request handling, validation, authorization, job creation, and result reads (`server/src/app.js`, auth middleware, route modules).
- PostgreSQL: durable submission/job state and result history (`server/prisma/schema.prisma`).
- Queue: asynchronous handoff between API and worker; the queue must not be treated as a trust boundary for authorization.
- Worker container: short-lived JavaScript execution process with deny-by-default resource and network policy.
- Observability: structured logs, request IDs, health/readiness, and metrics (`server/src/utils/logger.js`, `server/src/app.js`).

### Data flows and trust boundaries

- Internet → API: bearer token, source code, challenge/job identifiers, and status requests over HTTPS; CORS, rate limiting, authentication, Zod validation, and request IDs apply.
- API → PostgreSQL: authenticated user identity, source code, job state, and results over the Prisma PostgreSQL adapter; ownership and transactional state transitions are enforced in application services.
- API → Queue: validated job ID and execution policy selected by the server; worker must not accept caller-supplied host paths, environment variables, network permissions, or resource limits.
- Queue → Worker container: untrusted source code and server-controlled limits over the queue protocol; the worker runs as a non-root identity with no network and no host filesystem access.
- Worker → PostgreSQL/API result path: bounded stdout/stderr, exit status, timeout state, and execution metadata; results are associated with the server-created job ID and never trusted as authorization input.

#### Diagram

```mermaid
flowchart TD
  A[Authenticated learner] --> B[Express API]
  B --> C[PostgreSQL]
  B --> D[Execution queue]
  D --> E[Short lived worker container]
  E --> C
  B --> F[Observability]
  E --> F
```

## Assets and security objectives

| Asset | Why it matters | Security objective (C/I/A) |
|---|---|---|
| Submission source | May contain private code or accidentally copied credentials | C/I |
| Execution host | Worker escape could expose the API host and secrets | C/I/A |
| Job/result records | Results must not cross learner boundaries | C/I |
| Database credentials and JWT secrets | Compromise enables account/database takeover | C/I |
| CPU, memory, process, and queue capacity | Unbounded jobs can deny service | A |
| Audit and request logs | Needed for incident reconstruction without leaking source | I/A |

## Attacker model

### Capabilities

- Authenticated learner who can submit arbitrary JavaScript and poll their own jobs.
- Learner attempting expensive loops, large output, prototype/runtime abuse, malformed job state, or cross-user identifiers.
- A compromised application account attempting to abuse queue capacity or infer other users' results.

### Non-capabilities

- No assumed access to the worker host, Docker socket, deployment secrets, or database credentials.
- No anonymous execution in the first release.
- No assumption that browser-worker isolation protects the server; browser execution remains separate and inspectable.

## Entry points and attack surfaces

| Surface | How reached | Trust boundary | Notes | Evidence |
|---|---|---|---|---|
| Job submission | Authenticated API POST | Internet → API | Arbitrary source and challenge/job input | `server/src/middleware/auth.js`, validation middleware |
| Job status/result | Authenticated API GET | Internet → API/database | Must enforce owner or admin authorization | `server/src/services/` |
| Queue payload | Worker consumer | API → queue → worker | Only server-generated policy may cross | New execution worker design |
| Worker runtime | Container process | Worker → host | Highest-risk boundary; must be deny-by-default | New ADR controls |
| Logs/metrics | API and worker runtime | Runtime → operations | Avoid source/secrets and bound metadata | `server/src/utils/logger.js`, `/metrics` |

## Top abuse paths

1. Submit an infinite loop → consume a worker slot → exhaust concurrency → deny service; mitigated by wall-clock and CPU limits.
2. Emit unbounded output → fill memory/log storage → degrade API/worker host; mitigated by byte caps and truncation.
3. Submit filesystem or process API abuse → attempt host access → escape the worker boundary; mitigated by no host mounts, non-root execution, and container hardening.
4. Submit code that performs network calls → probe internal services or exfiltrate data; mitigated by network namespace denial and egress tests.
5. Guess another job ID → read another learner’s source/result; mitigated by server-side owner filters on every read.
6. Flood submissions → exhaust queue/database capacity; mitigated by authentication, per-user rate limits, concurrency quotas, and queue backpressure.

## Threat model table

| Threat ID | Threat source | Prerequisites | Threat action | Impact | Impacted assets | Existing controls (evidence) | Gaps | Recommended mitigations | Detection ideas | Likelihood | Impact severity | Priority |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| TM-001 | Learner code | Worker execution enabled | Escape container or access host resources | Host compromise | Execution host, secrets | Separate worker boundary is required by this model | Worker is not implemented yet | Rootless short-lived containers, no mounts/socket, seccomp/AppArmor or stronger sandbox, escape tests | Worker crash/exit anomalies, host alerts | Medium | Critical | critical |
| TM-002 | Learner code | Network-capable worker | Probe internal services or exfiltrate source | Data exposure/SSRF | Database, credentials, private services | No network is an explicit design requirement | Runtime policy not implemented | Disable network namespace, test DNS/socket denial, deny inherited env | Egress-denial counters and unexpected worker syscalls | Medium | High | high |
| TM-003 | Authenticated learner | Submission endpoint | Flood jobs or run expensive programs | Queue/CPU denial of service | Availability | Existing API rate limiting | Worker quotas do not exist | Per-user concurrency, queue max age, CPU/memory/output limits, cancellation | Queue depth, timeout rate, per-user quota alerts | High | High | high |
| TM-004 | Authenticated learner | Result endpoint | Guess another job ID | Private source/result disclosure | Submission history | Existing auth middleware | Execution ownership checks do not exist | Filter every read by `jobId + req.user.id`; add negative integration tests | Repeated unauthorized ID probes | Medium | High | high |
| TM-005 | Worker/operator error | Logging enabled | Log source, tokens, or environment values | Secret/source disclosure | Logs and credentials | Pino avoids request bodies (`server/src/utils/logger.js`) | Worker logging contract not defined | Log metadata only, redact source, cap stderr, test log output | Secret-pattern scanner and log alerts | Medium | High | high |

## Criticality calibration

- Critical: worker escape or credential/database compromise; examples include host filesystem access, Docker socket access, or database secret exposure.
- High: cross-user source disclosure, network pivoting, or sustained resource denial; examples include unauthorized result reads and queue exhaustion.
- Medium: bounded job failure, noisy logs, or isolated retry loss that does not cross tenants.
- Low: cosmetic status inconsistencies or non-sensitive telemetry gaps.

## Focus paths for security review

| Path | Why it matters | Related Threat IDs |
|---|---|---|
| `server/src/routes/` | Submission and result authorization entry points | TM-003, TM-004 |
| `server/src/services/` | Job ownership and state transitions | TM-003, TM-004 |
| `server/prisma/schema.prisma` | Persistent job/source/result boundaries | TM-004, TM-005 |
| `server/src/middleware/auth.js` | Identity and role enforcement | TM-004 |
| `server/src/cache/` | Queue/rate-limit capacity controls | TM-003 |
| `server/src/utils/logger.js` | Sensitive data logging boundary | TM-005 |
| `server/Dockerfile` | Worker image privilege boundary | TM-001, TM-002 |

## Notes on use

This document is a design gate, not evidence that secure server-side execution already exists. Before public deployment, validate the container policy with adversarial tests and an independent security review.
