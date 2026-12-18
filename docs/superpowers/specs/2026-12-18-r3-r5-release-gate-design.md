# R3–R5 Release-Gate Verification Design

## Intent

Verify that the existing R3 Coding Practice, R4 Interview Academy, and R5 Advanced Learning implementations satisfy their documented automated release gates before any release declaration.

## Goals

- Execute the repository's existing lint, test, content-validation, and build gates.
- Verify coding-worker timeout/cancel behavior, interview track completeness, and R5 search/review/mock behavior through existing tests.
- Smoke-test the affected standalone routes through a production preview.
- Record exact pass/fail evidence and any remaining release risks.

## Non-Goals

- No new feature implementation.
- No deployment or release tagging.
- No dependency package changes, upgrades, audit remediation, lockfile changes, or package-manager changes. An `npm ci` restore is permitted if the isolated worktree lacks dependencies.
- No Git commit, push, rebase, or history rewrite.
- No changes to sibling recovery directories or secrets.

## Approaches

1. **Full release gate**: Run lint, tests, content validation/build, preview smoke checks, and focused R3–R5 verification. This is the selected approach because the roadmap requires measurable evidence for each release.
2. **Code-only spot check**: Inspect tests and source without running the app. Rejected because it cannot verify the built or runtime behavior.
3. **Immediate feature fixes**: Repair every discovered issue during verification. Rejected as out of scope until failures are classified and the affected repairs receive separate authorization.

## Verification Boundaries

- R3: JavaScript, Python, and TypeScript runner suites; cancellation, timeout, output limits, and isolated-worker tests.
- R4: All nine interview tracks, track filtering/detail, assessments, study materials, and build-time content validation.
- R5: Search, learning insights, spaced recall, mock history/timing, and Study Space migration/persistence behavior.
- Standalone mode: Preview the application with no backend and confirm public/local routes render without uncaught route failures.

## Stop and Escalate Conditions

Stop verification and report the exact failure if a command fails after the final edit, a required route cannot load, content validation rejects existing content, or evidence shows an unmitigated release-gate defect. Any repair is a follow-up batch requiring new approval.
