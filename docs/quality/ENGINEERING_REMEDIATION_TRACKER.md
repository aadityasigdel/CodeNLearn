# Engineering Remediation Tracker — Code N Learn

**This is a living document.** Before adding a finding, search this file for an existing ID describing the same root cause and update it instead of duplicating it. Never silently delete a finding. Never mark `VERIFIED` without recorded acceptance evidence.

---

## 1. Document Purpose and Rules

This tracker is the single source of truth for every defect, risk, gap, or incomplete feature in Code N Learn that falls below professional production standards. It supersedes informal findings scattered across prior chat-based audits; those audits are imported below **only as historical, re-verified-or-flagged entries**, never taken at face value.

**Evidence rules applied throughout this document:**
- A finding is only as strong as its cited file/symbol and the test (if any) that exercises it.
- `E0`–`E4` evidence levels are defined in §5 of the governing prompt and are reproduced per finding.
- "Code exists" is never treated as "feature works." "Documentation claims X" is never treated as "X is implemented."
- Every item below was produced by directly reading the files cited. Nothing is invented. Where a claim could not be directly verified (e.g., live `npm audit` output, Lighthouse scores, CI workflow contents, git history for secret leakage), it is explicitly marked `UNVERIFIED` with the exact command or artifact needed to close the gap.

## Current-State Addendum — Roadmap Work

This addendum records the current identified issues and verification blockers from the ongoing roadmap work. Historical findings below remain authoritative unless a newer verified result supersedes them.

### Verified resolved or mitigated

- Frontend production dependency audit: zero vulnerabilities after the approved Vite/Vitest/plugin upgrades.
- Frontend unit tests, lint, content validation, production build, and Chromium browser suite pass.
- Main frontend bundle was reduced from approximately 842 kB to approximately 374 kB through Practice route code splitting.
- Backend health/readiness endpoints, request-ID propagation, backend unit tests, pagination validation, and CI PostgreSQL/browser gates are implemented.
- Challenge deletion uses a transactional bulk score update; submission resubmission reset logic uses a shared helper.
- API routes are available under both legacy `/api/*` and versioned `/api/v1/*` paths.

### Open blockers and risks

- **PostgreSQL integration:** Full integration tests require a disposable PostgreSQL service. CI provisions one; local verification is blocked where Docker/`psql` are unavailable.
- **Remote deployment:** GitHub Pages deployment and provider retention/encryption controls require a remote workflow/provider run.
- **Prisma audit:** The server remains on the compatible Prisma 7.10.1 client/adapter/CLI set. Four Prisma-toolchain audit findings remain; Prisma 8 CLI is available but matching `@prisma/client@8.x` and `@prisma/adapter-pg@8.x` packages are unavailable in the configured registry. Do not force a mixed Prisma 7/8 installation.
- **Server-side grading:** Automated authoritative code grading remains deferred until a separate sandbox/security ADR is approved.
- **Account recovery:** Not implemented; remains outside the currently approved backend scope.
- **Distributed rate limiting:** Current rate limiting is process-local and needs a shared store for multi-instance deployment.
- **Accessibility/editorial review:** Automated smoke coverage and schema validation pass, but complete WCAG/editorial review remains a release activity.
- **Bundle optimization:** Main bundle warning is resolved, but the Practice chunk remains approximately 468 kB and may need further splitting if the feature grows.
- **Generated audit reports:** Temporary `server/audit.json` and `server/audit-server.json` files may exist as untracked local artifacts and must not be committed.

---

## 2. Project and Repository Baseline

- **Repository root:** `D:\drive\OneDrive\Documents\Projects\Academic\CodeNLearn`
- **Stack (frontend):** React 18.3, Vite 5.4, React Router 7.4, Tailwind CSS 3.4, Vitest 2.1, Playwright 1.66 — confirmed from `package.json`.
- **Stack (backend):** Node ≥22, Express 5.1, Prisma 6.16, PostgreSQL, Argon2 0.41, JWT (`jsonwebtoken` 9.0.2), Zod 3.24, Pino 9.5, Helmet 8.0 — confirmed from `server/package.json`.
- **Prior documentation found:** `ARCHITECTURE.md`, `SECURITY.md`, `docs/quality/KNOWN_ISSUES.md`, `docs/quality/RISK_REGISTER.md`, `docs/quality/TECHNICAL_DEBT.md`, `docs/audits/LEGACY_AUDIT.md` — all read and cross-referenced before writing this tracker, per the instruction not to duplicate prior findings under new IDs.
- **This tracker's location** (`docs/quality/ENGINEERING_REMEDIATION_TRACKER.md`) follows the existing convention of `docs/quality/*.md` used by `KNOWN_ISSUES.md`, `RISK_REGISTER.md`, and `TECHNICAL_DEBT.md`.
- **CI/CD workflows:** `.github/` directory exists (seen in repo listing) but its workflow file contents were **not opened** in this audit. `UNVERIFIED` — see `PROD-001`.
- **Git history** (for secret leakage, e.g. whether `server/.env` was ever committed) was **not checked** — no git-log tool was available in this session. `UNVERIFIED` — see `SEC-004`.

---

## 3. Executive Engineering Health Summary

Code N Learn's backend security/session core (auth, RBAC, refresh-token rotation) is verified to a genuinely high standard — not by inference, but by reading the actual adversarial assertions in `server/tests/integration/auth.test.js` and `resources.test.js` (replay-detection, cross-user 404s, anti-enumeration, role-escalation rejection all directly observed). This is the project's strongest area.

The project's real, substantiated weaknesses cluster into five areas: **(1)** horizontal-scalability gaps (in-memory rate limiting, no health/readiness probes), **(2)** two concrete unbounded-query/N+1 patterns in `challenges.service.js`, **(3)** a self-reported, not-independently-reconfirmed dependency vulnerability backlog, **(4)** thin end-to-end test coverage relative to feature surface (2 Playwright specs), and **(5)** one concrete frontend race-condition bug in the admin user search. No P0/critical defect was found in this or prior sessions' direct inspection.

**Correction to prior audit scorecards (per mandatory recheck):** A prior chat-based scorecard stated a Frontend subtotal of "123/150 → normalized 82/100." On recomputation, the row-level denominators in that table actually summed to **160**, not 150 (a tallying error), making the correct normalized score **123/160 = 76.9/100**, not 82/100. The Backend subtotal's row denominators summed to **148**, not 150, making the correct normalized score **130/148 = 87.8/100**, not 86.7/100. Both corrected figures are used from this point forward; the originals are retained here only to document the correction. See `ARCH-003` for the full record of this correction.

---

## 4. Current Issue Statistics

| Severity | Count | IDs |
|---|---|---|
| P0 — Critical | 0 | None found in direct inspection to date |
| P1 — High | 2 | `SEC-001`, `TEST-001` |
| P2 — Medium | 6 | `PERF-001`, `PERF-002`, `REL-001`, `REL-002`, `FE-001`, `DB-001` |
| P3 — Low | 4 | `ARCH-001`, `ARCH-002`, `API-001`, `OBS-001` |
| Open/Historical (imported, unverified this session) | 2 | `UX-001` (Study Materials), `ARCH-003` (scorecard correction, informational) |

Status breakdown: **12 OPEN**, **1 INVESTIGATING** (`SEC-001`), **0 IN_PROGRESS**, **0 RESOLVED_UNVERIFIED**, **1 VERIFIED** (`ARCH-003`, the correction record itself), **0 ACCEPTED_RISK**, **0 WONT_FIX**. No application-code fix has been implemented as part of this or any audit session — source code was not modified, per the governing instruction. `SEC-001` moved from `OPEN` (E0, self-reported) to `INVESTIGATING` (E2, independently re-run via live `npm audit` in an isolated sandbox) in this session — remediation itself remains unimplemented.

---

## 5. Critical and High-Priority Issues

### [SEC-001] Dependency vulnerabilities — now independently verified via live `npm audit`

