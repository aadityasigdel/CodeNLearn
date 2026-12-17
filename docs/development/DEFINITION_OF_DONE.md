# Definition of Done (DoD)

Criteria that must be satisfied before any batch, feature, or release is marked complete.

---

## 1. Batch / Pull Request Definition of Done

A work batch is **Done** only when:
1. **Scope Match:** Changes stay strictly within the authorized batch/issue; no unrelated refactors or unapproved package changes.
2. **Code Quality:** Follows [CODE_STANDARDS.md](CODE_STANDARDS.md); zero secrets, zero `alert()`/`reload()` hacks, exact case-matched asset imports.
3. **ESLint Clean:** `npm run lint` executed after final edit with **0 errors**.
4. **Build Clean:** `npm run build` executed after final edit with **0 errors**.
5. **Tests Passing:** `npm test` executed after final edit with **100% passing assertions** (for B3+ and all subsequent phases; new/changed logic includes tests).
6. **Standalone Safety:** Verified in `npm run preview` (or automated test) that affected routes work without a running backend.
7. **Documentation Updated:** [MEMORY.md](../../MEMORY.md), [CHANGELOG.md](../../CHANGELOG.md), and [KNOWN_ISSUES.md](../quality/KNOWN_ISSUES.md) reflect any state or defect changes.
8. **Evidence Reported:** Report lists exact modified files, verbatim commands run, and any remaining unverified items or risks.

---

## 2. Release R1 Completion Criteria

Release R1 is complete only when all items in the R1 blueprint pass:
- Clean Git state on `feat/r1-foundation` (`master` untouched, `backup/legacy-ec18826` verified).
- `npm ci` succeeds deterministically.
- `npm run lint`, `npm test`, and `npm run build` all pass.
- All supported routes smoke-tested without a backend.
- Root and supporting documentation updated and audited.
- R1 change report delivered with file-level details.
