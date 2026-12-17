# Risk Register

Active technical, security, product, and operational risks for **Code N Learn**.

---

| ID | Risk | Likelihood | Impact | Mitigation & Owner/Trigger |
|---|---|---|---|---|
| **RSK-01** | **Dependency Audit & Headless Browser Verification** (`npm audit --omit=dev` reports 6 frontend vulnerabilities: 1 moderate, 4 high, 1 critical; server audit reports 5 high findings; Chrome DevTools MCP lacked `DevToolsActivePort`) | High | High | Obtain owner approval for a separate, compatibility-reviewed dependency remediation plan; retain Playwright/browser release checks. |
| **RSK-02** | **Accidental Loss or Contamination of Sibling Recovery Copies** (`CourseWork\Syp\Code And Learn` has 27 uncommitted modified files) | Medium | High | Keep sibling directories strictly read-only (`AGENTS.md §7`); never copy files without explicit reconciliation approval. |
| **RSK-03** | **Local Data Loss on Browser Clear / Quota Limits** (`localStorage` `~5 MB` cap, user clearing site data) | Medium | High | Use namespaced `cnl:v1` schema (`DATA_AND_STORAGE.md`), cap attempt history snapshots, and provide prominent JSON export/import (`PR-09`). |
| **RSK-04** | **Corrupt / Malicious JSON Backup Import** (malformed JSON, prototype pollution, oversized payload) | Low–Medium | High | Enforce `<= 2 MB` size limit, strict schema allowlist validation, and key stripping before mutating state (`SEC-004`). |
| **RSK-05** | **Browser Code Execution UI Freeze / Memory Exhaustion** (infinite loops, stdout floods, Pyodide `2 GB` Wasm cap) | High (Phase 4) | High | Opaque-origin dedicated workers, hard `worker.terminate()` timeouts, bounded combined stdout/stderr (50 KiB per run), and fresh worker recreation (`CODING_EXECUTION_ARCHITECTURE.md`). The output cap does not limit computation or all learner allocations. |
| **RSK-06** | **False Security Assumptions Around Workers / Client Guards** | Medium | High | Coding Practice workers use an opaque-origin sandbox with app/API connections blocked by scoped CSP; UI still states tests are inspectable and this is not authoritative grading (`SEC-007`, `SEC-008`). Browser execution is not OS-level isolation. |
| **RSK-07** | **Pyodide Cold-Start Latency (`~10+ MB` Wasm)** on slow networks | High (Phase 4B) | Medium | Lazy-load Pyodide only when Python execution is requested; display clear download progress and cache hints (`PERF-003`). |
| **RSK-08** | **Content Authoring Bottleneck Across 9 Interview Tracks** | High (Phase 5) | Medium | Deliver strictly in staged releases (5A → 5B → 5C) using [CONTENT_QUALITY_STANDARD.md](CONTENT_QUALITY_STANDARD.md). |
| **RSK-09** | **Lockfile Drift (`package-lock.json` vs `yarn.lock`) — Mitigated** | Low | Low | `yarn.lock` removed in `B1c`; `npm` (`package-lock.json`) enforced per `ADR-008`. |
| **RSK-10** | **Reusing Legacy `BackEndCodeNLearn` Security Flaws in Phase 7** | Low (if governed) | Critical | Explicit `ADR-002` / `ADR-010` ban on copying legacy `Server.js` credentials or unauthenticated routes. |
| **RSK-11** | **PostgreSQL API Integration** (migrations and backend integration suite verified against disposable `codenlearn_test`; production controls remain unverified) | Low | High | Keep CI pointed at a disposable test database; complete security/deployment gates before release. |
| **RSK-12** | **Cloud-Sync Isolation** (schema/API/frontend are implemented and database-backed integration tests pass against the disposable test database; production privacy/retention controls remain unverified) | Medium | High | Preserve cross-user/conflict/deletion tests; verify retention and encryption controls before deployment. |
