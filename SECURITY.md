# SECURITY.md — Security Policy & Threat Model

This document defines the security posture, trust boundaries, threat model, and mandatory safeguards for **Code N Learn**. Detailed verifiable requirements live in [docs/requirements/SECURITY_REQUIREMENTS.md](docs/requirements/SECURITY_REQUIREMENTS.md).

---

## 1. Security Principles

1. **Honest Security Boundaries:** Never represent browser-side checks (React route guards, client-side tests, Web Workers) as authoritative server-side security controls.
2. **Least Privilege & Minimal Surface:** Keep the frontend-first/local-first releases (**R1–R5**, Phases 0–6) static and backend-free so no server credentials, user PII databases, or public API attack surfaces are exposed unnecessarily; public backend expansion is deferred to **R6 (Phase 7)**.
3. **Zero Trust for Local & Imported Data:** Treat `localStorage`, URL parameters, profile image URLs, and imported JSON backups as untrusted input ([OWASP HTML5 Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html), checked `2026-12-01`).
4. **Zero Secrets in Repository:** Never commit credentials, tokens, database passwords, or test secrets.

---

## 2. Trust Boundaries

| Boundary | Trusted Side | Untrusted Side | Security Implications |
|---|---|---|---|
| **B1: Static Content vs. User Input** | Repository-bundled lesson/interview JSON | Notes, search queries, imported JSON, profile URLs | User strings must never execute as HTML/JS (XSS risk) |
| **B2: App Origin vs. Code Worker** | React application state, DOM, and API origin | User-written JS / Python / TS in an opaque-origin sandboxed iframe worker | `sandbox="allow-scripts"` omits `allow-same-origin`; scoped CSP blocks app/API connections (Python permits only the Pyodide CDN). This is not OS-level isolation. |
| **B3: Client Browser vs. Optional API (Phase 7)** | Backend + PostgreSQL | All HTTP payloads, JWTs/cookies, client test results | Client-side grading & client route guards are bypassable; server enforces auth; cloud snapshot contents remain private user data |

---

## 3. Identified Threats & Mitigations

### 3.1 Cross-Site Scripting (XSS)
- **Current Risk:** Low (React JSX auto-escapes text; zero `dangerouslySetInnerHTML` calls exist in `src/`). However, `src/Profile.jsx:125,205` accepts arbitrary `profile_picture` URLs without scheme validation (`javascript:` or malicious hosts).
- **Future Risk:** Rendering Markdown/HTML explanations, user notes, or syntax-highlighted snippets, or importing corrupted JSON.
- **Mitigation:** Validate URL schemes (`https:` / `http:` only), avoid `dangerouslySetInnerHTML`, and sanitize any future rich HTML rendering with **DOMPurify** ([OWASP DOM-based XSS Prevention](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html), checked `2026-12-01`).

### 3.2 Browser Code Execution Threats (Phase 4)
- **Threats:** Infinite loops (CPU DoS/tab freeze), memory exhaustion (Pyodide 2 GB Wasm limit), stdout flooding, network/storage probing, and test tampering.
- **Mitigations:**
  - Create dedicated workers inside an iframe sandbox without `allow-same-origin`; execute JS/Python/TS in the resulting opaque origin.
  - Apply sandbox-scoped CSP: `connect-src 'none'` for JS/TS and the Pyodide CDN origin only for Python. Do not rely on hiding or shadowing network APIs as a security boundary.
  - Enforce strict wall-clock timeouts (`worker.terminate()`), output byte/line caps, and explicit cancellation.
  - Explicitly label Coding Practice tests as **visible practice tests**, never authoritative grading.
  - Serve sandbox resources with a dedicated CSP policy; keep required `unsafe-eval` / `wasm-unsafe-eval` scoped to the sandbox rather than the SPA.
  - Apply Content Security Policy (`CSP`) headers (`script-src`, `worker-src`) on static hosting ([MDN CSP `worker-src`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/worker-src), checked `2026-12-01`).

### 3.3 Local Storage & Import/Export Risks
- **Threats:** Prototype pollution (`__proto__`, `constructor` keys), oversized JSON payloads causing quota errors (`~5 MB` `localStorage` limit), or XSS exfiltration of sensitive values stored in `localStorage`.
- **Mitigations:** Never store passwords or sensitive secrets in `localStorage`. Validate imported JSON strictly against an explicit allowlisted schema and size cap before merging into state.

### 3.4 Legacy & Phase 7 API Auth Risks
- **Legacy weaknesses:** The recovered legacy backend/UI had unauthenticated admin routes, access tokens in `localStorage`, mixed auth transports, and embedded credentials. Do not copy those patterns or any secrets.
- **Current Phase 7 controls:** The new server implements auth, RBAC, profile/resource/cloud-sync APIs, refresh-token rotation, and environment-based secrets. Cloud sync is opt-in, uses per-user versioned snapshots and strict allowlist validation, and keeps access tokens and submitted source code out of the snapshot. The frontend keeps access tokens in memory and refresh tokens in an HttpOnly cookie. All six Prisma migrations are applied to disposable `codenlearn_test`; the PostgreSQL-backed suite has not run because `server/.env.test` and `TEST_DATABASE_URL` are not configured. Do not treat source-level presence as a release security gate.
- **Remaining risks:** Cloud-sync database-isolation tests remain unverified; deployment retention/encryption controls need review; server-side grading is deferred; the signup password policy needs owner confirmation; dependency audit findings remain unremediated.

### 3.5 Dependency Security
- Dependency audits were run after the authorized server dependency installation. `npm audit --omit=dev` reports 6 frontend vulnerabilities (1 moderate, 4 high, 1 critical) and 5 high server findings; remediation was not authorized and proposed fixes include breaking-major upgrades. Review and approve a dedicated dependency-remediation batch before changing manifests or lockfiles.

---

## 4. Reporting Vulnerabilities

If a security defect is discovered during modernization:
1. Do **not** publish exploit payloads, credentials, or tokens in public issues or commits.
2. Record the finding in [docs/quality/RISK_REGISTER.md](docs/quality/RISK_REGISTER.md) with redacted details and escalate directly to the project owner before proceeding.
