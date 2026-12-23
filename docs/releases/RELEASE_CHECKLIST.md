# Release Checklist

Pre-release verification gate before tagging or deploying any release (`R1` onward).

---

## 1. Repository & Dependency Checks
- [ ] Active working branch is clean (`git status` empty) and `master` / backup tags remain intact.
- [ ] Zero temporary build/config artifacts or unapproved lockfile changes.
- [ ] `npm ci` completes cleanly on a fresh environment.
- [x] Frontend `npm audit --omit=dev` is clean. Server Prisma-toolchain findings remain explicitly deferred; see `SECURITY.md` and the engineering tracker.
- [ ] Zero secrets, credentials, or internal paths in source, `.env.example`, or docs (`SEC-001`).

## 2. Automated Quality Gates
- [x] `npm run lint` passes with **0 errors**.
- [x] `npm test` passes **100%** (23 files / 134 tests in the current suite).
- [x] `npm run build -- --base "/CodeNLearn/"` succeeds and produces the SPA artifact.

## 3. Runtime Smoke & Accessibility Checks (`npm run preview`)
- [ ] Application starts and navigates cleanly with **no backend running** (`VITE_API_URL` unset).
- [ ] Every public, Python, Practice, Interview, Study Space, deferred-feature, and 404 route renders cleanly.
- [ ] Browser console and Network tab show zero uncaught exceptions and zero 404 asset requests.
- [ ] Keyboard-only navigation (`Tab`, `Enter`, `Escape`) and `375px` mobile viewport tested.
- [x] *(Phase 4+)* Infinite loop timeout, manual Cancel, output truncation, and sandbox isolation verified in Chromium.

## 4. Documentation & Changelog
- [ ] [CHANGELOG.md](../../CHANGELOG.md) updated with exact release date and verified changes.
- [ ] [MEMORY.md](../../MEMORY.md) and [KNOWN_ISSUES.md](../quality/KNOWN_ISSUES.md) updated.
- [ ] Release tag & change report approved by project owner.

## 5. External Gates Still Required

- [x] Run the backend integration suite against the approved local disposable `codenlearn_test` database (`9` files / `96` tests passed) and confirm the merged PR backend CI job passed.
- [x] Verify the GitHub Pages deployment workflow completes successfully on the remote repository (Actions run #13; build, backend, browser, and deploy passed).
- [ ] Verify deployment-provider retention, encryption, and privacy controls before enabling backend production use.
- [ ] Obtain owner decision on deferred Prisma audit findings and signup password policy.
