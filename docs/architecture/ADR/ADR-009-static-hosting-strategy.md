# ADR-009: Static Hosting Strategy

- **ADR Number:** ADR-009
- **Title:** Static CDN Hosting with SPA Fallback and Scoped Security Headers
- **Status:** Proposed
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
1. **Managed Static Edge Hosting (e.g., Cloudflare Pages, Vercel, or Netlify) (Proposed):** Serves `dist/` with SPA `index.html` rewrite rule, immutable cache headers for `/assets/*`, `no-cache` for `index.html`, and configurable security headers (`CSP`, `X-Content-Type-Options`).
2. **Containerized Nginx Static Server:** Full header control (`COOP`/`COEP`) but adds unnecessary Docker/server ops in Phases 1–6.

## Trade-Offs & Consequences
- **Advantages:** Free/low-cost global CDN, HTTPS by default, atomic preview deployments per PR.
- **Disadvantages:** Enabling `COOP: same-origin` + `COEP: require-corp` (only if `SharedArrayBuffer` interrupts are wanted in Phase 4B) can block third-party cross-origin images unless CORS/CORP-compliant; therefore Phase 4B uses `worker.terminate()` as its primary cancellation mechanism without requiring COOP/COEP.

## Security Implications
Requires configuring `Content-Security-Policy` carefully so Vite module scripts, Web Workers (`worker-src`), and any future Pyodide/`esbuild-wasm` URLs work properly. Future WebAssembly execution (Phase 4 / R3) may require evaluating the `wasm-unsafe-eval` CSP directive depending on the selected runtime and target browser requirements; do **not** recommend enabling broad `'unsafe-eval'` without a specific, documented requirement and formal security review.

## References
- [Vite Deploying a Static Site](https://vite.dev/guide/static-deploy.html) (checked `2026-12-01`)
- [MDN Cross-Origin-Embedder-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy) (checked `2026-12-01`)
