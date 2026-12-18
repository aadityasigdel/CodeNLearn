# R3 Real-Browser Worker Gates Design

## Intent

Close the R3 release-gate gaps for real browser execution by verifying JavaScript, Python, and TypeScript challenge runners, cancellation, timeout behavior, visible-test accuracy, output limits, and opaque-worker isolation.

## Goals

- Add Playwright-based browser verification for the `/practice` route.
- Verify JavaScript passes/fails visible tests and reports the expected-versus-actual result.
- Verify Python and TypeScript successful and failing visible-test execution in real browser workers.
- Verify Cancel and timeout terminate active work and return to the idle UI.
- Verify output is truncated and that the sandboxed runner cannot reach app/API origins.
- Record exact browser evidence and any remaining environment or runtime limits.

## Non-Goals

- No server-side grading or tamper-proof security claims.
- No redesign of the Coding Practice UI.
- No package upgrades or audit-fix operations.
- No dependency removal or lockfile policy change.
- No deployment, commit, push, or Git history change until separately authorized.

## Approaches

1. **Playwright automated gate**: Add `@playwright/test`, run Chromium against Vite preview, and use focused `/practice` scenarios. This is selected because it provides repeatable real-worker evidence.
2. **Manual browser checklist**: Exercise Chromium/Firefox/Safari manually without automation. Rejected for this batch because repeatable evidence and CI-compatible checks are easier to maintain with Playwright.
3. **Vitest-only expansion**: Extend fake-worker unit tests. Rejected because it cannot verify WebAssembly loading, browser worker isolation, CSP, or real UI timing.

## Implementation Shape

- Add one Playwright configuration and one focused R3 browser spec.
- Reuse existing challenge data and starter code.
- Replace or extend only the smallest test-support code needed to make browser runs deterministic.
- Keep Playwright and browser binaries scoped to development dependencies and test tooling.
- Run existing Vitest, lint, content validation, and build gates alongside the focused browser gate.

## Constraints and Security Boundaries

- User code remains browser-inspectable and is never described as authoritative grading.
- Worker isolation is measured against the sandbox/CSP contract, not OS-container isolation.
- Python and TypeScript runtime downloads may require network access from the browser.
- Browser evidence must report browser version, route, and each scenario's observed result.
