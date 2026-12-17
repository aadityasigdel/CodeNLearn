# ADR-009: Static Hosting Strategy

- **ADR Number:** ADR-009
- **Title:** Static Hosting Strategy with SPA Fallback
- **Status:** Accepted
- **Date:** 2026-12-01

## Context
Because Phases 1–6 operate as a frontend-first, local-first React + Vite SPA (`ADR-002`, `ADR-003`), production deployment outputs a static `dist/` bundle (`vite build`).

## Problem
What hosting model and HTTP header requirements are needed to support React Router `BrowserRouter` deep links, static asset caching, and future Web Worker / Pyodide execution?

## Decision Drivers
- Zero server runtime cost for Phases 1–6.
- Deep-link routing support (`/python/pylesson1`, `/interview/react`).
- Asset caching for hashed Vite chunks vs. `index.html`.
- Future Phase 4B Pyodide Web Worker compatibility.

## Considered Options
1. **GitHub Pages (Accepted for the frontend):** A GitHub Actions workflow builds the Vite SPA with the repository project-site base path, publishes only `dist/`, and copies `index.html` to `404.html` for React Router deep links. Build and deployment are separate jobs so the Pages artifact is available before deployment begins. A second workflow validates pull requests but does not deploy.
2. **Containerized Nginx Static Server:** Full header control (`COOP`/`COEP`) but adds unnecessary Docker/server ops in Phases 1–6.

## Trade-Offs & Consequences
- **Advantages:** Static, backend-free hosting integrated with the repository and a build artifact that can be inspected before deployment.
- **Disadvantages:** GitHub Pages does not provide application-controlled response headers or general SPA rewrites. The `404.html` fallback and Vite project base path are required. If custom CSP, COOP/COEP, or cache headers become necessary, revisit the hosting choice; the frontend must not depend on those headers meanwhile.

## Security Implications
GitHub Pages cannot set custom response security headers. The browser-worker sandbox retains its own restrictive CSP; no broad `unsafe-eval`, COOP, or COEP headers are assumed. If a future feature requires server-controlled headers, move to a host that supports them and review the policy before enabling it.

## References
- [Vite Deploying a Static Site](https://vite.dev/guide/static-deploy.html) (checked `2026-12-01`)
- [MDN Cross-Origin-Embedder-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy) (checked `2026-12-01`)
