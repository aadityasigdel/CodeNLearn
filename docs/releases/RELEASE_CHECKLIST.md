# Release Checklist

Pre-release verification gate before tagging or deploying any release (`R1` onward).

---

## 1. Repository & Dependency Checks
- [ ] Active working branch is clean (`git status` empty) and `master` / backup tags remain intact.
- [ ] Zero temporary build/config artifacts or unapproved lockfile changes.
- [ ] `npm ci` completes cleanly on a fresh environment.
- [ ] `npm audit` reviewed; zero unmitigated high/critical production vulnerabilities.
- [ ] Zero secrets, credentials, or internal paths in source, `.env.example`, or docs (`SEC-001`).

## 2. Automated Quality Gates
- [ ] `npm run lint` passes with **0 errors**.
- [ ] `npm test` passes **100%** (unit, component, schema validation, and storage migration tests).
- [ ] `npm run build` succeeds with zero broken asset/case-sensitivity warnings.

## 3. Runtime Smoke & Accessibility Checks (`npm run preview`)
- [ ] Application starts and navigates cleanly with **no backend running** (`VITE_API_URL` unset).
- [ ] Every public, Python, Practice, Interview, Study Space, deferred-feature, and 404 route renders cleanly.
- [ ] Browser console and Network tab show zero uncaught exceptions and zero 404 asset requests.
- [ ] Keyboard-only navigation (`Tab`, `Enter`, `Escape`) and `375px` mobile viewport tested.
- [ ] *(Phase 4+)* Infinite loop timeout, manual Cancel, and output truncation verified in JS/Python workers.

## 4. Documentation & Changelog
- [ ] [CHANGELOG.md](../../CHANGELOG.md) updated with exact release date and verified changes.
- [ ] [MEMORY.md](../../MEMORY.md) and [KNOWN_ISSUES.md](../quality/KNOWN_ISSUES.md) updated.
- [ ] Release tag & change report approved by project owner.
