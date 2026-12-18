# Task 3 Report: Python real-browser gate

## Status

Complete.

## Scope

Added Playwright Chromium scenarios for the real Python Pyodide/isolated-worker path in:

- `tests/r3/coding-practice.spec.js`

Scenarios cover:

1. Python reference pass.
2. Python wrong/failing visible test.
3. Python syntax error.
4. Python manual cancel during an infinite loop.
5. Python infinite-loop timeout.

## Execution

Initial focused run:

```text
npx playwright test tests/r3/coding-practice.spec.js --project=chromium --grep "Python"
```

Result: 4 passed, 1 failed.

- Pass: reference pass, wrong/failing visible test, syntax error, manual cancel.
- Fail: the timeout scenario exceeded Playwright's 30-second test timeout and displayed `Error: The isolated code runner could not start.` after the parallel run's sandbox boot timeout. The timeout test was also affected by running concurrently with four other Pyodide cold starts.

Isolated timeout rerun:

```text
npx playwright test tests/r3/coding-practice.spec.js --project=chromium --grep "Python infinite loop"
```

Result: 1 passed.

The Python scenarios were made serial and given a 90-second test timeout to avoid concurrent CDN/runtime cold-start contention. Final focused run:

```text
npx playwright test tests/r3/coding-practice.spec.js --project=chromium --grep "Python"
```

Result: 5 passed in 53.4 seconds.

## Scenario Evidence

- Reference: loading text appeared, then `All tests passed`; all three passed-test rows were visible.
- Wrong solution: `Some tests failed` appeared with `Expected 6, got 0`; the expected-zero row was absent.
- Syntax error: `Error` appeared with `SyntaxError:` in stderr.
- Cancel: `Cancelled` and `Run cancelled.` appeared, and Run re-enabled.
- Timeout: `Timed out`, `Execution stopped after 3000 ms`, and re-enabled Run appeared.

## Network/CDN and Runtime Evidence

- No CDN request or jsDelivr load failure was observed in the passing serial run.
- The Pyodide runtime loaded successfully from `https://cdn.jsdelivr.net/pyodide/v0.26.4/full/` in the pass, wrong-test, syntax-error, cancel, and timeout scenarios.
- The observed isolated-worker boot error in the initial parallel run was:
  `The isolated code runner could not start.`
- No Pyodide runtime exception or CDN block remained after serializing the scenarios.
- Build-time console warnings were unrelated to the runner:
  `Browserslist: caniuse-lite is outdated`
  and the existing Vite `>500 kB` chunk-size warning.

## Defects and Fixes

- No concrete Python runner or UI product defect was exposed by the passing scenarios.
- A test-infrastructure race was exposed by five simultaneous Pyodide cold starts. The test suite was changed to run the Python describe block serially and to allow 90 seconds for cold runtime loading.
- No runner implementation or UI source files required changes.

## Commit

- Commit: `5d725fe8ab688d6986e40275b6e34c86f9fe93da`
- Subject: `test(r3): add real Python browser scenarios`
- The required Copilot co-author trailer is present.

## Remaining Concerns

- A real CDN outage or offline browser may still produce runtime-load timeout/error; this is external to the repository and should be reported by browser/network evidence.
- First Pyodide download remains a cold-start risk.
- Browser-visible tests are intentionally not a tamper-proof or authoritative grader.

## Fix Round 1: Require Python Execution Before Cancel

### Finding and Change

The cancel test previously clicked Cancel immediately after Run tests, so it could pass by cancelling while Pyodide was still loading. The test now waits for the Python loading message to appear and then disappear before cancelling. In `Practice.jsx`, that message disappears when the Python runner's `onPhase("running")` callback runs; the test also verifies Cancel remains enabled and the 3-second infinite-loop timeout has not fired. This proves cancellation is attempted after the runtime entered execution, without requiring a UI change.

### Verification

Command:

```text
npx playwright test tests/r3/coding-practice.spec.js --project=chromium --grep "Python manual cancel"
```

Output:

```text
[WebServer] Browserslist: caniuse-lite is outdated. Please run:
[WebServer]   npx update-browserslist-db@latest
[WebServer]   Why you should do it regularly: https://github.com/browserslist/update-db#readme
[WebServer]
[WebServer] (!) Some chunks are larger than 500 kB after minification. Consider:
[WebServer] - Using dynamic import() to code-split the application
[WebServer] - Use build.rollupOptions.output.manualChunks to improve chunking: https://rollupjs.org/configuration-options/#output-manualchunks
[WebServer] - Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.

Running 1 test using 1 worker

  ok 1 [chromium] › tests\r3\coding-practice.spec.js:133:5 › Python real-browser coding practice › Python manual cancel stops an infinite loop (6.2s)

  1 passed (29.7s)
```

Command:

```text
npx playwright test tests/r3/coding-practice.spec.js --project=chromium --grep "Python"
```

Output:

```text
[WebServer] Browserslist: caniuse-lite is outdated. Please run:
[WebServer]   npx update-browserslist-db@latest
[WebServer]   Why you should do it regularly: https://github.com/browserslist/update-db#readme
[WebServer]
[WebServer] (!) Some chunks are larger than 500 kB after minification. Consider:
[WebServer] - Using dynamic import() to code-split the application
[WebServer] - Use build.rollupOptions.output.manualChunks to improve chunking: https://rollupjs.org/configuration-options/#output-manualchunks
[WebServer] - Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.

Running 5 tests using 1 worker

  ok 1 [chromium] › tests\r3\coding-practice.spec.js:99:5 › Python real-browser coding practice › Python reference solution passes visible tests (6.3s)
  ok 2 [chromium] › tests\r3\coding-practice.spec.js:112:5 › Python real-browser coding practice › Python wrong solution fails visible tests with exact expected actual text (6.0s)
  ok 3 [chromium] › tests\r3\coding-practice.spec.js:123:5 › Python real-browser coding practice › Python runtime syntax error returns Error (6.0s)
  ok 4 [chromium] › tests\r3\coding-practice.spec.js:133:5 › Python real-browser coding practice › Python manual cancel stops an infinite loop (6.6s)
  ok 5 [chromium] › tests\r3\coding-practice.spec.js:149:5 › Python real-browser coding practice › Python infinite loop times out and re-enables Run (9.2s)

  5 passed (55.4s)
```

The existing Browserslist-data and Vite chunk-size build warnings remain. No UI, runtime, or dependency changes were needed.
