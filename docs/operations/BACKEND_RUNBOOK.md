# Backend Operations Runbook

This runbook describes the current operational boundary for the optional API. It is a verification and deployment checklist, not a claim that the API is currently production-hosted.

## Local container startup

1. Copy `server/.env.example` to `server/.env` and provide unique secrets.
2. Set `POSTGRES_USER`, `POSTGRES_PASSWORD`, and `POSTGRES_DB` in the shell.
3. Run `docker compose up --build`.
4. Check `http://localhost:4000/health` for liveness and `/ready` for PostgreSQL readiness.

## Release checks

- Build the backend image with `docker build -t codenlearn-api:check ./server`.
- Apply migrations with `npx prisma migrate deploy` from the image startup command.
- Verify frontend tests, backend integration tests, browser tests, and the Pages deployment workflow.
- Confirm `CORS_ORIGIN`, `COOKIE_SAME_SITE`, `TRUST_PROXY`, and all JWT secrets are set for the target environment.

## Observability

- Structured request logs are emitted through pino and include `X-Request-Id` correlation.
- `/health` is a liveness probe; `/ready` verifies database connectivity.
- The Docker image and Compose API service expose a health check against `/health`; use `/ready` for database-aware readiness checks.
- `/metrics` is protected by `METRICS_TOKEN` or administrator authentication.
- The metrics contract is documented in `docs/api/openapi.yaml`; never expose the endpoint publicly without an authentication policy.
- Monitor readiness failures, HTTP 5xx rates, latency, database pool exhaustion, Redis fallback events, and refresh-token cleanup failures.

## Production prerequisites still open

- Select and configure a backend host and managed PostgreSQL provider.
- Configure encrypted secrets, backups, retention, restore testing, alerts, and log retention.
- Use Redis for shared cache/rate-limit state before running multiple API instances.
- Complete provider privacy/security review and Prisma dependency remediation.
