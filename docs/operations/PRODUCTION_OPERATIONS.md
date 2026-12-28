# Production Operations Plan

This runbook records the deployable artifacts and provider-dependent work for Code N Learn.

## Topology

- Frontend: static GitHub Pages build from `.github/workflows/static.yml`.
- API: `server/Dockerfile`, deployed as stateless Node 22 instances.
- Worker: `server/worker.Dockerfile`, deployed separately without public ingress, host mounts, Docker socket, inherited secrets, and as non-root. It remains fail-closed until a verified sandbox runtime is configured.
- Database: managed PostgreSQL with encrypted connections, point-in-time backups, and a tested restore target.
- Shared state: Redis via `REDIS_URL` for multi-instance cache and rate-limit state; local LRU fallback is development/single-instance only.
- Local production-shaped Compose now includes PostgreSQL, Redis, API, and the isolated worker service with read-only worker root, dropped capabilities, and `no-new-privileges`.

## Release procedure

1. Build and scan both server images in CI.
2. Run frontend, backend unit/integration, and Playwright tests.
3. Deploy API and worker images from the same commit; run `npx prisma migrate deploy` once.
4. Inject `DATABASE_URL`, `REDIS_URL`, JWT secrets, `CORS_ORIGIN`, cookie settings, and `METRICS_TOKEN` through the provider secret manager.
5. Verify `/health`, `/ready`, authenticated API smoke tests, worker readiness, and migration status.
6. Keep worker execution disabled until sandbox adversarial tests and independent review pass.

## Backups and restore drill

Enable encrypted managed PostgreSQL backups and point-in-time recovery. Monthly, restore the newest backup into an isolated database, run `prisma migrate deploy`, and execute the backend integration suite. Record restore time, migration result, sanity checks, and recovery time. Never restore production data onto a developer laptop.

## Monitoring and alerts

Monitor API 5xx rate, p95 latency, `/ready` failures, database pool exhaustion, Redis fallback events, queue depth/age, worker crashes/timeouts, backup failures, and storage growth. Alert on sustained readiness failure, repeated worker crashes, backup failure, or queue age above the agreed SLO. Redact source code, tokens, credentials, and environment values from logs.

## Current status

Repository artifacts and local verification are complete. A real production deployment, managed backup, restore drill, provider secret configuration, and live alert delivery are **not claimed** because no provider credentials or production environment were supplied. Render/Railway templates remain available for owner-led deployment.
