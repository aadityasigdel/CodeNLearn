# Git Workflow & Recovery Policy

Defines Git branching, checkpointing, commit standards, and rollback rules for **Code N Learn**.

---

## 1. Branch Protection & Baseline Safety

- **`master` Branch (`ec18826`):** Treated as the **protected legacy baseline**. Do not commit directly to `master` during modernization.
- **Recovery Tag:** Before B1a begins (once authorized), create a local checkpoint tag verified at `ec18826`:
  - `git tag backup/legacy-ec18826 ec18826`
  - `git rev-parse backup/legacy-ec18826` (verify exact commit hash; note that local Git tags are convenience checkpoints, not cryptographically immutable against manual deletion, so leave `master` untouched and configure a remote backup when approved).
- **Working Branch:** Create `feat/r1-foundation` from `ec18826` for R1 batches (`B1a`–`B4`), or scoped `feat/<topic>` / `fix/<topic>` branches in later phases.

---

## 2. Sibling Recovery Directories Policy

- `D:\drive\OneDrive\Desktop\CourseWork\Syp\Code And Learn` (branch `main` at `ec18826` + 27 uncommitted modified files) and `BackEndCodeNLearn` are **read-only external references**.
- Never commit, stage, reset, or modify files inside either sibling directory.
- Never copy/cherry-pick files from `Code And Learn` into `CodeNLearn` without an explicit reconciliation review and owner approval.

---

## 3. Commit & Rollback Rules

- **Conventional Commits:** `<type>(<scope>): <imperative summary>` (see [CONTRIBUTING.md](../../CONTRIBUTING.md)).
- **One Batch / Concern per Commit:** Do not mix asset fixes, route fixes, and refactors into a single commit.
- **Safe Rollback:**
  - Single batch rollback: `git revert <commit-sha>` (non-destructive).
  - Full return to baseline: `git checkout master`.
- **Prohibited Git Operations (Unless Explicitly Approved):** `git push --force`, `git reset --hard`, `git rebase` on shared branches, `git branch -D`, `git tag -d`, `git remote add/set-url`, or committing/pushing autonomously.
