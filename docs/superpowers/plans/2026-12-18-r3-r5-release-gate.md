# R3–R5 Release-Gate Verification Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce exact verification evidence for the R3 Coding Practice, R4 Interview Academy, and R5 Advanced Learning release gates.

**Architecture:** Use the existing npm, Vitest, content-validator, Vite preview, and focused test suites; classify failures against the roadmap instead of changing implementation during the gate.

**Tech Stack:** React 18, JavaScript/JSX, Vite 5, Vitest/RTL, existing Web Worker runners, static preview server.

**Spec:** [R3–R5 release-gate design](../specs/2026-12-18-r3-r5-release-gate-design.md)

## Global Constraints

- Keep application source in JavaScript/JSX; do not migrate to TypeScript.
- Restore dependencies only with `npm ci` when `node_modules` is absent; do not install new packages, upgrade/remove dependencies, or audit-fix dependencies.
- Do not change package manifests or either lockfile.
- Do not commit, push, deploy, or alter Git history without explicit authorization.
- Do not modify source or sibling recovery directories unless a later explicitly approved repair batch follows this gate.
- Report only commands actually executed and their observed results.

## Review Focus

- Worker termination: infinite loops must terminate within the configured timeout without freezing the UI.
- Manual cancellation: active runs must leave the runner idle and terminated.
- Output flooding: excessive stdout/stderr must be bounded.
- Interview completeness: all nine tracks must pass schema and required-content validation.
- Recall/mock boundaries: SRS ordering and mock timeout/history/count behavior must remain deterministic.

---

### Task 1: Baseline repository and quality gates

- [ ] Confirm the isolated verification worktree is clean and on `r3-r5-release-gate-verification`; confirm `main` remains unchanged.
- [ ] Restore dependencies with `npm ci` if `node_modules` is absent.
- [ ] Run `npm run lint`; record the exit status and warnings.
- [ ] Run `npm test`; record test files and test counts.
- [ ] Run `npm run validate:content`; record each content group summary.
- [ ] Run `npm run build`; record compilation and warnings.
- [ ] Stop after any baseline failure and report exact evidence.

### Task 2: Coding Practice release gate (R3)

- [ ] Run isolated worker, JavaScript, Python, TypeScript, harness, and coding-practice tests.
- [ ] Record timeout, cancellation, output bounds, syntax/runtime, and visible-test coverage.
- [ ] Report untested real-browser and cross-language accuracy scenarios as gaps.

### Task 3: Interview Academy release gate (R4)

- [ ] Run interview validator, Interview UI, study-material, and insight tests.
- [ ] Run content validation and confirm all nine tracks.
- [ ] Report accessibility and editorial review gaps.

### Task 4: Advanced Learning release gate (R5)

- [ ] Run learning journey, topic links, learning academy, storage, and Study Space tests.
- [ ] Verify SRS, migration, mock-history, and persistence coverage.
- [ ] Report mock timeout, history-bound, and latency gaps.

### Task 5: Standalone preview smoke check

- [ ] Run route tests.
- [ ] Start the preview with `VITE_API_URL` empty.
- [ ] Probe `/`, `/practice`, `/interview`, `/study`, and built assets.
- [ ] Stop the preview and report any missing-asset fallback behavior.

### Task 6: Release-gate report

- [ ] Aggregate exact evidence from Tasks 1–5.
- [ ] Classify R3, R4, R5, and overall status.
- [ ] Record blockers and remaining manual/automated gates.
- [ ] Do not update MEMORY, changelog, or known issues unless separately authorized.
