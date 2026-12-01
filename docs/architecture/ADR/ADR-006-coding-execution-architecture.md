# ADR-006: Browser Coding Execution Architecture

- **ADR Number:** ADR-006
- **Title:** Pluggable Web Worker Execution Contract (JavaScript → Python → TypeScript)
- **Status:** Proposed *(Proposed execution architecture aligned with the `PR-07` JS → Python → TS rollout requirement; runtime implementation specifics await Phase 4 / R3 approval)*
- **Date:** 2026-12-01

## Context
Coding Practice (`PR-06`, `PR-07`) requires an in-browser code editor, visible automated tests, expected-vs-actual output, timeouts, and cancellation—without a backend server (`ADR-002`). Currently `src/Challenges.jsx` uses a plain `<textarea>` and calls a missing backend API.

## Problem
How should browser code execution be architected so JavaScript, Python (Pyodide), and TypeScript share one UI while preventing infinite loops from freezing the browser tab?

## Decision Drivers
- Support JS first (Phase 4A), Python second (4B), TypeScript later (4C).
- Protect UI responsiveness against infinite loops and stdout floods.
- Lazy-load heavy runtimes (CodeMirror, Pyodide `~10+ MB`, TS transpiler).
- Be honest about browser trust boundaries (`SEC-007`, `SEC-008`).

## Considered Options
1. **Common Execution Adapter + Dedicated Web Workers per Language (Proposed):**
   - JS runs in a dedicated ES-module Web Worker.
   - Python runs via lazy-loaded Pyodide in a dedicated Web Worker (`worker.terminate()` hard timeout/cancel; optional `SharedArrayBuffer` `setInterruptBuffer()` only if COOP/COEP headers are configured).
   - TypeScript transpiles in-worker (`esbuild-wasm` or `ts.transpileModule`) and runs on the JS worker.
2. **Main-Thread `eval()` / Pyodide on Main Thread:** Blocks UI permanently on `while (true) {}`.
3. **Server-Side Remote Execution Only:** Violates `PR-01`/`ADR-002` frontend-first model.

## Trade-Offs & Consequences
- **Advantages:** Shared UI contract across all 3 languages; instant termination via `worker.terminate()`; zero initial bundle penalty via dynamic lazy loading.
- **Disadvantages:** Recreating a terminated Pyodide worker incurs re-initialization cost; Pyodide 32-bit Wasm caps memory at 2 GB and lacks native OS threads/subprocesses; `esbuild-wasm`/`transpileModule` strips types without full multi-file type checking.

## Security Implications
Web Workers isolate **UI responsiveness**, **not** origin security—same-origin workers share browser origin capabilities unless further constrained by CSP (`worker-src`) or opaque-origin sandboxed `iframe`s. Visible tests in the browser are inspectable; authoritative hidden grading is deferred to Phase 7 ([SECURITY.md](../../../SECURITY.md)).

## References
- [MDN Web Workers API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API) (checked `2026-12-01`)
- [Pyodide Wasm Limitations & Interrupts](https://pyodide.org/en/stable/usage/wasm-limitations.html) (checked `2026-12-01`)
- [docs/architecture/CODING_EXECUTION_ARCHITECTURE.md](../CODING_EXECUTION_ARCHITECTURE.md)