- **Category:** Security / Supply Chain
- **Severity:** P1 — High
- **Status:** INVESTIGATING (audit complete and verified; remediation not yet implemented — this is a read-only finding per task scope)
- **Evidence Level:** E2 (verified by actually executing `npm audit --json` and `npm audit --omit=dev --json` against both package manifests in an isolated sandbox with real registry access — not a unit/component test of application code, but a direct, reproducible tool execution, not merely cited documentation)
- **Confidence:** High for the frontend production-exposure count (independently reproduced the exact 1 moderate / 4 high / 1 critical figure `SECURITY.md §3.5` had self-reported); Medium for the server-side breakdown (counts differ from the prior self-report — see below — and the server lockfile used was a faithful reconstruction of every package name/version/dev-flag observed via a direct file read, not a byte-identical copy of `resolved`/`integrity` fields, so an independent re-run against the actual file is recommended to close this to High confidence)
- **Affected Area:** Both frontend and backend dependency trees
- **Exact File:** `package.json` + `package-lock.json` (frontend), `server/package.json` + `server/package-lock.json` (backend)
- **Function / Component / Route / Query:** N/A — dependency manifest level
- **Related Files:** `SECURITY.md §3.5`, `docs/quality/RISK_REGISTER.md` `RSK-01`, `docs/quality/TECHNICAL_DEBT.md` `TD-06` (all three documents' self-reported figures are now independently corroborated for the frontend, see below)
- **First Identified:** Prior chat-session audit (imported as E0); **independently re-verified this session** with live tool execution
- **Last Verified:** This session — commands executed below
- **Related Findings:** None (canonical — supersedes `RSK-01`/`TD-06` for tracking purposes; those documents are left unmodified per task scope)

**1. Problem:** Both dependency trees carry known vulnerabilities. The frontend's **production-exposed** count now has independent confirmation; the server's does not match the prior self-report and needed correction.

**2. Current Implementation / Audit Method:** Baseline — confirmed via direct file reads: root `package.json` (`code-and-learn`) and `server/package.json` (`codenlearn-server`) are two fully independent dependency trees (no `workspaces` field in root `package.json`); each has its own `package-lock.json` (`lockfileVersion: 3`, npm). `UNVERIFIED`: the actual Node/npm version used to generate these lockfiles, and the repository's git branch/working-tree status (no `git` exec tool was available against the user's machine in this session — only read/write file access via the Filesystem connector). The audit itself was run by copying both manifests into an isolated sandbox (not the user's repository — no files there were touched) with outbound network access to `registry.npmjs.org`, then executing npm's native audit command, which queries the public advisory database live. Sandbox runtime for this execution: Node v22.24.0, npm 10.9.9 (this is the auditor's environment, not a claim about the project's own runtime).

**Commands executed and exit codes:**
```
cd <frontend-root> && npm audit --json                  → exit code 1 (vulnerabilities found, not a tool failure)
cd <frontend-root> && npm audit --omit=dev --json       → exit code 1
cd <server-root>   && npm audit --json                  → exit code 1
cd <server-root>   && npm audit --omit=dev --json       → exit code 1
```
All four completed successfully (no network/registry/lockfile errors); exit code 1 from `npm audit` is npm's normal signal that findings exist, not a failed scan.

**Frontend — full tree:** 32 total (2 low, 8 moderate, 17 high, 5 critical) across 524 resolved packages (64 prod, 459 dev, 41 optional, 13 peer, dev-tooling-heavy: `vite`, `vitest`, `esbuild`, `rollup`, `@babel/*`, `jsdom`, etc.).

**Frontend — production-only (`--omit=dev`), i.e. what the shipped app actually exposes:** **1 moderate, 4 high, 1 critical = 6 total.** This is an **exact independent match** to the figure `SECURITY.md §3.5` and `RISK_REGISTER.md` `RSK-01` had already self-reported ("6 frontend vulnerabilities: 1 moderate, 4 high, 1 critical") — strong corroboration that the prior self-report was accurate. Affected production packages: `axios` (direct, declared `^1.8.4`, locked `1.8.4`), `react-router-dom` (direct, declared `^7.4.0`, locked `7.4.0`), `react-router` (transitive via `react-router-dom`, locked `7.4.0`), `form-data` (transitive via `axios`, locked `4.0.2`), `follow-redirects` (transitive via `axios`, locked `1.15.9`), `turbo-stream` (transitive via `react-router`, locked `2.4.0`).

**Frontend advisory register (production-exposed only — full per-CVE detail captured in the raw audit JSON from this session):**
| Package | Direct? | Worst severity | Representative advisory (GHSA) | CVSS | Patched range | Fix type |
|---|---|---|---|---|---|---|
| `axios` | Yes | critical-adjacent (multiple **high**, CWE-1321 prototype pollution, CWE-770 DoS, CWE-918 SSRF) | `GHSA-35jp-ww65-95wh` (full MITM via prototype pollution in `config.proxy`, CVSS 8.7) among **28 distinct advisories** rolled into this one package/version range | up to 8.7 | `>=1.21.0` needed to clear every listed advisory | **Safe compatible update** — `fixAvailable: true` (no major-version object returned), resolves within the existing `^1.8.4` caret range |
| `react-router-dom` | Yes | high | `GHSA-49rj-9fvp-4h2h` (vendored `turbo-stream` arbitrary constructor invocation → unauth RCE, CVSS 8.1); `GHSA-2w69-qvjg-hvjx` (XSS via open redirect, CVSS 8) among **18 distinct advisories** | up to 8.2 | patched versions exist within 7.x | **Safe compatible update** — `fixAvailable: true`, resolves within `^7.4.0` |
| `react-router` | Transitive | high | same advisory set as above (shared package) | up to 8.2 | — | Resolves automatically once `react-router-dom` is updated |
| `form-data` | Transitive (via `axios`) | **critical** | `GHSA-fjxv-7rqg-78g4` (unsafe random boundary generation, CWE-330) | — (no CVSS reported) | `>=4.0.4` | **Transitive dependency resolution** — resolves once `axios` is updated to a version pinning a patched `form-data` |
| `follow-redirects` | Transitive (via `axios`) | moderate | `GHSA-r4q5-vmmm-2653` (auth-header leak across cross-domain redirect, CWE-200) | — | `>1.15.11` | Transitive dependency resolution via `axios` update |
| `turbo-stream` | Transitive (via `react-router`) | high | `GHSA-rxv8-25v2-qmq8` (DoS via reflected input, CWE-770) | 7.5 | `>=3.0.0` | Transitive dependency resolution via `react-router-dom` update |

**All six frontend production findings report `fixAvailable: true` as a plain boolean (not a major-version-upgrade object)** — meaning npm's resolver believes every one of them is reachable via a semver-compatible update within the project's existing `^`-range constraints in `package.json`. This is the single most actionable, lowest-risk fix available in this entire tracker.

**Server — full tree:** 10 total (2 moderate, 5 high, 3 critical) across 243 resolved packages (138 prod, 105 dev, 50 optional, 1 peer). Affected packages: `@prisma/config`, `@vitest/mocker`, `deepmerge-ts`, `effect`, `esbuild`, `prisma`, `tinypool`, `vite`, `vitest`, `zod`.

**Server — production-only (`--omit=dev`): 5 total, all high severity, 0 moderate, 0 critical.** Affected: `@prisma/config`, `deepmerge-ts`, `effect`, `prisma`, `zod`. **This does not match the prior self-report** ("5 high server findings" — the count matches, but the composition needs scrutiny): `prisma` and its `@prisma/config`/`deepmerge-ts`/`effect` dependency chain are declared in `server/package.json` under **`devDependencies`**, not `dependencies`, yet npm's `--omit=dev` classification surfaced them as production-reachable. This is either (a) a real transitive-reachability finding (something in the production dependency graph pulls in `prisma`'s chain despite it being a devDependency, worth confirming against the actual installed `node_modules` tree), or (b) an artifact of this audit's lockfile being a faithful reconstruction rather than the literal original file. **Flagged for re-verification directly against the real repository** rather than asserted as fact — see Verification Plan.

**The one server finding with no reconstruction ambiguity:** `zod` is declared directly under `dependencies` in `server/package.json` itself (confirmed by the original, unmodified file read at the start of this audit) — this is unambiguously a direct, production-shipping dependency. `GHSA-mrhx-c7xc-m3w5`: "Zod can exhaust memory while validating oversized constrained collections" (CWE-770, CVSS 7.5, range `<4.6.6`). Locked version: `3.25.76`, inside the vulnerable range. **Fix is a semver-major jump** (`fixAvailable: {name: "zod", version: "4.6.7", isSemVerMajor: true}`) — Zod 3→4 is a breaking API change (schema definition syntax changed), so this requires a dedicated migration and full regression pass across every `.schemas.js` file in `server/src/schemas/`, not a drop-in bump.

The remaining 4 server dev-tooling findings (`vite`, `vitest`, `esbuild`, `tinypool` — includes a **critical** RCE-via-prototype-pollution in `tinypool`, `GHSA-5gmw-xhrv-c9v3`/`GHSA-85c8-ppgw-ccpr`, and a **critical** Vite dev-server RCE, `GHSA-p4f5-76q4-ffq7`) only run in local development/test execution, never in the deployed server process — real findings, correctly lower practical risk than their raw severity suggests, but **not harmless**: a compromised developer machine running `vite`/`vitest` locally is still a real attack surface, and these should not be ignored just because they're dev-only.

**3. Expected Engineering Standard:** NIST SSDF (PW.4) and DevSecOps practice require dependency vulnerabilities to be triaged by actual production exposure and remediated (or formally risk-accepted) before production release, with the audit result captured in CI as a gate, not a one-off manual check.

