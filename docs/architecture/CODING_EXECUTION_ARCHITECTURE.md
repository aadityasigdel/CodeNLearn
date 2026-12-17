# Coding Execution Architecture

Defines the Phase 4 in-browser coding practice architecture (**JavaScript → Python → TypeScript**) and its explicit security and runtime boundaries ([ADR-006](ADR/ADR-006-coding-execution-architecture.md)).

---

## 1. Execution Sequence & Common Contract

Approved rollout order (`PR-07`):
1. **Phase 4A — JavaScript Runner (First)**
2. **Phase 4B — Python Runner (Second)**
3. **Phase 4C — TypeScript Runner (Later)**

### Common Execution Contract
Every language adapter implements the same promise/callback contract so the Challenge Workspace UI (`CodeMirror 6`, test panel, console, timer, Cancel/Reset) works identically across languages:

- **Input:** `{ runId, language, code, tests, timeoutMs, maxOutputBytes }`
- **Lifecycle Events:** `initializing` (e.g., downloading Pyodide) → `running` → `completed | failed | timeout | cancelled | error`
- **Output:** `{ runId, status, durationMs, stdout, stderr, testResults: [{ id, name, passed, expected, actual, error }], summaryError }`
- **Control:** `cancel(runId)` immediately aborts active execution.

---

## 2. Language Runtime Designs

### 2.1 JavaScript Runner (Phase 4A)
- Runs the dedicated Web Worker inside `public/sandbox.html`, loaded in an iframe with `sandbox="allow-scripts"` and without `allow-same-origin`. The worker therefore receives an opaque origin rather than the app origin.
- A sandbox-scoped CSP permits worker blobs and JavaScript evaluation only inside this opaque-origin context; `connect-src` is `none` for JavaScript and TypeScript. Python may connect only to `https://cdn.jsdelivr.net` to load Pyodide.
- Captures `console.log`/`warn`/`error` into a shared stdout/stderr buffer capped at 50 KiB by default (`maxOutputBytes` can lower, but never raise, the cap). Truncation is reported in the result.
- Wraps user solution + visible test assertions; compares deep equality safely and formats expected vs. actual output.
- On timeout (`default 3,000 ms`) or Cancel click, calls `worker.terminate()` to kill infinite loops immediately.

### 2.2 Python Runner via Pyodide (Phase 4B)
- **Lazy Loading:** Pyodide (`~10+ MB` Wasm + stdlib) is **never** loaded on initial app startup. It loads inside a dedicated Web Worker only when the user opens/runs a Python challenge.
- **Limitations Verified Against Official Docs ([Pyodide Wasm Limitations](https://pyodide.org/en/stable/usage/wasm-limitations.html), checked `2026-12-01`):**
  - **2 GB Memory Cap:** 32-bit Wasm linear memory hard cap (`RuntimeError` on OOM).
  - **No Native Threads/Subprocesses:** `threading`, `multiprocessing`, and `subprocess` do not spawn OS processes.
  - **Cancellation Strategy:**
    - *Universal Baseline:* Hard timeout & Cancel via `worker.terminate()`, then re-initialize a fresh worker on next run (clears leaked globals/MEMFS cleanly).
    - *Optional Enhancement:* `pyodide.setInterruptBuffer(new Uint8Array(new SharedArrayBuffer(1)))` for graceful `KeyboardInterrupt` **only if** static hosting sends Cross-Origin Isolation headers (`COOP: same-origin`, `COEP: require-corp`).

### 2.3 TypeScript Runner (Phase 4C)
- Lazy-loads a browser transpiler inside the worker (`esbuild-wasm` or TypeScript's `ts.transpileModule`) to strip types into JS, then executes through the same JS test harness.
- **Explicit Limitation:** Type stripping (`transpileModule` / `esbuild` loader) validates syntax and runs tests but does **not** perform full multi-file semantic type checking unless a dedicated TS Language Service is added later.

---

## 3. Security & Grading Limitations (Mandatory Disclosure)

1. **Opaque-Origin Worker Boundary:** Learner code runs in a blob worker created inside an iframe sandboxed without `allow-same-origin`. Its scoped CSP blocks connections to the app/API origin; only the Python runtime's jsDelivr origin is allowed for Python runs. This prevents the worker from using the app's ambient origin credentials, but browser-side execution is still **not** an OS-level container sandbox.
2. **CSP & WebAssembly Directives (`wasm-unsafe-eval`):** Future WebAssembly runtimes (such as Pyodide in Phase 4B or `esbuild-wasm` in Phase 4C) may require evaluating the `'wasm-unsafe-eval'` CSP directive depending on the selected runtime and target browser requirements. Never enable broad `'unsafe-eval'` globally without a specific, documented requirement and formal security review.
3. **Visible Tests Only:** All test cases delivered to the browser can be inspected in DevTools or network responses. Browser Coding Practice is a **learning and self-verification tool**, never tamper-proof competitive/exam grading.
4. **Authoritative Grading:** Deferred to Phase 7 (`R6`) server-side ephemeral containers (`SEC-012`).

### Output Budget

JavaScript and Python stdout/stderr share a 50 KiB default output budget per run. Excess output is truncated and reported. This bounds captured logs, but does not limit computation or all memory allocations made by learner code.

### Hosting Requirement for the Execution Sandbox

The static host must serve `sandbox.html` and `sandbox-host.js` under the same base path as the SPA. If response CSP headers are configured, apply a sandbox-specific policy that permits the host script, blob workers, and the narrowly scoped `unsafe-eval` / `wasm-unsafe-eval` required for learner code and Pyodide; do not broaden the main application policy. The sandbox's own policy restricts `connect-src` per runner as described above.
