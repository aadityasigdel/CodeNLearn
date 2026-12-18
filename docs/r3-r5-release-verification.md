# R3-R5 Release-Gate Verification Report

**Verification date:** 2026-12-18
**Worktree:** `C:\Users\acer\.copilot\session-state\d0ee41fa-092d-43d1-8b17-4e86faa0c495\r3-r5-release-gate-verification`
**Branch:** `r3-r5-release-gate-verification`
**HEAD:** `b5bde5fae5c5427b3620660449baef412a72fa1c`
**Task 5 follow-up:** 2026-12-18, worktree branch `r3-real-browser-gates`; current R3 evidence below supersedes the earlier blocked disposition.

## Executive status

| Gate | Status | Basis |
|---|---|---|
| R3 — Coding Practice | **PASS** | Full Chromium browser spec and all four repository quality gates pass; browser evidence now covers language execution, isolation, timeout/cancel, and visible-test outcomes. |
| R4 — Interview Academy | **BLOCKED** | Automated track, persistence, and study-material tests pass, but the required editorial-quality review and comprehensive accessibility/manual-browser evidence are absent. |
| R5 — Advanced Learning | **BLOCKED** | Focused search, recall, migration, persistence, and study-space tests pass, but mock timeout behavior and required component/performance evidence are absent. |
| **Overall R3-R5 release** | **BLOCKED** | R4 editorial/accessibility gates and R5 performance/history-bound gates remain open. |

Task 5 closes the R3 Coding Practice gate. This does not close the separate R4 or R5 release gates.

## Consolidated baseline evidence

### Repository setup and baseline

Command:

```text
npm ci
```

Observed: exit `0`; `added 483 packages, and audited 484 packages in 44s`. The install reported **30 vulnerabilities**: 2 low, 8 moderate, 15 high, and 5 critical. It also reported deprecated `whatwg-encoding@3.1.1` and `@codemirror/basic-setup@0.20.0`. No audit/fix command was run.

Command:

```text
npm run lint
```

Observed: exit `0`, **0 errors and 1 warning**. The warning is:

```text
server/src/middleware/errorHandler.js:34:5
Unused eslint-disable directive (no problems were reported from 'no-unused-vars')
```

Command:

```text
npm test
```

Observed: exit `0`; 23 test files passed; 133 tests passed.

Command:

```text
npm run validate:content
```

Observed: exit `0`. Passed 1 course, 6 lessons, 6 quizzes, 3 languages, 9 challenges, 9 interview tracks, and 1 learning topic.

Command:

```text
npm run build
```

Observed: exit `0`; content prebuild passed and Vite 5.4.8 transformed 129 modules in 11.63 seconds. Warnings:

- outdated `caniuse-lite`/Browserslist data;
- generated `index-D9GJYJgr.js` was 847.12 kB and exceeded Vite's 500 kB chunk warning threshold.

The baseline and verification worktree remained clean for verification commands: `git status --short --branch` returned `## r3-r5-release-gate-verification`. No source, package manifest, or lockfile change was made.

## R3 — Coding Practice

### Status: PASS (Task 5 follow-up)

Exact focused command:

```text
npm test -- src/__tests__/isolatedWorker.test.js src/__tests__/jsRunner.test.js src/__tests__/pythonRunner.test.js src/__tests__/tsRunner.test.js src/__tests__/harness.test.js src/__tests__/codingPractice.test.js
```

Observed: exit `0`; 6 test files passed and 52 tests passed in 11.17 seconds. Individual suites passed for JavaScript, harness, isolated workers, TypeScript, coding practice, and Python runners.

Exact real-browser command:

```text
npx playwright test tests/r3/coding-practice.spec.js --project=chromium
```

Observed on Chromium `161.0.8219.4` with Playwright `1.66.1`: exit `0`; all 17 tests passed in 1.1 minutes. The browser-isolation scenario passed in 5.3 seconds.

The browser-isolation scenario confirms that learner code runs with an opaque `"null"` origin, local/session storage writes throw, an app-origin fetch is attempted but no matching app-origin request reaches the route, and the app-origin storage markers remain absent. All visible tests still pass and Run is re-enabled afterward.

The complete browser suite also verifies JavaScript, Python, and TypeScript reference and incorrect solutions, Python syntax errors, JavaScript and Python timeout/cancel behavior, TypeScript compiler cancellation and delegated execution timeout, and JavaScript output truncation. The learner-facing visible-test/not-a-secure-grader notice remains present in the browser app.

### Quality gates

| Command | Result |
|---|---|
| `npm run lint` | Exit `0`; 0 errors, 1 existing unused-eslint-disable warning in `server/src/middleware/errorHandler.js:34` |
| `npm test` | Exit `0`; 23 files and 133 tests passed |
| `npm run validate:content` | Exit `0`; curriculum, practice, interview, and learning-topic validation passed |
| `npm run build` | Exit `0`; production build passed |

Build warnings remain for outdated Browserslist data and the 847.15 kB main JavaScript chunk exceeding Vite's 500 kB advisory threshold.

### Remaining coverage note

