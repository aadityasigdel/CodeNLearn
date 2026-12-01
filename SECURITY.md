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
| **B2: Main UI Thread vs. Code Worker** | React application state & browser DOM | User-written JS / Python / TS code in Coding Practice | Workers prevent main-thread lockups; **same-origin workers share browser origin** unless sandboxed (still not OS isolation) |
| **B3: Client Browser vs. Future API (Phase 7)** | Future backend + PostgreSQL | All HTTP payloads, JWTs/cookies, client test results | Client-side grading & client route guards are bypassable; server must enforce auth & run hidden grading |

---

## 3. Identified Threats & Mitigations

### 3.1 Cross-Site Scripting (XSS)
- **Current Risk:** Low (React JSX auto-escapes text; zero `dangerouslySetInnerHTML` calls exist in `src/`). However, `src/Profile.jsx:125,205` accepts arbitrary `profile_picture` URLs without scheme validation (`javascript:` or malicious hosts).
- **Future Risk:** Rendering Markdown/HTML explanations, user notes, or syntax-highlighted snippets, or importing corrupted JSON.
- **Mitigation:** Validate URL schemes (`https:` / `http:` only), avoid `dangerouslySetInnerHTML`, and sanitize any future rich HTML rendering with **DOMPurify** ([OWASP DOM-based XSS Prevention](https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html), checked `2026-12-01`).

### 3.2 Browser Code Execution Threats (Phase 4)
- **Threats:** Infinite loops (CPU DoS/tab freeze), memory exhaustion (Pyodide 2 GB Wasm limit), stdout flooding, network/storage probing from same-origin worker code, and test tampering.
- **Mitigations:**
  - Execute code inside dedicated Web Workers (or sandboxed `iframe` / opaque-origin isolation where appropriate) with strict wall-clock timeouts (`worker.terminate()`), output byte/line caps, and explicit cancellation.
  - Explicitly label Coding Practice tests as **visible practice tests**, never authoritative grading.
  - Apply Content Security Policy (`CSP`) headers (`script-src`, `worker-src`) on static hosting ([MDN CSP `worker-src`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/worker-src), checked `2026-12-01`).

### 3.3 Local Storage & Import/Export Risks
- **Threats:** Prototype pollution (`__proto__`, `constructor` keys), oversized JSON payloads causing quota errors (`~5 MB` `localStorage` limit), or XSS exfiltration of sensitive values stored in `localStorage`.
- **Mitigations:** Never store passwords or sensitive secrets in `localStorage`. Validate imported JSON strictly against an explicit allowlisted schema and size cap before merging into state.

### 3.4 Legacy & Phase 7 API Auth Risks
- **Verified Legacy Weaknesses:**
  - `src/App.jsx:26` exposes `/admin/*` with zero auth/role checks; `src/Admin/ChallangesAd.jsx` & `manageUser.jsx` send zero credentials.
  - `src/Login.jsx:32` stores JWTs in `localStorage` (vulnerable to XSS theft per OWASP); `src/Challenges.jsx:25` sends `Authorization: Bearer null` when logged out.
  - `src/Admin/SubmissionsReview.jsx:58` uses `credentials: "include"` while `Profile.jsx` uses Bearer headers.
  - Sibling `CourseWork\Syp\BackEndCodeNLearn\Server.js` contains hardcoded DB credentials and an unsafe placeholder JWT secret (redacted; never copy), plus unauthenticated admin endpoints.
- **Mitigation:** Defer backend features until Phase 7; when implemented, enforce server-side authentication and RBAC on every sensitive route, use `HttpOnly`, `Secure`, `SameSite` cookies (or carefully scoped short-lived tokens), and load secrets exclusively via server environment variables.

### 3.5 Dependency Security
- Run `npm audit` once `npm ci` is authorized; remove unused packages (`framer-motion`, `@codemirror/basic-setup`, and redundant `axios` if standardized on `fetch`) in a future approved cleanup batch to reduce supply-chain surface.

---

## 4. Reporting Vulnerabilities

If a security defect is discovered during modernization:
1. Do **not** publish exploit payloads, credentials, or tokens in public issues or commits.
2. Record the finding in [docs/quality/RISK_REGISTER.md](docs/quality/RISK_REGISTER.md) with redacted details and escalate directly to the project owner before proceeding.
