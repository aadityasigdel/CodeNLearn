# R3 Real-Browser Worker Gates Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add repeatable Playwright browser coverage that closes R3 real-worker, timeout, cancellation, output-limit, and isolation gaps.

**Architecture:** Configure `@playwright/test` against Vite preview, add focused `/practice` end-to-end scenarios using real runner adapters, and keep unit/Vitest coverage as the fast fallback.

**Tech Stack:** React 18, Vite 5, Playwright, JavaScript/JSX, Chromium, existing opaque-origin sandbox workers.

**Spec:** [R3 real-browser gates design](../specs/2026-12-18-r3-real-browser-gates-design.md)

## Global Constraints

- Keep application source in JavaScript/JSX.
- Add only `@playwright/test` as a development dependency; do not add, upgrade, or remove other packages.
- Do not alter existing runner semantics without a failing browser test.
- Do not claim browser code as secure or server-authoritative grading.
- Preserve sandbox CSP and `sandbox="allow-scripts"` without `allow-same-origin`.
- Run focused browser tests and the existing npm quality gates after final edits.

## Review Focus

- Infinite JavaScript loop: worker termination must return `Timed out` within 3 seconds and the Run button must become available again.
- Manual cancellation: active JavaScript, Python, or TypeScript work must stop and show `Cancelled` without persisting a coding attempt.
- Visible-test accuracy: passing reference solutions and failing wrong solutions must yield matching pass/fail counts and expected-versus-actual text.
- Output flooding: excessive stdout/print output must be truncated and reported rather than freezing the UI.
- Sandbox isolation: learner code must not reach the app/API origin or read app origin storage.

---

### Task 1: Add Playwright tooling

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Create: `playwright.config.js`
- Modify: `.gitignore` if test artifacts are not already ignored
- Test: `tests/r3/*.spec.js`

- [x] **Step 1:** Add Playwright only as a dev dependency.

Run: `npm install --save-dev @playwright/test`
Expected: exit 0; `package.json` and `package-lock.json` change only to add Playwright tooling.

- [x] **Step 2:** Install the Chromium browser binary if it is not already available.

Run: `npx playwright install chromium`
Expected: exit 0 and Playwright reports Chromium is installed.

- [x] **Step 3:** Add `playwright.config.js` with Chromium, base URL `http://127.0.0.1:4173`, Vite preview webServer, and test directory `tests/r3`.

- [x] **Step 4:** Add Playwright output folders to `.gitignore` if needed.

Run: `npx playwright test --list`
Expected: exit 0 and list R3 specs without launching the browser.

### Task 2: JavaScript real-browser gate

**Files:**
- Create: `tests/r3/coding-practice.spec.js`
- Test: `tests/r3/coding-practice.spec.js`

- [x] **Step 1:** Add failing browser tests for JavaScript pass, fail, timeout, cancel, and output truncation.

Use the reference solution for an initial passing scenario and a wrong solution for a failing scenario. Assert the page shows `All tests passed` or `Some tests failed`, exact expected-versus-actual text, and a re-enabled Run button.

- [x] **Step 2:** Run the JavaScript scenarios to confirm the initial browser result.

Run: `npx playwright test tests/r3/coding-practice.spec.js --project=chromium --grep "JavaScript"`
Expected: pass or produce a focused implementation defect report; do not weaken assertions to fit runner behavior.

- [x] **Step 3:** Fix only concrete runner/UI defects surfaced by the failing JavaScript scenarios.

- [x] **Step 4:** Re-run the JavaScript scenarios.

Run: `npx playwright test tests/r3/coding-practice.spec.js --project=chromium --grep "JavaScript"`
Expected: exit 0 with all JavaScript browser scenarios passing.

### Task 3: Python real-browser gate

**Files:**
- Modify: `tests/r3/coding-practice.spec.js`
- Test: `tests/r3/coding-practice.spec.js`

- [x] **Step 1:** Add failing browser tests for Python pass/fail, runtime syntax error, cancel, and timeout.

Assert loading text, `All tests passed`, `Error`, `Cancelled`, or `Timed out`, depending on the scenario.

- [x] **Step 2:** Run the Python scenarios.

Run: `npx playwright test tests/r3/coding-practice.spec.js --project=chromium --grep "Python"`
Expected: pass or identify network/runtime defects with exact browser console and result evidence.

- [x] **Step 3:** Fix only concrete Python runner/UI defects surfaced by the browser.

- [x] **Step 4:** Re-run the Python scenarios.

Run: `npx playwright test tests/r3/coding-practice.spec.js --project=chromium --grep "Python"`
Expected: exit 0.

### Task 4: TypeScript real-browser gate

**Files:**
- Modify: `tests/r3/coding-practice.spec.js`
- Test: `tests/r3/coding-practice.spec.js`

- [x] **Step 1:** Add failing browser tests for TypeScript pass/fail, syntax diagnostics, cancel during compiler loading, and timeout/delegated execution.

- [x] **Step 2:** Run the TypeScript scenarios.

Run: `npx playwright test tests/r3/coding-practice.spec.js --project=chromium --grep "TypeScript"`
Expected: pass or report exact CDN/compiler or runner defects.

- [x] **Step 3:** Fix only concrete TypeScript runner/UI defects surfaced by the browser.

- [x] **Step 4:** Re-run the TypeScript scenarios.

Run: `npx playwright test tests/r3/coding-practice.spec.js --project=chromium --grep "TypeScript"`
Expected: exit 0.

### Task 5: Isolation and full R3 gate

**Files:**
- Modify: `tests/r3/coding-practice.spec.js`
- Test: `tests/r3/coding-practice.spec.js`

- [x] **Step 1:** Add sandbox isolation and network assertions that learner JS attempts to fetch the app origin and write app-origin storage.

Expected: the worker receives no app origin access and `localStorage`/`sessionStorage` access fails or does not affect the app origin.

- [x] **Step 2:** Run the full R3 browser spec.

Run: `npx playwright test tests/r3/coding-practice.spec.js --project=chromium`
Expected: exit 0; report browser version and scenario duration.

- [x] **Step 3:** Run quality gates.

Run: `npm run lint; npm test; npm run validate:content; npm run build`
Expected: lint 0 errors (warnings may be reported), tests pass, content validation pass, build pass.

- [x] **Step 4:** Update the R3 release verification report only if the browser evidence is complete.

Change: `docs/r3-r5-release-verification.md`
Expected: R3 status becomes pass or remains blocked with only the explicitly observed remaining gaps.