The real-browser output-flood assertion currently exercises JavaScript; Python and TypeScript do not have separate browser flood scenarios. Python uses the shared bounded output-buffer core, and TypeScript delegates execution to the JavaScript runner. This is a coverage limitation, not an observed R3 exit-criterion failure.

## R4 — Interview Academy

### Status: BLOCKED

Exact focused command:

```text
npm test -- src/__tests__/interviewValidator.test.js src/__tests__/Interview.test.jsx src/__tests__/InterviewStudyMaterials.test.jsx src/__tests__/interviewInsights.test.js
```

Observed: exit `0`; 4 test files passed and 17 tests passed in 15.90 seconds.

Exact content command:

```text
npm run validate:content
```

Observed: exit `0`; all nine interview tracks validated.

### Pass evidence

- All nine tracks, guides, Q&A, references, and quizzes validate structurally.
- Topic/difficulty discovery and filtering pass.
- Model-answer reveal behavior passes.
- Assessment submission, persistence, bookmarks, notes, and progress pass.
- Interview study materials render all 12 PDF links with safe new-tab behavior.
- Interview insights, filtering, recall queue behavior, and mock behavior have focused coverage.

### Blockers and manual gates

- No comprehensive automated accessibility audit is included.
- Keyboard navigation, focus management, contrast, screen-reader behavior, and full accessibility/browser-manual evidence are not established.
- The content validator checks structure and registration, not editorial correctness or official-semantic accuracy.
- Human editorial review against `docs/quality/CONTENT_QUALITY_STANDARD.md` remains required for all nine tracks.
- R4 is therefore blocked until broader accessibility coverage and documented editorial verification are completed or an owner explicitly accepts the remaining gates.

## R5 — Advanced Learning

### Status: BLOCKED

Exact focused command:

```text
npm test -- src/__tests__/learningJourney.test.js src/__tests__/LearningTopicLinks.test.jsx src/__tests__/learningAcademy.test.jsx src/__tests__/storage.test.js src/__tests__/studySpace.test.jsx
```

Observed: exit `0`; 5 test files passed and 32 tests passed in 15.04 seconds.

### Pass evidence

- Search and cross-topic references are covered.
- Deterministic recall queue, recommendation, due selection, retry, tie, and fallback behavior pass.
- Schema-v1 to v2 migration and persisted mock/review data pass.
- Storage corruption, malformed/oversized/wrong-app backups, prototype-pollution key stripping, export/import, merge behavior, and invalid import UI pass.
- Saved progress, bookmarks, notes, editing/deletion, and JSON export/import pass.

### Blockers and coverage gaps

- Mock interview timeout/timer expiration is not observed or asserted.
- The 10-entry mock-history upper bound is implemented but not asserted at or above 10 entries.
- Coding-attempt history overflow is not explicitly tested at the configured limit.
- No real-time/latency assertion exists for search or `localStorage`; `PERF-008` remains target/unmeasured.

The R5 roadmap exit criterion requires mock timeout, selected duration, attempted/unattempted counts, and revealed answers to be component-tested. The timeout component evidence is absent, so R5 cannot pass.

## Standalone preview and route evidence

Exact route test:

```text
npm test -- src/__tests__/routes.test.jsx
```

Observed: exit `0`; 1 test file passed and 6 tests passed in 14.66 seconds.

Exact preview command:

```text
$env:VITE_API_URL=''; npm run preview -- --host 127.0.0.1
```

The preview announced `http://127.0.0.1:4173/`. An initial readiness polling attempt timed out, followed by a successful TCP check and direct HTTP probe.

| Probe | Result |
|---|---|
| `/` | HTTP 200, `text/html`, 1060 bytes |
| `/practice` | HTTP 200, `text/html`, 1060 bytes |
| `/interview` | HTTP 200, `text/html`, 1060 bytes |
| `/study` | HTTP 200, `text/html`, 1060 bytes |
| Built JavaScript | HTTP 200, `text/javascript`, 847266 bytes |
| Built CSS | HTTP 200, `text/css`, 28212 bytes |
| Missing asset `/assets/__task5_missing_asset__.js` | HTTP 200, `text/html`, 1060 bytes |

All four requested routes passed. Both referenced built assets passed. The missing asset did **not** return 404: Vite preview returned the 1060-byte SPA HTML fallback with HTTP 200. This missing-assets fallback can mask broken or stale asset URLs in smoke checks and must be considered an explicit preview-safety gap.

## Final release disposition

- R3: **PASS** — full Chromium R3 spec, isolation assertions, and repository lint/test/content/build gates pass.
- R4: **BLOCKED** — automated track and persistence tests pass, but editorial and accessibility/manual-browser gates are missing.
- R5: **BLOCKED** — focused search, SRS, migration, and persistence tests pass, but mock timeout/performance/history-bound evidence is incomplete.
- Overall R3-R5 release: **BLOCKED** by the remaining R4 and R5 gates.

The earlier R3 blocked assessment is superseded by the Task 5 browser and quality-gate evidence above. The R4 and R5 dispositions are unchanged.
