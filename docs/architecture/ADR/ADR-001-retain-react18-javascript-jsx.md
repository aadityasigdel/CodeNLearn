# ADR-001: Retain React 18, Vite 5, Tailwind CSS 3, and JavaScript/JSX

- **ADR Number:** ADR-001
- **Title:** Retain React 18 and JavaScript/JSX Application Stack
- **Status:** Accepted
- **Date:** 2026-12-01

## Context
Code N Learn (`package.json`) is built on React `^18.3.1`, Vite `^5.4.1`, Tailwind CSS `^3.4.13`, and `react-router-dom` `^7.4.0` using plain JavaScript and JSX (`.js`/`.jsx`). Meanwhile, the product roadmap includes future TypeScript support inside the browser Coding Practice feature.

## Problem
Should modernization convert the React application itself to TypeScript and/or upgrade major framework versions (React 19, Tailwind 4, Vite 6+) immediately, or preserve the existing JavaScript/JSX stack?

## Decision Drivers
- Minimize stabilization churn during Release R1.
- Keep onboarding and AI-assisted edits predictable across the existing 29 JSX files (`41` files total in `src/`).
- Distinguish **application implementation language** (JS/JSX) from **Coding Practice target language** (JS, Python, then TypeScript).
- Avoid unapproved major dependency upgrades before baseline lint/build/tests work.

## Considered Options
1. **Retain React 18 + Vite 5 + Tailwind 3 + JavaScript/JSX (Accepted):** Stabilize existing files directly; use JSDoc/runtime schema validation where helpful.
2. **Full TypeScript Migration of `src/`:** Convert all `.jsx` files to `.tsx`, add `tsconfig.json` and strict type-checking.
3. **Framework Rewrite / Major Upgrades (React 19, Next.js, Tailwind 4):** Rebuild on newer major versions immediately.

## Trade-Offs & Consequences
- **Advantages:** Zero migration overhead; directly leverages existing `@vitejs/plugin-react`, ESLint 9 config, and Tailwind 3 setup; keeps R1 focused on real bugs and test coverage.
- **Disadvantages:** Lacks compile-time type safety across `src/`, increasing reliance on runtime schema validators, ESLint, and Vitest unit tests.
- **Migration Implication:** TypeScript can still be supported as a **practice language** in Phase 4C via browser transpilation without migrating `src/` to `.tsx`.

## Security Implications
Neutral. Staying on stable React 18 avoids untested breaking changes while keeping JSX auto-escaping intact.

## References
- [React 18 Official Docs](https://react.dev/) (checked `2026-12-01`)
- [Vite Official Docs](https://vite.dev/guide/) (checked `2026-12-01`)
- [React Router v7 Declarative Routing](https://reactrouter.com/start/library/routing) (checked `2026-12-01`)
