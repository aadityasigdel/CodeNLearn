# R4 Interview Tabs Accessibility Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the Interview Academy view switcher a keyboard-operable, screen-reader-labelled tab interface whose selected view follows the URL.

**Architecture:** Derive the selected view from React Router search parameters so direct links and browser history use the same source of truth. Render one labelled tab panel, associate each tab with it, and implement standard arrow/Home/End focus and activation without mounting hidden views.

**Tech Stack:** React 18, JavaScript/JSX, React Router 7, Vitest, React Testing Library, `user-event`.

**Spec:** [2026-12-19-r4-interview-tabs-accessibility-design.md](../specs/2026-12-19-r4-interview-tabs-accessibility-design.md)

## Global Constraints

- Keep application source in JavaScript and JSX; preserve React 18, Vite 5, Tailwind CSS 3, and React Router 7.
- Keep the four existing Interview Academy views, labels, and visual design.
- Preserve unrelated query parameters, including the selected recall question.
- Add focused tests, but do not execute tests, builds, or lint until the user authorizes testing.
- Do not claim the full R4 accessibility gate is complete; manual keyboard, contrast, screen-reader, and editorial gates remain separate.

## Review Focus

- Missing or invalid `tab` values should select the catalog without breaking the page. Test by rendering missing and unknown tab values and asserting the catalog tab/panel is selected.
- Arrow navigation at the first and last tab should wrap, and Home/End should reach the first/last tab. Test focus, selection, and active panel after each key.
- Switching views must preserve unrelated query values such as `question`. Test click and keyboard activation while a recall question query parameter exists.
- Browser back/forward must restore the prior selected view. Test by navigating the memory router history after changing tabs.
- Only the selected tab should be in the tab sequence; tab and panel relationships must be valid. Test roles, `aria-selected`, `tabIndex`, `aria-controls`, and `aria-labelledby`.

---

### Task 1: Implement the Interview Academy accessible tab interface

**Files:**
- Modify: `src/pages/Interview.jsx`
- Test: `src/__tests__/Interview.test.jsx`
- Modify: `docs/r3-r5-release-verification.md`
- Modify: `MEMORY.md`
- Modify: `CHANGELOG.md`

**Interfaces:**
- Consumes: Existing `TABS` registry, `useSearchParams`, and four existing view components.
- Produces: One `tablist` named “Interview learning tools”; four `tab` buttons with IDs `interview-tab-${tab.id}`, `aria-selected`, roving `tabIndex`, and `aria-controls="interview-tabpanel"`; one panel with ID `interview-tabpanel` and an `aria-labelledby` value matching the selected tab.
- URL behavior: The `tab` query parameter selects a valid non-catalog view; absent/invalid values select the catalog. Selecting catalog removes `tab`; selecting another tab sets it while retaining other parameters. React Router history navigation restores selection.
- Keyboard behavior: Left/Right Arrow moves focus and activates with wraparound; Home/End focuses and activates the first/last tab.

- [ ] **Step 1: Add focused component tests** in `src/__tests__/Interview.test.jsx`:
  - `renders the Interview Academy views as accessible tabs` asserts tablist/tab/tabpanel roles, selected state, roving tab index, and matching `aria-controls`/`aria-labelledby`.
  - `supports arrow, Home, and End keyboard navigation` asserts focus and selected panel after Left/Right/Home/End, including wraparound.
  - `keeps tab selection in the URL and preserves other query parameters` asserts direct-link selection, click/keyboard URL updates, and preservation of `question`.
  - `restores tab selection when navigating browser history` uses a memory router and asserts back/forward restores the prior selected tab.
  - `falls back to the catalog for missing or unknown tab values` asserts the catalog is selected for both cases.
- [ ] **Step 2: Implement the tab interface** in `src/pages/Interview.jsx`: derive active tab from `searchParams`; update a cloned `URLSearchParams` on selection; use refs for keyboard focus; wrap the current conditional view in the single labelled tab panel.
- [ ] **Step 3: Update the R4 release report** to record this focused implementation while keeping R4 blocked pending comprehensive manual accessibility evidence and editorial review.
- [ ] **Step 4: Update `MEMORY.md` and `CHANGELOG.md`** with the files changed and explicitly state that tests/build/lint were not run at the user's request.
- [ ] **Step 5: Review the final diff without running verification commands** and confirm no unrelated files or behavior changed.

**Verification deferred by user:** Do not run any test, build, lint, or browser-validation command in this batch. The new tests remain unexecuted and the implementation is unverified until authorized.
