# Performance Budgets & Execution Targets

Realistic engineering budgets for **Code N Learn** (`PERF-001`–`PERF-008`).  
*Verification Disclosure: Zero runtime benchmarks or production builds have been executed yet on the `ec18826` baseline (`node_modules/` and `dist/` are absent). All numbers below are **engineering targets**, not measured results, except where exact static source file sizes on disk are explicitly noted.*

---

## 1. Performance Requirements Register (`PERF-001`–`PERF-008`)

### 1.1 Initial Bundle, Lazy-Loaded Runtimes & Static Assets

| ID | Category | Target Budget / Criterion | Measurement Method | Verification Stage | Current Status |
|---|---|---|---|---|---|
| **PERF-001** | **Initial Application JS Payload** | `<= 200 KB` gzipped for the initial app shell entry bundle (strictly **excluding** lazy-loaded CodeMirror, Pyodide, TS transpiler, and static media assets); remove unused `framer-motion` / legacy CodeMirror packages in authorized cleanup | Inspect `vite build` chunk report (`dist/assets/*.js` gzipped sizes) | **R1** (baseline capture after `B1a`/`B4`) & **R2–R3** (budget enforcement) | **Target (Unmeasured)** |
| **PERF-002** | **CodeMirror 6 Editor Chunk** | `0 KB` in initial `/` or `/python` bundle; lazy-loaded via dynamic `import()` wrapped in `<ErrorBoundary>` + `<Suspense>` only on Coding Practice routes | Inspect `vite build` split chunks + DevTools Network tab on `/` vs. `/challenges` | **R3** (Phase 4) | **Target (Unmeasured)** |
| **PERF-003** | **Pyodide Python Runtime** | `0 KB` on initial page load; lazy-loaded (`~10+ MB` Wasm/stdlib, cached by browser HTTP cache) inside a Web Worker only when Python practice is opened/run, with visible download progress indicator | Inspect `vite build` output + DevTools Network waterfall on initial load vs. Python execution | **R3** (Phase 4B) | **Target (Unmeasured)** |
| **PERF-004** | **TypeScript Browser Transpiler** | `0 KB` on initial page load; lazy-loaded inside Worker (`esbuild-wasm` or lazy `typescript` module) only when a TypeScript challenge is selected | Inspect `vite build` split chunks + DevTools Network tab on JS/Python vs. TS challenge | **R3** (Phase 4C) | **Target (Unmeasured)** |
| **PERF-005** | **Static Assets (`src/assets/`)** | Optimize oversized SVGs/images when touching landing/course media (baseline audit verified `src/assets/Learning.svg` at `213,536` bytes / `~213.5 KB`) | File-size check in `src/assets/` + `vite build` asset output report | **R2** (Phase 3) | **Target (`Learning.svg` baseline size verified; optimization pending)** |

### 1.2 Web Worker Execution & Local Storage Limits

| ID | Category | Target Budget / Criterion | Measurement Method | Verification Stage | Current Status |
|---|---|---|---|---|---|
| **PERF-006** | **Execution Timeout Limits** | Default wall-clock execution timeout `<= 5,000 ms` (JS) and `<= 10,000 ms` (Python after runtime warm-up); cold Pyodide initialization uses a separate download timeout | Vitest worker adapter timeout tests + Playwright real-worker infinite-loop tests | **R3** (Phase 4A–4B) | **Target (Unmeasured)** |
| **PERF-007** | **Stdout Cap & Wasm Memory Recovery** | Bound captured console/stdout to `<= 50 KB` or `<= 500 lines` per run; terminate (`worker.terminate()`) and recreate Worker on timeout or `2 GB` 32-bit Wasm OOM ([Pyodide Limitations](https://pyodide.org/en/stable/usage/wasm-limitations.html), checked `2026-12-01`) | Vitest & Playwright worker flood/OOM termination tests | **R3** (Phase 4A–4B) | **Target (Unmeasured)** |
| **PERF-008** | **Search & Local Storage Latency** | `< 50 ms` client-side search query & `localStorage` read/write latency; keep active `localStorage` footprint `< 1–2 MB` (below browser `~5 MB` origin cap) by capping retained coding attempt snapshots | Vitest timing assertions against seeded fixture datasets + serialized byte-size unit tests | **R1–R5** (Phase 2–6) | **Target (Unmeasured)** |

---

## 2. Measurement Policy

- Distinguish clearly in every release report between **initial application JS (`PERF-001`)**, **static media assets (`PERF-005`)**, and **deferred lazy-loaded runtimes (`PERF-002`–`PERF-004`)**.
- Measure production bundle sizes directly from `vite build` output (`dist/assets/*`) once builds are authorized.
- Never fabricate Lighthouse, Web Vitals, or benchmark numbers before running actual measurements against `vite preview`.
