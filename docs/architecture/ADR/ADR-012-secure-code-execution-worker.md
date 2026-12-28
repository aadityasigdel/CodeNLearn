# ADR-012: Queue-backed isolated JavaScript execution worker

## Status

Accepted for design; fail-closed worker scaffold implemented; real sandbox executor pending runtime verification.

## Context

Browser execution in Coding Practice is inspectable and cannot provide authoritative grading. The platform needs a server-side execution path for authenticated learners, but executing learner code inside the Express API would create an unacceptable RCE and availability boundary.

## Decision

Use a separate queue-backed worker container for JavaScript execution. The API validates and authorizes a submission, persists a job, and enqueues only a server-generated job policy. A short-lived non-root worker runs without network access, host mounts, Docker socket access, or inherited secrets. It enforces wall-clock, CPU, memory, process-count, and output-size limits, then persists a bounded result and terminal status.

Initial status lifecycle:

```text
queued -> running -> completed
                  -> failed
                  -> timed_out
```

Only authenticated learners may submit jobs initially. Result reads are scoped to the submitting user or an authorized administrator. Submission source and result metadata are persisted for audit/history.

## Non-goals

- Python or TypeScript server execution in the first milestone.
- Anonymous public execution.
- Running untrusted code in the API process.
- Treating browser workers as secure server sandboxes.
- Claiming production sandbox security before adversarial testing and independent review.

## Security gates before implementation

- Container runs as non-root with no host mounts and no Docker socket.
- Network namespace denies DNS and outbound connections.
- CPU, memory, process, wall-clock, and output limits are enforced outside learner code.
- Job/result endpoints enforce ownership in the database query, not only in frontend guards.
- Worker receives no API, database, JWT, cloud, or host secrets.
- Queue flooding, cancellation, retry, stale-job, and worker-crash integration tests pass.
- Threat model in `docs/security/CODE_EXECUTION_THREAT_MODEL.md` is reviewed before public exposure.

## Consequences

This adds operational complexity and requires queue/worker monitoring. It provides a clear trust boundary and a stronger portfolio discussion than claiming that browser execution is secure. A rootless container is an initial isolation layer; a public production service should evaluate stronger sandboxing such as gVisor, Firecracker, or a managed execution platform.
