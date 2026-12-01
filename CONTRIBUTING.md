# CONTRIBUTING.md — Contribution & Review Guidelines

Thank you for contributing to the modernization of **Code N Learn**. All contributions follow a disciplined, batch-gated engineering workflow designed for both human maintainers and AI coding agents.

---

## 1. Before You Start

1. Read [README.md](README.md), [MEMORY.md](MEMORY.md), [ROADMAP.md](ROADMAP.md), and [AGENTS.md](AGENTS.md).
2. Confirm your work belongs to an **authorized phase or batch** in [ROADMAP.md](ROADMAP.md). Do not implement unapproved future phases or rewrite unrelated modules.
3. Review [docs/development/CODE_STANDARDS.md](docs/development/CODE_STANDARDS.md) and [docs/development/DEFINITION_OF_DONE.md](docs/development/DEFINITION_OF_DONE.md).

---

## 2. Branching & Git Workflow

See [docs/development/GIT_WORKFLOW.md](docs/development/GIT_WORKFLOW.md) for full rules:

- **`master` is protected:** Keep `master` untouched at the legacy baseline (`ec18826`) until R1 release approval.
- **Work on scoped branches:** e.g. `feat/r1-foundation`, `fix/b1a-syntax`, `docs/phase-0-governance`.
- **Never** rewrite history (`git reset --hard`, `git push --force`) or delete backup tags without explicit owner approval.
- **Never** touch sibling recovery folders (`CourseWork\Syp\Code And Learn` or `BackEndCodeNLearn`).

---

## 3. Conventional Commit Format

Use [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(<scope>): <imperative short summary>
```

Allowed types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `build`, `ci`, `style`.  
Examples:
- `fix(admin): remove orphaned JSX brace in ChallangesAd`
- `fix(assets): use ES module imports for Navigation and auth backgrounds`
- `test(python): add Vitest coverage for PyLesson1Quiz scoring`
- `docs(adr): record package manager policy in ADR-008`

---

## 4. Pull Request & Code Review Expectations

Every PR or batch submission must include:
1. **Scope Summary:** Which batch/requirement IDs (`PR-*`, `FR-*`, `TD-*`) are addressed.
2. **Exact File List:** Only files strictly needed for the batch.
3. **Verification Evidence:** Verbatim results of `npm run lint`, `npm test`, and `npm run build` (or explicit note if an environment limitation prevented execution).
4. **Risk & Rollback Notes:** Remaining risks and how the change can be cleanly reverted.

---

## 5. Documentation & Testing Expectations

- Update [MEMORY.md](MEMORY.md) and [CHANGELOG.md](CHANGELOG.md) when completing a milestone or release.
- Update [docs/quality/KNOWN_ISSUES.md](docs/quality/KNOWN_ISSUES.md) when fixing or discovering defects.
- Add or update unit/component tests for every behavioral change (once Vitest is active in R1/B3).
- Keep application source in **JavaScript/JSX** ([ADR-001](docs/architecture/ADR/ADR-001-retain-react18-javascript-jsx.md)).

---

## 6. Prohibited Practices

- Committing secrets, `.env` files, API keys, or credentials from recovered files.
- Bypassing ESLint rules with blanket disables instead of fixing root causes.
- Mixing unrequested dependency upgrades or wide refactors into bug-fix commits.
- Claiming tests or builds passed without executing them after the final edit.