**4. Impact:** The frontend's 6 production-exposed findings are now confirmed real and, more importantly, confirmed **safely fixable** without a breaking change — this substantially lowers the actionable risk versus the earlier E0-level "unverified claim." The server's single confirmed direct-dependency finding (`zod`, CVSS 7.5 DoS) is real but requires a major-version migration, raising its effective remediation cost despite being "only" one package.

**5. Root Cause:** Frontend: `axios` and `react-router-dom` were pinned to caret ranges (`^1.8.4`, `^7.4.0`) early in development and never subsequently bumped as new advisories were published against versions within those ranges — normal dependency drift, not a configuration error. Server: `zod` was never bumped past the `3.x` line; `UNVERIFIED` why `prisma`'s devDependency chain surfaces under `--omit=dev` — needs direct re-verification against the real repository (see below), root cause not yet established for that specific discrepancy.

**6. Recommended Fix:**
- **Frontend (safe, do this first):** `npm audit fix` (no `--force` needed) resolves all 6 production findings within existing caret ranges — isolated to `axios`, `react-router-dom`, and their transitive tree. Standard practice: do this in a branch, run the full Vitest + Playwright suite, confirm no behavioral regression (particularly around `axios` interceptor/proxy config and `react-router-dom`'s redirect/loader behavior, since several of the patched CVEs changed exactly that logic), then merge.
- **Server — `zod` (major-version migration, do this deliberately):** Plan a dedicated Zod 3→4 migration: review every file in `server/src/schemas/` against Zod 4's migration guide, update call sites, re-run the full Supertest suite (which exercises these schemas via `middleware/validate.js` on every mutating route), and only then bump `zod` in `package.json`.
- **Server — `prisma`/`@prisma/config`/`deepmerge-ts`/`effect` chain:** `UNVERIFIED` whether this is reachable from the real production tree — re-run `npm audit --omit=dev --json` directly inside the actual repository (requires either an exec-capable tool against the user's machine, or the user running it locally and sharing the output) before deciding whether this needs a `prisma` major-version bump (`8.0.0-rc.46`, itself a pre-release, which is a further complication worth flagging to the project owner before adopting) or whether it's a reconstruction artifact of this audit.
- **Server — dev-tooling (`vite`/`vitest`/`esbuild`/`tinypool`):** Lower priority than the above but not negligible — `npm audit fix` where `fixAvailable: true` (esbuild, tinypool, `@vitest/mocker`'s underlying issue) is likely safe; `vite`/`vitest` major bumps need the same discipline as the `zod` migration.

**7. Acceptance Criteria:** Frontend: `npm audit --omit=dev` reports zero findings after the `axios`/`react-router-dom` bump, full test suite green. Server: `zod` migration complete with zero `server/src/schemas/*` regressions, full Supertest suite green; the `prisma`-chain production-reachability question resolved (either confirmed and fixed, or confirmed as a reconstruction artifact and closed as such) **before** this finding can move past `INVESTIGATING`.

**8. Verification Plan:** Re-run `npm audit --omit=dev --json` directly inside the real repository (both `/` and `/server`) using the project's actual, unmodified lockfiles — this closes the one open confidence gap in this finding (the server production-exposure composition). After any dependency bump, re-run: full Vitest suite (frontend and server), full Playwright suite, and a manual smoke test of any `axios`-proxy-dependent or `react-router-dom`-redirect-dependent flow.

**9. Dependencies and Risks:** The `zod` major-version migration is the one piece of this finding with real rollout risk — it touches every validated route in the backend. Do it in its own PR, separate from the frontend's low-risk `npm audit fix`, so a regression in one doesn't block or get conflated with the other.

**10. Resolution Evidence:** *(empty — audit is complete and verified per the evidence above, but no remediation has been implemented; this task was explicitly investigation-only, per its own governing instructions)*

---

### [TEST-001] End-to-end test coverage is thin relative to feature surface

- **Category:** Testing / QA
- **Severity:** P1 — High
- **Status:** OPEN
- **Evidence Level:** E1 (directly counted test files; absence of coverage is a file-listing fact, not an inference)
- **Confidence:** High
- **Affected Area:** Frontend end-to-end testing
- **Exact File:** `tests/r3/coding-practice.spec.js`, `tests/r3/tooling.spec.js`
- **Function / Component / Route / Query:** Playwright spec files, directory `tests/r3/`
- **Related Files:** `playwright.config.js`, `src/__tests__/*` (22 unit/component test files, listed and confirmed present, contents not individually read)
- **First Identified:** This session
- **Last Verified:** This session (directory listing)
- **Related Findings:** None

**1. Problem:** Only 2 Playwright e2e spec files exist (`coding-practice.spec.js`, `tooling.spec.js`), covering a product with 9 interview tracks, admin CRUD (users/challenges/submissions), authentication flows, and cloud Study Space sync — none of which have e2e coverage.

**2. Current Implementation:** `tests/r3/` contains exactly 2 files. `src/__tests__/` contains 22 files covering unit/component-level concerns (`apiClient.test.js`, `AuthContext.test.jsx`, `cloudSync.test.jsx`, `storage.test.js`, `routes.test.jsx`, worker runner tests, etc.) — this is real breadth at the unit level, but unit tests do not prove end-to-end user-flow correctness (e.g., a real login → admin review → leaderboard update round-trip through a running browser against a running backend).

**3. Expected Engineering Standard:** Playwright testing practice (and general test-pyramid guidance) calls for e2e coverage of each critical user journey, not just isolated units. Given this app's auth + admin + sync surface, at minimum login/logout, admin challenge/submission review, and Study Space sync conflict resolution should have e2e specs.

**4. Impact:** Regressions in cross-cutting flows (e.g., a token-refresh race during an admin review action) would not be caught until manual QA or production.

**5. Root Cause:** `UNVERIFIED` — could be a resourcing/time constraint (R3 phase scope) rather than an oversight; `tests/r3` naming suggests these were scoped to a specific release phase (R3) rather than the full feature set.

**6. Recommended Fix:** Add Playwright specs for: (a) full login→protected-route→logout cycle, (b) admin submission review end-to-end, (c) Study Space `If-Match`/`If-None-Match` conflict surfaced in the actual UI (not just the API-level test already in `resources.test.js`).

**7. Acceptance Criteria:** At least one passing Playwright spec per critical journey listed above, run against a real (test) backend, not a mock.

**8. Verification Plan:** `npx playwright test` in CI with the backend running against the disposable test database; capture pass/fail in the PR.

**9. Dependencies and Risks:** Requires the backend's disposable test DB to be reachable from the Playwright run environment — tie this to whatever resolves `PROD-001` (CI configuration verification).

**10. Resolution Evidence:** *(empty)*

---

## 6. Backend Remediation Register

### [PERF-001] Unbounded query in challenge listing

- **Category:** Performance / Backend
- **Severity:** P2 — Medium
- **Status:** OPEN
- **Evidence Level:** E1 (confirmed in source; no load test exercises it)
- **Confidence:** High
- **Affected Area:** `GET /api/challenges`
- **Exact File:** `server/src/services/challenges.service.js`
- **Function / Component / Route / Query:** `listChallenges(difficulty)` → `prisma.challenge.findMany({ where, orderBy })`
- **Related Files:** `server/src/controllers/challenges.controller.js::list`, `server/src/schemas/challenges.schemas.js`
- **First Identified:** This session (prior turn of the same conversation)
- **Last Verified:** This session
- **Related Findings:** `PERF-002` (same file, same service)

**1. Problem:** `listChallenges` calls `prisma.challenge.findMany({ where, orderBy })` with no `take`/`skip`, returning the entire table on every request.

**2. Current Implementation:** Confirmed by direct read of `challenges.service.js`. Contrast with `users.service.js::listUsers`, which correctly implements `skip`/`take` plus a parallel `count` — proving the team knows this pattern and simply didn't apply it here.

**3. Expected Engineering Standard:** REST API design / OWASP ASVS V5 bounded-query guidance: every list endpoint must cap result size and support pagination before production scale.

**4. Impact:** Currently low (small seed dataset) but scales linearly into a real production risk as challenges are added — unresponsive endpoint, higher DB load, no page contract for API consumers to rely on.

**5. Root Cause:** Likely an oversight — the sibling `listUsers` function in the same codebase already implements the correct pattern.

**6. Recommended Fix:**
```js
export async function listChallenges(difficulty, { page = 1, pageSize = 50 } = {}) {
    const where = difficulty ? { difficulty } : undefined;
    const [challenges, total] = await prisma.$transaction([
        prisma.challenge.findMany({
            where, orderBy: [{ createdAt: "desc" }, { id: "asc" }],
            skip: (page - 1) * pageSize, take: pageSize,
        }),
        prisma.challenge.count({ where }),
    ]);
    return { challenges, total, page, pageSize };
}
```
Add `page`/`pageSize` to `challengeQuery` in `schemas/challenges.schemas.js`, mirroring `usersQuery`'s existing cap (`max(100)`).

**7. Acceptance Criteria:** `GET /api/challenges?page=2&pageSize=10` returns exactly the second page and a `total` count; response shape change is reflected in any frontend consumer (`src/pages/Practice.jsx` or wherever challenges are listed — not yet cross-checked, see dependency below).

**8. Verification Plan:** New Supertest case asserting pagination; manually confirm no frontend caller breaks on the response-shape change (requires grepping all `apiRequest("/api/challenges"` call sites — not yet done).

**9. Dependencies and Risks:** This is a **breaking response-shape change** (array → `{challenges, total, page, pageSize}`). Every frontend caller of `GET /api/challenges` must be updated in the same change, or the endpoint must be versioned (see `API-001`).

**10. Resolution Evidence:** *(empty)*

---

### [PERF-002] N+1 update loop in challenge deletion

- **Category:** Performance / Backend
- **Severity:** P2 — Medium
- **Status:** OPEN
- **Evidence Level:** E1
- **Confidence:** High
- **Affected Area:** `DELETE /api/challenges/:id`
- **Exact File:** `server/src/services/challenges.service.js`
- **Function / Component / Route / Query:** `deleteChallenge(id)` — `for (const submission of approved) { await tx.user.update(...) }`
- **Related Files:** `server/src/controllers/challenges.controller.js::remove`
- **First Identified:** This session (prior turn)
- **Last Verified:** This session
- **Related Findings:** `PERF-001`

**1. Problem:** Deleting a challenge with N approved submissions issues N sequential `UPDATE` statements inside one transaction instead of one bulk statement.

**2. Current Implementation:** Confirmed directly:
```js
const approved = await tx.submission.findMany({ where: { challengeId: id, status: "approved" }, select: { userId: true } });
for (const submission of approved) {
    await tx.user.update({ where: { id: submission.userId }, data: { score: { decrement: 1 } } });
}
```
This is in fact **tested** — `resources.test.js` asserts the learner's score correctly decrements to 0 after challenge deletion — but the test uses a single approved submission, so it exercises correctness, not the N+1 performance characteristic itself.

**3. Expected Engineering Standard:** PostgreSQL/Prisma engineering practice: prefer a single set-based statement over a per-row loop inside a transaction, both for performance and to minimize lock hold time.

**4. Impact:** On a popular challenge with hundreds of approved submissions, transaction lock hold time scales linearly with submission count, increasing contention risk for concurrent operations on the same users.

**5. Root Cause:** Straightforward iterative implementation without considering set-based alternative.

**6. Recommended Fix:**
```js
await tx.$executeRaw`
    UPDATE users SET score = score - 1
    WHERE id IN (SELECT user_id FROM submissions WHERE challenge_id = ${id}::uuid AND status = 'approved')
`;
```

**7. Acceptance Criteria:** Existing `resources.test.js` assertion (score decrements to 0) still passes; a new test with ≥3 approved submissions from distinct users confirms all decrement correctly in one statement.

**8. Verification Plan:** Extend the existing integration test with multiple submitters; optionally capture query count via Prisma's query-logging to prove one `UPDATE` replaces N.

**9. Dependencies and Risks:** Low risk — this is a drop-in replacement within an existing transaction boundary, no API contract change.

**10. Resolution Evidence:** *(empty)*

---

### [DB-001] Scorecard-level note — schema and transaction integrity (positive finding, tracked for completeness)

- **Category:** Database
- **Severity:** P3 — Low (tracked as a residual-gap finding, not a defect)
- **Status:** OPEN (gap: concurrency has not been tested under real contention)
- **Evidence Level:** E3 (sequential-call correctness proven); **not E4** (no genuine concurrent-request test found)
- **Confidence:** High
- **Affected Area:** `PUT /api/study-space` optimistic concurrency
- **Exact File:** `server/src/services/studySpace.service.js`
- **Function / Component / Route / Query:** `putSnapshot`, `lockActiveUser` (`SELECT ... FOR UPDATE`)
- **Related Files:** `server/tests/integration/resources.test.js` (Study Space section)
- **First Identified:** This session
- **Last Verified:** This session
- **Related Findings:** None

**1. Problem:** The revision-based `If-Match`/`If-None-Match` optimistic concurrency control (create via `*`, update via revision number, stale write → `409 SYNC_CONFLICT`) is verified by `resources.test.js` — but only via **sequential** requests (request A, then request B, asserting B gets a conflict). No test drives **genuinely concurrent** requests (e.g., `Promise.all([...])` against the same snapshot) to prove the `FOR UPDATE` row lock actually serializes correctly under real database-level contention rather than just sequential-call-order correctness.

**2. Current Implementation:** `lockActiveUser` takes a `SELECT ... FOR UPDATE` row lock inside the transaction; `putSnapshot`'s revision check uses a conditional `updateMany` as the atomic compare-and-swap. This is the *correct pattern* — the gap is purely in test depth, not implementation.

**3. Expected Engineering Standard:** Concurrency-critical code paths should have at least one test that issues simultaneous requests and asserts exactly one succeeds — this is what distinguishes E3 (sequential) from E4 (adversarial/concurrency) evidence per this tracker's own evidence-level definitions.

**4. Impact:** Low likelihood of an actual defect (the pattern is textbook-correct), but the absence of a concurrency test means a future refactor could silently break the atomicity guarantee without any test catching it.

**5. Root Cause:** N/A — not a defect, a verification gap.

**6. Recommended Fix:** Add a test firing two simultaneous `PUT /api/study-space` requests with the same `If-Match` revision via `Promise.all`, asserting exactly one returns `200` and the other returns `409`.

**7. Acceptance Criteria:** New concurrency test passes reliably (run it 10x in CI to rule out flakiness from timing).

**8. Verification Plan:** Add the test described above to `resources.test.js`.

**9. Dependencies and Risks:** None — purely additive test.

**10. Resolution Evidence:** *(empty)*

---

## 7. Security Remediation Register

*(Primary security finding `SEC-001` is listed in §5 as P1. This section tracks lower-severity and process-level security gaps.)*

### [SEC-002] Rate limiting is per-process, not distributed

- **Category:** Security / Reliability (DoS resilience)
- **Severity:** P2 — Medium
- **Status:** OPEN
- **Evidence Level:** E1 — self-documented limitation in source comment, confirmed by direct read
- **Confidence:** High
- **Affected Area:** All rate-limited routes, especially `/api/auth/login` and `/api/auth/signup`
- **Exact File:** `server/src/middleware/rateLimit.js`
- **Function / Component / Route / Query:** `createAuthLimiter`, `createGeneralLimiter`, both built on `express-rate-limit`'s default in-memory store
- **Related Files:** `server/src/app.js` (mounts the limiters)
- **First Identified:** This session
- **Last Verified:** This session
- **Related Findings:** `REL-001` (same file — tracked separately because this entry is the security/abuse-protection angle, `REL-001` is the horizontal-scaling angle)

**1. Problem:** The rate limiter's counters live in process memory. A multi-instance deployment gives each instance its own independent budget, so the *effective* combined limit scales with instance count — e.g., 3 instances behind a load balancer give an attacker a ~15-attempt budget against the documented 5-attempt auth limiter.

**2. Current Implementation:** The file's own comment states this directly: *"Counters are in-memory per process; a multi-instance deployment would need a shared store (the docs do not call for one yet)."* This is confirmed, not inferred — the code and its own comment agree.

**3. Expected Engineering Standard:** OWASP ASVS V11 (anti-automation) and Google SRE practice require rate-limit state to be externalized (Redis, Memcached) before horizontal scaling, specifically because the whole point of the control is defeated otherwise.

**4. Impact:** Credential-stuffing/brute-force resistance on `/api/auth/login` is weaker than documented in direct proportion to instance count, the moment this app runs on more than one Node process.

**5. Root Cause:** `express-rate-limit`'s default store was used without swapping to a distributed store; explicitly deferred per the code comment, not an oversight.

**6. Recommended Fix:** Introduce `rate-limit-redis` and a `REDIS_URL` env var (optional in dev, required in `NODE_ENV=production` via `config/env.js`'s existing Zod schema pattern); swap the `store` option in `buildLimiter`.

**7. Acceptance Criteria:** A test asserting the 429 threshold is shared across two `createApp()` instances pointed at the same Redis instance.

**8. Verification Plan:** Spin up two app instances + one Redis in a test harness; hit the shared limiter from both; confirm the combined budget, not per-instance budget, is enforced.

**9. Dependencies and Risks:** Introduces a new runtime dependency (Redis) and a new required env var in production — must be reflected in deployment documentation/`env.js` schema.

**10. Resolution Evidence:** *(empty)*

---

### [SEC-003] No CSRF token; defense relies solely on `SameSite=Strict`

- **Category:** Security
- **Severity:** P3 — Low (acceptable modern pattern given current route topology, tracked as defense-in-depth gap)
- **Status:** OPEN
- **Evidence Level:** E3 — `auth.test.js` confirms `SameSite=Strict` is actually set on the cookie (`expect(setCookie).toContain("SameSite=Strict")`)
- **Confidence:** High
- **Affected Area:** Refresh-token cookie
- **Exact File:** `server/src/utils/cookies.js`
- **Function / Component / Route / Query:** `baseOptions()` → `sameSite: "strict"`
- **Related Files:** `server/src/app.js` (CORS config)
- **First Identified:** This session
- **Last Verified:** This session
- **Related Findings:** None

**1. Problem:** No double-submit CSRF token exists; the only CSRF defense is `SameSite=Strict` plus a strict CORS origin allowlist.

**2. Current Implementation:** Confirmed — `cookies.js::baseOptions` sets `sameSite: "strict"`; `app.js` sets `cors({ origin: env.CORS_ORIGIN, credentials: true })` with `env.js` rejecting wildcard origins.

**3. Expected Engineering Standard:** OWASP CSRF cheat sheet accepts `SameSite=Strict` as a sufficient primary defense for modern browsers, but recommends a token as defense-in-depth for high-value state-changing actions.

**4. Impact:** Low under current browser support levels; would become relevant only if a route ever needed `SameSite=Lax`/`None` for legitimate cross-site use.

**5. Root Cause:** N/A — deliberate, reasonable trade-off, not an oversight.

**6. Recommended Fix:** No action required unless a future route needs relaxed `SameSite`. If so, add a double-submit token at that time.

**7. Acceptance Criteria:** N/A — tracked as an accepted-pattern note, not an actionable defect.

**8. Verification Plan:** N/A

**9. Dependencies and Risks:** N/A

**10. Resolution Evidence:** N/A — recommend moving this to §22 (Accepted Risks) in the next review cycle rather than keeping it OPEN.

---

### [SEC-004] Git history / secret-leakage check not performed

- **Category:** Security / Supply Chain
- **Severity:** P2 — Medium (severity of the *verification gap*; actual risk unknown)
- **Status:** OPEN
- **Evidence Level:** `UNVERIFIED`
- **Confidence:** N/A
- **Affected Area:** Repository history
- **Exact File:** N/A
- **Function / Component / Route / Query:** N/A
- **Related Files:** `server/.env`, `server/.env.example`
- **First Identified:** This session
- **Last Verified:** N/A
- **Related Findings:** None

**1. Problem:** `server/.env` exists on disk alongside `server/.env.example`. Whether `.env` was ever committed to git history (even if later removed) has not been checked.

**2. Current Implementation:** `UNVERIFIED` — no git tool was available in this audit session to run `git log --all --full-history -- server/.env` or equivalent.

**3. Expected Engineering Standard:** Zero Secrets in Repository principle (stated in this project's own `SECURITY.md §1.4`) requires confirming no real secret ever entered version control, not just that `.gitignore` currently excludes the file.

**4. Impact:** If a real secret was ever committed, it remains in git history indefinitely regardless of later `.gitignore` additions, and must be rotated.

**5. Root Cause:** N/A — verification gap, not a confirmed defect.

**6. Recommended Fix:** Run `git log --all --full-history --source -- server/.env` (and equivalent for any other `.env*` file); if any commit is found, treat all secrets in it as compromised and rotate them (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `DATABASE_URL` credentials).

**7. Acceptance Criteria:** Git history check completed and documented; if clean, this finding closes as `VERIFIED` with the command output attached; if secrets are found, escalate to a new `SEC-00X` finding and rotate immediately.

**8. Verification Plan:** As above.

**9. Dependencies and Risks:** None to run the check; rotation (if needed) requires a deployment coordination window.

**10. Resolution Evidence:** *(empty)*

---

## 8. Database Remediation Register

See `DB-001` in §6 (Backend Remediation Register, grouped there since it's a backend-service-level concurrency gap). No additional database-specific schema defects were found in direct inspection of `server/prisma/schema.prisma` — normalization, explicit constraint naming, and indexing on all hot paths (`deletedAt`, `userId`, `tokenHash`, `expiresAt`, `difficulty`, `status`) were confirmed. The `leaderboard` view (`migrations/0005_leaderboard_view/migration.sql`) is deliberately unmanaged by Prisma with an explanatory comment — confirmed not to be a drift risk since it's version-controlled SQL, not an ad hoc manual change.

---

## 9. Performance Remediation Register

Covered in §6: `PERF-001`, `PERF-002`. No additional performance findings substantiated this session. **`UNVERIFIED`:** Core Web Vitals (LCP/INP/CLS) and any server p95/p99 latency figures — no Lighthouse run, no load test, no APM output was available in this session. Required artifact: `npm run build && npx lighthouse <served-dist-url> --output=json`, and a load-testing run (e.g., `autocannon` or `k6`) against the backend's key routes under realistic concurrency.

---

## 10. Reliability and Scalability Register

### [REL-001] No distributed rate-limit store (horizontal-scaling angle)

- Cross-reference: see `SEC-002` for full finding detail (same root cause, security and reliability both affected).

### [REL-002] No health or readiness endpoints

- **Category:** Reliability / SRE
- **Severity:** P2 — Medium
- **Status:** OPEN
- **Evidence Level:** E1 — confirmed by reading the complete route-mount list in `app.js`
- **Confidence:** High
- **Affected Area:** Deployment/orchestration
- **Exact File:** `server/src/app.js`
- **Function / Component / Route / Query:** `createApp()` — full route mount list: `/api/auth`, `/api/users`, `/api/challenges`, `/api/submissions`, `/api/study-space`, `/api/leaderboard`, then `notFound` catch-all. No `/health` or `/ready` route exists anywhere in this list.
- **Related Files:** `server/src/server.js` (has graceful shutdown logic but nothing for readiness)
- **First Identified:** This session (prior turn)
- **Last Verified:** This session
- **Related Findings:** None

**1. Problem:** No `/health` (liveness) or `/ready` (readiness, DB-connectivity-checked) endpoint exists.

**2. Current Implementation:** Confirmed absent from the complete route list in `app.js`. `server.js` does implement correct graceful shutdown (`SIGTERM`/`SIGINT` handlers drain connections, disconnect Prisma, with a 10s force-exit fallback) — this part is solid; the gap is purely the missing probes.

**3. Expected Engineering Standard:** Google SRE / Twelve-Factor / standard container-orchestration practice requires liveness and readiness probes for any service meant to run behind a load balancer or orchestrator (k8s, ECS, etc.).

**4. Impact:** Any orchestrator deploying this service has nothing to probe — it cannot detect a DB-disconnected-but-process-alive state, cannot safely perform rolling deployments, and cannot route traffic away from an unready instance during startup.

**5. Root Cause:** Not yet implemented; likely deferred since the app has not yet been deployed behind an orchestrator per `ARCHITECTURE.md`'s own "deployment is not verified" language.

**6. Recommended Fix:**
```js
// server/src/routes/health.routes.js
import { Router } from "express";
import { prisma } from "../db/client.js";
export function createHealthRouter() {
    const router = Router();
    router.get("/health", (req, res) => res.status(200).json({ status: "ok" }));
    router.get("/ready", async (req, res) => {
        try { await prisma.$queryRaw`SELECT 1`; res.status(200).json({ status: "ready" }); }
        catch { res.status(503).json({ status: "not_ready" }); }
    });
    return router;
}
```
Mount before the rate limiter in `app.js` so probes never count against it.

**7. Acceptance Criteria:** `GET /health` returns 200 always; `GET /ready` returns 503 when Prisma cannot reach the DB (test via mocking `$queryRaw` to reject).

**8. Verification Plan:** New Supertest case per acceptance criterion above.

**9. Dependencies and Risks:** None — purely additive, unauthenticated routes (must confirm they don't leak sensitive info — the proposed implementation returns only a status string).

**10. Resolution Evidence:** *(empty)*

---

### [OBS-001] No distributed tracing / metrics (OpenTelemetry absent)

- **Category:** Observability / Reliability
- **Severity:** P3 — Low
- **Status:** OPEN
- **Evidence Level:** E1 — confirmed absent from `server/package.json` dependency list
- **Confidence:** High
- **Affected Area:** Whole backend
- **Exact File:** `server/package.json`
- **Function / Component / Route / Query:** N/A — absence of a dependency, not a code location
- **Related Files:** `server/src/app.js` (has `pino-http` structured logging, confirmed present and correctly configured)
- **First Identified:** This session
- **Last Verified:** This session
- **Related Findings:** None

**1. Problem:** No OpenTelemetry SDK, metrics exporter, or correlation-ID propagation to client responses was found.

**2. Current Implementation:** `pino` + `pino-http` provide structured request logging; `errorHandler.js::describeForLog` correctly redacts Prisma errors to `{name, code, clientVersion}` only (good secret-scrubbing instinct, directly confirmed). This is solid logging but not tracing or metrics. `UNVERIFIED`: whether `pino-http`'s default request-ID generation is surfaced to the client as a response header (e.g. `X-Request-Id`) — not found in `app.js`, but `pino-http`'s internals were not inspected.

**3. Expected Engineering Standard:** Google SRE RED/USE metrics and OpenTelemetry instrumentation are expected for any service with a production-readiness bar.

**4. Impact:** Debugging a production incident (e.g., correlating a user's bug report to a specific request across logs) is harder without a request ID the client can report back.

**5. Root Cause:** Not yet implemented — reasonable for current project phase (no production deployment verified yet per `ARCHITECTURE.md`).

**6. Recommended Fix:** Add `genReqId` to the `pinoHttp` config and set it as an `X-Request-Id` response header; defer full OpenTelemetry/metrics instrumentation to the observability phase of the roadmap (§19 Phase 4).

**7. Acceptance Criteria:** Every response includes a unique `X-Request-Id` header that matches the ID in the corresponding log line.

**8. Verification Plan:** Integration test asserting the header is present and non-empty on any response.

**9. Dependencies and Risks:** None.

**10. Resolution Evidence:** *(empty)*

---

## 11. Frontend Remediation Register

### [FE-001] Admin user search fires a request per keystroke with no debounce or cancellation

- **Category:** Frontend / Performance / Race Safety
- **Severity:** P2 — Medium
- **Status:** OPEN
- **Evidence Level:** E1 — confirmed by direct read of the `useEffect` dependency array and `fetchUsers` body; no test exercises the race condition itself
- **Confidence:** High
- **Affected Area:** Admin → User Management search
- **Exact File:** `src/Admin/manageUser.jsx`
- **Function / Component / Route / Query:** `ManageUser` component, `useEffect(() => { ... }, [isBackendAvailable, searchTerm, currentPage])`
- **Related Files:** `src/services/apiClient.js::send` (confirmed to already pass through an arbitrary `signal` option to `fetch`, so no `apiClient.js` change is required for the fix)
- **First Identified:** This session (prior turn)
- **Last Verified:** This session
- **Related Findings:** None

**1. Problem:** Every keystroke in the search `TextField` triggers a full `apiRequest` call with no debounce delay and no `AbortController`, so a fast typist or fast paginator can have an older response resolve after a newer one and overwrite state with stale data.

**2. Current Implementation:** Confirmed directly — the `useEffect` has `searchTerm` as a dependency with no debounce timer, and `fetchUsers`'s `try/catch` has no cancellation logic.

**3. Expected Engineering Standard:** Laws of UX (response-time/feedback expectations) and standard React data-fetching practice both call for debounced search input plus request cancellation to guarantee state-update ordering matches request-initiation ordering, not response-arrival ordering.

**4. Impact:** User sees incorrect search results or pagination state in a race condition — a real, reproducible bug under realistic fast-typing conditions, not a theoretical one.

**5. Root Cause:** Missing debounce/cancellation pattern in the data-fetching `useEffect`.

**6. Recommended Fix:**
```jsx
useEffect(() => {
    if (!isBackendAvailable) { setLoading(false); return; }
    const controller = new AbortController();
    const timeoutId = setTimeout(async () => {
        try {
            setLoading(true); setError(null);
            const data = await apiRequest(
                `/api/users?search=${encodeURIComponent(searchTerm)}&page=${currentPage}&pageSize=${usersPerPage}`,
                { signal: controller.signal },
            );
            setUsers(data.users); setTotalUsers(data.total);
        } catch (err) {
            if (err.name !== "AbortError") setError(err.message || "Failed to fetch users");
        } finally { setLoading(false); }
    }, 300);
    return () => { clearTimeout(timeoutId); controller.abort(); };
}, [isBackendAvailable, searchTerm, currentPage]);
```

**7. Acceptance Criteria:** Typing 3 characters quickly results in exactly 1 network call after the debounce window; an aborted earlier request never updates component state (verifiable via a spy on `setUsers`).

**8. Verification Plan:** New Testing-Library test simulating rapid typing and asserting single-call + no-stale-update behavior.

**9. Dependencies and Risks:** None — purely additive change to one component.

**10. Resolution Evidence:** *(empty)*

---

## 12. Taste Skill and Impeccable Register

No actionable defect was substantiated in this category this session beyond what's already captured as `FE-001` (which is simultaneously a Taste/Impeccable violation — "respect user input cadence" and "state machine integrity under race" per the Impeccable framework). Positive findings (not defects, recorded for completeness): consistent semantic Tailwind token usage (`bg-sunken`, `text-muted`, `border-line`, `text-accent`) confirmed across `Profile.jsx`, `ManageUser.jsx`, `StudySpace.jsx`; `motion-reduce:animate-none` respected on both spinner instances found. **`UNVERIFIED`:** no systematic cross-viewport/cross-screen visual audit was performed — only the specific files read in this and prior sessions were checked. A full Taste/Impeccable pass requires opening every component in `src/components/ui/` and every page, which has not been done.

---

## 13. Product Functionality and UX Register

### [UX-001] Study Materials "not all PDFs showing" — re-investigated, no defect confirmed, status remains open pending user clarification

- **Category:** Product Functionality
- **Severity:** P3 — Low (downgraded from an assumed defect to an open question, per re-investigation)
- **Status:** OPEN — **not a confirmed defect; awaiting reporter clarification**
- **Evidence Level:** E3 — directly verified via file listing and content comparison across three independent locations
- **Confidence:** High (for what was checked), but the original symptom report could not be reproduced or explained
- **Affected Area:** Interview Academy → Study Materials tab
- **Exact File:** `src/data/interviews/studyMaterials.js`, `src/components/interview/InterviewStudyMaterials.jsx`, `public/interview-resources/*.pdf`
- **Function / Component / Route / Query:** `INTERVIEW_STUDY_MATERIALS` array; `InterviewStudyMaterials` component; `withBasePath()` helper
- **Related Files:** `dist/interview-resources/*.pdf`, `CodeNLearn.worktrees/continue-development-without-testing-for-nnow/public/interview-resources/*.pdf`, `vite.config.js`
- **First Identified:** Reported by the project owner in an earlier session of this same conversation
- **Last Verified:** **Re-investigated this session per the explicit instruction not to assume the earlier investigation established the cause.**
- **Related Findings:** None

**1. Problem (as reported):** "Not all PDFs are showing in study materials."

**2. Current Implementation — re-verified findings:**
- `src/data/interviews/studyMaterials.js` contains exactly **12** entries (`INTERVIEW_STUDY_MATERIALS` array), each with `id`, `batch`, `title`, `href`.
- `public/interview-resources/` contains exactly **12** PDF files, and every filename referenced in the 12 `href` values matches a real file on disk, byte-for-byte on the filename string (re-checked this session).
- `dist/interview-resources/` (the production build output) also contains exactly the same **12** files, each with non-zero size (ranging 30.67 KB–78.49 KB) — ruling out a stale/incomplete build as the cause.
- A parallel git worktree (`CodeNLearn.worktrees/continue-development-without-testing-for-nnow/public/interview-resources/`) was also checked and contains the identical 12 files — ruling out a worktree-divergence cause.
- `vite.config.js` has no custom `base` path configured, so `InterviewStudyMaterials.jsx::withBasePath()` resolves to the expected `/interview-resources/...` paths in both dev and production — ruling out a base-path misconfiguration as the cause.
- `server.src.schemas` — N/A, this is a static-asset feature with no backend involvement.

**3. Expected Engineering Standard:** A "study materials" list should render 1:1 with its backing data array, and its backing data array should register 1:1 with the physical assets on disk. **This standard is currently met** in every location checked.

**4. Impact:** Unknown — the originally reported symptom was never reproduced, explained, or further specified by the reporter (no filename, no screenshot, no reproduction steps were provided when asked).

**5. Root Cause:** **Could not be established.** Three independent register-vs-file comparisons found no discrepancy. Possible explanations not yet ruled out: (a) the reporter expected PDFs that don't exist yet (a content-authoring gap, not a code defect — would require specifying which additional day/batch PDFs are expected); (b) a transient browser caching issue on a specific client (not a code-level defect); (c) a rendering failure *after* a successful link click (the PDF loads in a new tab but fails to render — a different problem than "not showing in the list"); (d) the report refers to a different "study materials" surface entirely, not yet identified.

**6. Recommended Fix:** **No code fix is recommended until the symptom is reproduced.** Ask the reporter for: the exact filename(s) expected but missing, a screenshot of the Study Materials tab as currently rendered, and the browser/device used.

**7. Acceptance Criteria:** Either (a) a specific missing filename is identified and added to both the data array and `public/interview-resources/`, or (b) the report is reclassified as a non-defect (e.g., content-authoring request) once clarified.

**8. Verification Plan:** Once clarified, re-run the same three-location comparison performed in this entry.

**9. Dependencies and Risks:** None currently — no code change is pending.

**10. Resolution Evidence:** *(empty — status remains OPEN pending clarification, not resolved)*

---

## 14. Testing and QA Register

Primary finding `TEST-001` is in §5. Additional note: `server/tests/integration/auth.test.js` and `resources.test.js` were read in full this session and contain genuine adversarial assertions (token-family revocation on replay, identical-401 anti-enumeration, cross-user 404 on Study Space access, explicit `{role:"admin"}` privilege-escalation injection attempt rejected by schema validation). This is **E4-grade test authorship** for the backend — the strongest evidence tier in this tracker's own scale — and should be held up as the template for closing `TEST-001`'s frontend e2e gap.

---

## 15. CI/CD, DevOps, and Production Register

### [PROD-001] CI workflow contents not verified this session

- **Category:** DevOps / CI/CD
- **Severity:** P2 — Medium (severity of the verification gap)
- **Status:** OPEN
- **Evidence Level:** `UNVERIFIED`
- **Confidence:** N/A
- **Affected Area:** `.github/` workflows
- **Exact File:** `.github/` (directory confirmed to exist in repo listing; workflow YAML contents not opened)
- **Function / Component / Route / Query:** N/A
- **Related Files:** N/A
- **First Identified:** This session
- **Last Verified:** N/A
- **Related Findings:** `TEST-001` (CI is where the Postgres-backed suite and Playwright suite should run)

**1. Problem:** `ARCHITECTURE.md` states "PostgreSQL route tests have passed against a disposable test database" and "operational release gates remain pending," but whether this currently runs automatically in CI (vs. having been run manually once) has not been confirmed.

**2. Current Implementation:** `UNVERIFIED` — requires opening `.github/workflows/*.yml`.

**3. Expected Engineering Standard:** Twelve-Factor / DevSecOps practice requires the full test suite (including DB-backed integration tests) to run on every PR, not as a manual one-off.

**4. Impact:** If the Postgres suite is not actually wired into CI, regressions in the auth/RBAC logic verified by `auth.test.js`/`resources.test.js` could be merged without being caught.

**5. Root Cause:** `UNVERIFIED`.

**6. Recommended Fix:** Open and document `.github/workflows/*.yml`; if the Postgres-backed suite is not running there, wire it in with a disposable Postgres service container.

**7. Acceptance Criteria:** A documented CI workflow runs `npm test` (frontend), `npm test` (backend, against a service-container Postgres), and `npx playwright test` on every PR.

**8. Verification Plan:** Open the workflow files; trigger a PR and confirm all three suites actually execute and gate merge.

**9. Dependencies and Risks:** None to investigate; wiring in a DB service container if missing requires CI config changes and secrets (test-only credentials) management.

**10. Resolution Evidence:** *(empty)*

---

## 16. Architecture and Technical Debt Register

### [ARCH-001] Duplicated resubmit-after-rejection logic

- **Category:** Architecture / Maintainability
- **Severity:** P3 — Low
- **Status:** OPEN
- **Evidence Level:** E3 — the duplicated logic is each independently exercised by `resources.test.js` assertions (initial submit path and the `P2002`-race recovery path)
- **Confidence:** High
- **Affected Area:** Submission resubmission
- **Exact File:** `server/src/services/submissions.service.js`
- **Function / Component / Route / Query:** `submitSolution` — the "update existing submission" block (`status: {in:["pending","rejected"]}`, resetting `feedback`/`reviewedBy`/`reviewedAt`) is written twice: once in the main `existing` branch, once in the `catch (error) { if P2002 ... }` race-recovery branch
- **Related Files:** None
- **First Identified:** This session
- **Last Verified:** This session
- **Related Findings:** None

**1. Problem:** The exact same 6-field `updateMany` block appears twice in the same function — once for the normal "existing submission found" path, once for the "concurrent insert raced us" recovery path.

**2. Current Implementation:** Confirmed via direct read — both blocks are byte-for-byte identical except for which variable (`existing.id` vs `concurrent.id`) they reference.

**3. Expected Engineering Standard:** DRY principle — this should be a single private helper function called from both branches.

**4. Impact:** Low — purely a maintainability concern; a future change to the resubmission logic (e.g., adding a new resettable field) requires remembering to update it in two places, risking drift.

**5. Root Cause:** Organic growth — the race-recovery branch was likely added after the main path and copy-pasted rather than refactored.

**6. Recommended Fix:** Extract a private `resetToReview(tx, submissionId, submittedCode)` helper and call it from both branches.

**7. Acceptance Criteria:** Both call sites use the shared helper; existing `resources.test.js` resubmission assertions still pass unchanged.

**8. Verification Plan:** Run existing test suite after the refactor — no new test needed since behavior is unchanged.

**9. Dependencies and Risks:** None — pure refactor, no behavior change intended.

**10. Resolution Evidence:** *(empty)*

---

### [ARCH-002] No API versioning prefix

- **Category:** Architecture / API Design
- **Severity:** P3 — Low
- **Status:** OPEN
- **Evidence Level:** E1 — confirmed by reading the complete route-mount list in `app.js`
- **Confidence:** High
- **Affected Area:** All API routes
- **Exact File:** `server/src/app.js`
- **Function / Component / Route / Query:** All `app.use("/api/...", ...)` mounts
- **Related Files:** N/A
- **First Identified:** This session
- **Last Verified:** This session
- **Related Findings:** `PERF-001` (its recommended fix is a breaking response-shape change that this finding's absence makes harder to roll out safely)

**1. Problem:** No `/api/v1/` (or similar) versioning prefix exists on any route.

**2. Current Implementation:** Confirmed — all routes are mounted directly under `/api/*` with no version segment.

**3. Expected Engineering Standard:** REST API design practice recommends versioning from the start specifically to allow breaking changes (like `PERF-001`'s fix) to roll out without forcing all clients to update simultaneously.

**4. Impact:** Low today (no external API consumers exist yet beyond this project's own frontend), but any future breaking change has no safe migration path.

**5. Root Cause:** Not yet needed — single first-party frontend consumer currently.

**6. Recommended Fix:** Introduce `/api/v1/` before any external consumer exists; not urgent pre-launch given the current single-consumer topology.

**7. Acceptance Criteria:** N/A until prioritized.

**8. Verification Plan:** N/A

**9. Dependencies and Risks:** Low priority; revisit when `PERF-001` is scheduled, since that fix changes a response shape.

**10. Resolution Evidence:** *(empty)*

---

### [ARCH-003] Correction record — prior scorecard arithmetic error

- **Category:** Architecture / Process (meta-finding about audit quality itself)
- **Severity:** Informational (not a product defect — tracked per explicit instruction to correct and record prior scorecard errors)
- **Status:** VERIFIED (the correction itself, recorded below, is complete)
- **Evidence Level:** E2 — verified by direct arithmetic recomputation
- **Confidence:** High
- **Affected Area:** N/A — this tracker's own audit history
- **Exact File:** N/A — refers to a prior chat-session scorecard, not a repository file
- **Function / Component / Route / Query:** N/A
- **Related Files:** N/A
- **First Identified:** This session, per explicit instruction to "correct mathematical errors in any previous scorecards before referencing them"
- **Last Verified:** This session
- **Related Findings:** None

**1. Problem:** A prior chat-session scorecard presented a Frontend table whose nine row-level denominators (25, 25, 25, 20, 15, [unscored], 20, 15, 15) summed to **160**, while the table's header and final line claimed the subtotal was "out of 150" and normalized the achieved 123 points as `123/150 = 82/100`.

**2. Current Implementation (i.e., what the prior document actually said):** Verified by direct recomputation of the cited table: `25+25+25+20+15+20+15+15 = 160` (excluding the unscored Core Web Vitals row). The achieved-points sum was correctly `24+18+17+20+8+10+13+13 = 123`. The error was in the stated denominator (150 instead of the true 160), not in the achieved-points addition.

Similarly, the Backend table's eight row-level denominators (25, 25, 22, 18, 18, 15, 12, 13) summed to **148**, not the claimed 150. Achieved points `24+25+20+20+11+8+7+7+8 = 130` was correctly added, but normalized against the wrong denominator.

**3. Expected Engineering Standard:** A scorecard's stated total weight must equal the sum of its own row-level denominators; this is a basic internal-consistency check that should be verified before publishing any weighted score.

**4. Impact:** The previously reported normalized scores (Frontend 82/100, Backend 86.7/100) overstated both results. Corrected: **Frontend 123/160 = 76.9/100**, **Backend 130/148 = 87.8/100** (the backend correction is a small increase since 148 < 150; the frontend correction is a meaningful decrease since 160 > 150).

**5. Root Cause:** The scorecard's per-row point allocations were not re-summed against the declared category total before publishing.

**6. Recommended Fix (for future audits):** Before publishing any weighted scorecard, programmatically or manually sum all row-level denominators and confirm they equal the declared total before computing the normalized percentage.

**7. Acceptance Criteria:** This correction is recorded here; any future reference to "the Frontend/Backend score" in project discussion should cite the corrected figures (76.9/100 and 87.8/100), not the originals.

**8. Verification Plan:** Re-addition performed above; anyone can re-verify by re-summing the cited row values.

**9. Dependencies and Risks:** None.

**10. Resolution Evidence:** Correction completed and recorded in this entry, dated to this session. Status: `VERIFIED` (for the correction itself — the underlying engineering quality it measures is unchanged; this finding is about the measurement, not the product).

---

## 17. Dependency and Supply-Chain Register

See `SEC-001` (§5) — canonical entry. Historical references: `docs/quality/RISK_REGISTER.md` `RSK-01`, `docs/quality/TECHNICAL_DEBT.md` `TD-06` describe the same underlying issue and are left unmodified; `SEC-001` is the actionable tracking entry going forward.

---

## 18. Industry Standards Gap Register

| Standard | Expected Practice | Actual Implementation | Gap | Related IDs | Verification Status |
|---|---|---|---|---|---|
| OWASP ASVS 5.0 (V2 Auth) | Rate-limited, anti-enumeration auth | Generic 401 for wrong-password/unknown-email (E4-tested); auth limiter exists but per-process (`SEC-002`) | Partial — scaling gap only | `SEC-002` | E4 for the control itself; E1 for the scaling limitation |
| OWASP ASVS 5.0 (V8 Data Protection) | Allowlist serialization, no secret leakage | `serializers.js` confirmed allowlist-only; `auth.test.js` directly asserts no `password_hash`/`argon2` string ever appears in any response body | Met | None | E4 (adversarial string-search test) |
| OWASP API Security Top 10 (API1: BOLA) | Ownership-scoped resource access | `resources.test.js` directly tests cross-user Study Space access → 404 | Met for the routes tested | None | E4, but only for the specific routes exercised by that test file — not every route was adversarially tested this way |
| Google SRE (health checks) | Liveness/readiness probes | Absent | Full gap | `REL-002` | E1 |
| Twelve-Factor (Config) | Config in environment, fail-fast validation | `config/env.js` Zod schema, fails process boot on invalid config | Met | None | E1 (code-level; not tested against an actual malformed-env boot attempt in this session) |
| Twelve-Factor (Backing services) | Treat DB as attached resource via URL | `DATABASE_URL` env var | Met | None | E1 |
| WCAG 2.2 AA | Systematic accessibility compliance | Spot-checked ARIA attributes correct in files read; no automated axe-core scan found in devDependencies | Partial — no systematic audit | None new (tracked informally in §12) | `UNVERIFIED` beyond spot-checks |
| OpenTelemetry | Distributed tracing/metrics | Absent (structured logging only) | Full gap | `OBS-001` | E1 |
| REST API versioning | `/v1/` prefix or equivalent | Absent | Full gap | `ARCH-002` | E1 |

---

## 19. Remediation Roadmap

**Phase 0 — Critical/release-blocking:** None identified. No P0 exists in this tracker as of this audit.

**Phase 1 — High-priority backend/core defects:**
- `SEC-001` (dependency audit **complete and verified**; remaining work is remediation only: frontend `npm audit fix` is low-risk/ready now, server `zod` major-version migration needs a dedicated PR, server `prisma`-chain production-reachability needs direct re-verification against the real repo) — Effort: `TBD`
- `TEST-001` (expand Playwright e2e coverage to auth/admin/sync flows) — Effort: `TBD`

**Phase 2 — Database, performance, reliability, scaling:**
- `PERF-001`, `PERF-002` (bounded query + bulk update in `challenges.service.js`) — Effort: `TBD`
- `REL-002` (health/readiness endpoints) — Effort: `TBD`
- `SEC-002`/`REL-001` (distributed rate-limit store) — Effort: `TBD`
- `DB-001` (add genuine concurrency test for Study Space sync) — Effort: `TBD`

**Phase 3 — Frontend engineering, UX, accessibility, visual refinement:**
- `FE-001` (debounce + cancel admin search) — Effort: `TBD`
- Systematic WCAG 2.2 AA audit across all components (not yet started — no finding ID assigned, as no specific violation beyond spot-checks has been substantiated)

**Phase 4 — Testing, observability, CI/CD, operational maturity:**
- `PROD-001` (verify/wire CI workflows) — Effort: `TBD`
- `OBS-001` (request-ID propagation; defer full OpenTelemetry) — Effort: `TBD`

**Phase 5 — Architectural improvements, lower-priority debt:**
- `ARCH-001` (deduplicate resubmission logic) — Effort: `TBD`
- `ARCH-002` (API versioning, only once an external consumer exists) — Effort: `TBD`
- `SEC-004` (git history secret-leakage check) — Effort: `TBD`, low effort, should be done soon despite Phase 5 placement since it's a quick check
- `UX-001` (Study Materials clarification) — blocked on reporter input, not an effort estimate

No completion dates or effort estimates are given beyond `TBD`, per the governing instruction not to invent them.

---

## 20. Verification and Release-Gate Checklist

Before any production release, the following must be true (currently **none** are checked, since no remediation has been implemented as part of this audit):

- [ ] `SEC-001`: Frontend `npm audit fix` applied and verified (`axios`, `react-router-dom` → patched versions, full test suite green); server `zod` 3→4 migration complete and verified; server `prisma`-chain production-reachability re-confirmed directly against the real repository
- [ ] `SEC-004`: Git history checked for leaked secrets; rotated if found
- [ ] `REL-002`: `/health` and `/ready` endpoints exist and are probed by the deployment target
- [ ] `SEC-002`/`REL-001`: Rate limiting uses a distributed store if deploying >1 instance
- [ ] `PROD-001`: CI runs the full test suite (frontend unit, backend integration against Postgres, Playwright) on every PR
- [ ] `TEST-001`: At minimum, login/logout, admin review, and Study Space conflict flows have passing e2e specs
- [ ] `PERF-001`/`PERF-002`: Challenge listing is paginated and challenge deletion uses bulk update (if challenge volume is expected to grow)
- [ ] `UX-001`: Study Materials symptom clarified and either fixed or reclassified

---

## 21. Resolved Issues Archive

*(Empty. No finding in this tracker has been resolved as of this audit. Source code was not modified during this audit, per the governing task scope. Prior project-level resolved items remain documented in `docs/quality/KNOWN_ISSUES.md` and are not duplicated here.)*

---

## 22. Accepted Risks and Deferred Work

- **`SEC-003`** (no CSRF token beyond `SameSite=Strict`) is a candidate for formal `ACCEPTED_RISK` status given current route topology, pending explicit owner sign-off (not yet obtained — kept `OPEN` until that sign-off is recorded).

---

## 23. Audit History and Change Log

| Date (session-relative) | Action | Author/Agent | Notes |
|---|---|---|---|
| This session | Created this tracker | Claude (chat session, repository inspected via Filesystem MCP connector) | Initial population per the governing master prompt. Imported historical context from `SECURITY.md`, `ARCHITECTURE.md`, `docs/quality/KNOWN_ISSUES.md`, `RISK_REGISTER.md`, `TECHNICAL_DEBT.md` without duplicating their finding IDs. Re-investigated the Study Materials report (`UX-001`) from scratch rather than assuming the prior session's investigation was conclusive. Corrected prior scorecard arithmetic (`ARCH-003`). No source code was modified. |
| This session (follow-up) | Independently verified `SEC-001` | Claude (same conversation) | Copied both package manifests into an isolated sandbox (not the user's repository) and executed live `npm audit --json` / `npm audit --omit=dev --json` against both, with real `registry.npmjs.org` access. Frontend production-exposure count (1 moderate, 4 high, 1 critical) exactly corroborated the prior self-report. Server composition did not match the prior self-report and was flagged, not silently reconciled — the `prisma` devDependency chain's appearance in `--omit=dev` output needs direct re-verification against the real repository before being accepted as fact. `SEC-001` moved `OPEN` → `INVESTIGATING`, evidence `E0` → `E2`. No remediation (dependency upgrade) was performed — task scope was explicitly investigation-only. |

**For future sessions/agents:** search this file for an existing ID before creating a new one. Update `§4` (statistics) and `§19` (roadmap) whenever the register changes. Never change a `Status` to `VERIFIED` without filling in `10. Resolution Evidence` with the actual test run/commit that proves it.
