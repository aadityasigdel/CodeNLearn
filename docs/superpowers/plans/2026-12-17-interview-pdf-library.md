# Interview PDF Library Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish the 12 existing backend-interview preparation PDFs in a learner-facing Study materials tab in Interview Academy.

**Architecture:** Keep PDF metadata in a structured interview data module and render it through a focused component using the existing Interview Academy styles. Archive the source PDFs in `docs/resources/interview/` and keep byte-identical copies in `public/interview-resources/` so Vite includes them in the static production build.

**Tech Stack:** React 18, JavaScript/JSX, Vite 5, Vitest, React Testing Library.

**Spec:** [2026-12-17-interview-pdf-library-design.md](../specs/2026-12-17-interview-pdf-library-design.md)

## Global Constraints

- Keep application source in JavaScript and JSX; do not migrate to TypeScript.
- Keep educational content in structured data modules decoupled from React UI components.
- Do not add dependencies, backend calls, account requirements, or learner-progress persistence.
- Preserve the existing Interview Academy visual system and flows.
- Preserve source PDFs under `docs/resources/interview/` and publish exact copies under `public/interview-resources/`.
- Do not commit or change unrelated existing work.

## Review Focus

- Every registered resource points to a file shipped by the production build — verify all 12 copied PDF assets exist in `dist/interview-resources/`.
- A resource link opens the correct static URL in a new browser tab without losing the Interview Academy page — component test checks `href`, `target`, and `rel`.
- Resource batch headings and link names remain understandable to assistive technology — component test checks headings and accessible links.
- Changing to the Study materials tab does not disrupt existing catalog, recall, or mock tabs — Interview page test switches between tabs.
- The complete supplied PDF set remains available and grouped by its declared batch — component test asserts the 12 resources and their groups.

---

### Task 1: Publish and Surface Interview Study Materials

**Files:**
- Create: `src/data/interviews/studyMaterials.js`
- Create: `src/components/interview/InterviewStudyMaterials.jsx`
- Modify: `src/pages/Interview.jsx`
- Create: `src/__tests__/InterviewStudyMaterials.test.jsx`
- Modify: `src/__tests__/Interview.test.jsx`
- Archive and create public copies of:
  - `docs/resources/interview/Day_1_Batch_1_Combined_Revision_and_Strict_Assessment.pdf`
  - `docs/resources/interview/Day_1_Batch_1_JavaScript_Execution_Fundamentals.pdf`
  - `docs/resources/interview/Day_1_Batch_1_Topic_2_Call_Stack_and_Memory_Allocation.pdf`
  - `docs/resources/interview/Day_1_Batch_1_Topic_3_Hoisting_var_let_const.pdf`
  - `docs/resources/interview/Day_1_Batch_1_Topic_4_Temporal_Dead_Zone_TDZ.pdf`
  - `docs/resources/interview/Day_1_Batch_2_JavaScript_Types_and_Coercion.pdf`
  - `docs/resources/interview/Day_1_Batch_2_Topic_2_Null_vs_Undefined.pdf`
  - `docs/resources/interview/Day_1_Batch_2_Topic_3_Type_Conversion_and_Coercion.pdf`
  - `docs/resources/interview/Day_1_Batch_2_Topic_4_Equality_Truthy_Falsy.pdf`
  - `docs/resources/interview/Day_1_Batch_3_Topic_1_Lexical_Scope_and_Closures.pdf`
  - `docs/resources/interview/Day_1_Batch_3_Topic_2_The_this_Keyword.pdf`
  - `docs/resources/interview/Day_1_Batch_3_Topic_3_Prototypes_and_Prototypal_Inheritance.pdf`

**Interfaces:**
- `INTERVIEW_STUDY_MATERIALS` is an array of `{ id, batch, title, href }`; `href` is `/interview-resources/<original-filename>.pdf`.
- `InterviewStudyMaterials` renders the resource list grouped by `batch` and does not alter or persist learner state.
- The Interview Academy tab uses ID `materials` and label `Study materials`.

- [ ] **Step 1: Write failing tests** for all 12 accessible PDF links and batch groups; assert links use their registered static paths, open in a new tab with safe `rel` values, and the Interview page can switch between Study materials and existing tabs.
- [ ] **Step 2: Run focused tests and verify failure.** Run `npm test -- src/__tests__/InterviewStudyMaterials.test.jsx src/__tests__/Interview.test.jsx`; expected failure because the resource component/tab does not exist.
- [ ] **Step 3: Add the resource registry and component.** Register the 12 exact archived filenames with readable titles and batch labels. Render grouped lists using the existing Interview Academy typography and link styles.
- [ ] **Step 4: Publish PDFs and add the tab.** Keep all 12 source PDFs under `docs/resources/interview/` and create byte-identical copies in `public/interview-resources/`; add `materials` to the existing Interview Academy tabs and render the resource component only when that tab is active.
- [ ] **Step 5: Run focused tests.** Run `npm test -- src/__tests__/InterviewStudyMaterials.test.jsx src/__tests__/Interview.test.jsx`; expected pass.
- [ ] **Step 6: Verify production asset publication and lint.** Run `npm run build`, then verify `dist/interview-resources/` contains all 12 PDFs; run targeted ESLint on changed JS/JSX files.
