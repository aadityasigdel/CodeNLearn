# ADR-008: Package Manager Policy

- **ADR Number:** ADR-008
- **Title:** Standardize on `npm` (`package-lock.json`) and Deprecate `yarn.lock` Upon Approval
- **Status:** Accepted
- **Date:** 2026-12-01

## Context
The repository tracks both `package-lock.json` (200 KB, npm `lockfileVersion: 3`) and `yarn.lock` (122 KB) since `dadb4e2` (`first commit`), both updated in `ec18826` (`last version`). Global tools on the host include `npm 11.6.2` and `yarn 1.22.22`. Currently `node_modules/` does not exist in `CodeNLearn`.

## Problem
Maintaining two lockfiles risks silent version divergence whenever contributors or CI run `npm` versus `yarn`.

## Decision Drivers
- Single deterministic dependency graph (`npm ci`).
- Consistency with sibling `BackEndCodeNLearn` (which uses `package-lock.json` only).
- Governance rule: **Do not delete either lockfile without explicit owner approval.**

## Considered Options
1. **Standardize on `npm` (`package-lock.json`) and remove `yarn.lock` in Batch B1c (Accepted):** Run `npm ci` for baseline verification first, then explicitly `git rm yarn.lock` once B1c is authorized.
2. **Standardize on `yarn` (`yarn.lock`) and remove `package-lock.json`:** Requires Yarn across all CI/developer workflows.
3. **Keep Both Lockfiles:** High risk of lockfile drift.

## Trade-Offs & Consequences
- **Advantages:** Deterministic `npm ci` installs; standard Node toolchain with zero extra global package-manager requirement.
- **Disadvantages:** Requires explicit approval before removing `yarn.lock`; until removed, contributors must run `npm` only and never run `yarn` against the repo.

## Security Implications
Single-lockfile deterministic installs (`npm ci`) pair cleanly with `npm audit` and prevent unreviewed transitive package drift.

## References
- `package.json`, `package-lock.json`, `yarn.lock` in repository root
- [docs/audits/LEGACY_AUDIT.md](../../audits/LEGACY_AUDIT.md)
