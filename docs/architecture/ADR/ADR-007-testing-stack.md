# ADR-007: Testing Stack (Vitest, React Testing Library, and Playwright)

- **ADR Number:** ADR-007
- **Title:** Standardize on Vitest + React Testing Library (R1) and Playwright (Phase 3+)
- **Status:** Accepted
- **Date:** 2026-12-01

## Context
The `ec18826` baseline has zero automated tests and no test runner in `package.json`. Release R1 requires establishing repeatable test coverage (`R1.4`).

## Problem
Which testing frameworks best fit a React 18 + Vite 5 + Tailwind CSS SPA with future Web Worker code execution?

## Decision Drivers
- Native compatibility with Vite 5 configuration (`vite.config.js`).
- User-centric DOM testing without brittle implementation-detail assertions.
- Real-browser coverage later for Web Workers, Pyodide, keyboard accessibility, and local storage persistence.

## Considered Options
1. **Vitest + React Testing Library + `@testing-library/user-event` (R1) + Playwright (Phase 3+) (Accepted):** Fast `jsdom` unit/component suite in R1, expanding to real Chromium/Firefox/WebKit E2E tests via Playwright `webServer`.
2. **Jest + Babel:** Duplicates bundler config alongside Vite ESM.
3. **Vitest Browser Mode Only from Day 1:** Heavier initial setup before basic R1 unit tests exist.

## Trade-Offs & Consequences
- **Advantages:** Vitest shares Vite's ESM/transform pipeline; `user-event` simulates realistic pointer/keyboard sequences; Playwright validates real Web Workers and Vite production previews.
- **Disadvantages:** `jsdom` does not execute true layout geometry or full Pyodide Wasm workers—covered later by Playwright E2E tests.

## Security Implications
Enables automated regression tests for JSON import validation, XSS escaping, and worker timeout/flood controls.

## References
- [Vitest Official Documentation](https://vitest.dev/guide/) (checked `2026-12-01`)
- [Testing Library `user-event` Docs](https://testing-library.com/docs/ecosystem-user-event/) (checked `2026-12-01`)
- [Playwright `webServer` Docs](https://playwright.dev/docs/test-webserver) (checked `2026-12-01`)
