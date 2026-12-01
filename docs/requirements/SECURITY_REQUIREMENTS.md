# Security Requirements

Verifiable security controls (`SEC-*`) aligned with [SECURITY.md](../../SECURITY.md) and OWASP guidance (checked `2026-12-01`).

---

| ID | Control Area | Requirement | Verification Method | Phase |
|---|---|---|---|---|
| **SEC-001** | **Secrets Hygiene** | Zero secrets, DB passwords, API keys, or private tokens in source, docs, logs, or commits. | Code review + diff/secret scan before commits | All |
| **SEC-002** | **XSS Prevention** | Never pass user notes, localStorage strings, or imported JSON to `innerHTML` or `dangerouslySetInnerHTML` without **DOMPurify** sanitization ([OWASP DOM XSS](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html)). | ESLint check + unit tests with `<script>`/`onerror` payloads | Phase 2–6 |
| **SEC-003** | **URL Validation** | Validate user-provided URLs (e.g., `Profile.jsx` `profile_picture`) to allow only `https:`/`http:` (reject `javascript:`, `data:text/html`). | Unit tests for URL validator helper | Phase 2 / 7 |
| **SEC-004** | **Import Validation** | Validate imported JSON backups against explicit schema version, allowed keys (`__proto__`/`constructor` stripped), field types, and max file size (`<= 2 MB`). | Unit tests with malformed/malicious JSON fixtures | Phase 2–3 |
| **SEC-005** | **Client Storage Hygiene** | Never store passwords, secret keys, or sensitive PII in `localStorage` or IndexedDB ([OWASP HTML5 Security](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html)). | Storage audit + `storage.js` unit tests | All |
| **SEC-006** | **Legacy Auth Cleanup** | Do not send `Authorization: Bearer null` (`src/Challenges.jsx:25`); disable or gate legacy unauthenticated `/admin/*` mutations when no backend is enabled. | RTL tests for standalone mode | Phase 1–2 |
| **SEC-007** | **Worker UI Isolation** | Execute all user JS/Python/TS code inside dedicated Web Workers with hard timeout (`worker.terminate()`) and output truncation. | Worker timeout & flood unit/integration tests | Phase 4 |
| **SEC-008** | **Sandbox Transparency** | Coding Practice UI and docs must explicitly state that browser-delivered tests are visible/inspectable and Web Workers are **not** a complete security boundary. | UI copy check + documentation audit | Phase 4 |
| **SEC-009** | **CSP Readiness** | Target static hosting headers with restrictive `Content-Security-Policy` (`default-src 'self'`, scoped `script-src` / `worker-src`). | Hosting config review | Phase 4 / 7 |
| **SEC-010** | **Supply Chain** | Run `npm audit` after dependency installation; remove unused packages (`framer-motion`, `@codemirror/basic-setup`, redundant `axios`) when authorized. | `npm audit` report at release gates | Phase 1–2 |
| **SEC-011** | **Phase 7 Auth & RBAC** | Future backend must verify JWT/session (`HttpOnly`, `Secure`, `SameSite` cookies preferred) and enforce admin role checks server-side on every admin/user/submission route. | API integration & authorization tests | Phase 7 |
| **SEC-012** | **Phase 7 Server Grading** | Future authoritative grading must run user code inside ephemeral, network-isolated OS/container sandboxes with CPU/RAM/disk quotas—never via `eval` or unsandboxed `child_process`. | Security architecture review + sandbox tests | Phase 7 |
