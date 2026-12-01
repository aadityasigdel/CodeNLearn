# Accessibility Requirements (WCAG 2.2 AA)

**Target Standard:** [W3C WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/) (checked `2026-12-01`).

---

## 1. Mandatory Requirements (`A11Y-*`)

| ID | WCAG Criterion | Requirement for Code N Learn | Current Gap / Fix Phase |
|---|---|---|---|
| **A11Y-001** | **1.1.1 Non-text Content (A)** | Every informative `<img>` and SVG icon has descriptive `alt` text; decorative graphics use `alt=""` or `aria-hidden="true"`. | `src/Landing.jsx:125,142,159` missing `alt` → Fix in R1/B1b |
| **A11Y-002** | **1.3.1 Info & Relationships (A)** | Every `<input>`, `<textarea>`, and `<select>` has an explicit `<label htmlFor="...">` matching `id`; preserve logical heading hierarchy (`h1` → `h2` → `h3`). | `src/Profile.jsx:168-205`, `src/Challenges.jsx:181` lack `htmlFor`/`id` → Fix in Phase 1–3 |
| **A11Y-003** | **1.4.3 Contrast Minimum (AA)** | Normal text maintains `>= 4.5:1` contrast; large text (`>= 18pt` / `14pt bold`) maintains `>= 3:1`. | Verify light gray text (`text-gray-400` on white/dark) → Phase 3 |
| **A11Y-004** | **1.4.11 Non-text Contrast (AA)** | UI boundaries, inputs, and custom focus indicators maintain `>= 3:1` contrast against adjacent colors ([W3C SC 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), checked `2026-12-01`). | Audit borders/buttons → Phase 3 |
| **A11Y-005** | **2.1.1 & 2.1.2 Keyboard / No Trap (A)** | All nav menus, quiz controls, modals, flashcards, and challenge actions are operable solely via keyboard with no focus traps. | Mobile drawers (`Navigation.jsx`, `AdminNav.jsx`, future `pyNav`) → Phase 1–3 |
| **A11Y-006** | **2.4.7 Focus Visible (AA)** | Never suppress browser focus outlines (`focus:outline-none`) unless paired with a clear high-contrast `focus-visible:ring-*` indicator ([W3C SC 2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), checked `2026-12-01`). | `src/Navigation.jsx:34`, `src/Admin/AdminNav.jsx:39` use `focus:outline-none` → Fix in Phase 1–3 |
| **A11Y-007** | **2.4.11 Focus Not Obscured (Minimum) (AA)** | Sticky headers (`sticky top-0` in `Home`, `Challenges`, `Profile`) and floating drawers must never completely hide a keyboard-focused element (use `scroll-margin-top` / proper focus management). | Sticky headers across pages → Phase 3 |
| **A11Y-008** | **4.1.2 Name, Role, Value (A)** | Mobile toggle buttons and expandable accordions (Q&A model answers, hints) expose `aria-label`, `aria-expanded`, and `aria-controls`. | `src/Navigation.jsx:33` missing `aria-*` → Fix in R1/B1b |
| **A11Y-009** | **CodeMirror 6 Editor A11y** | CodeMirror instances must provide an accessible name via `EditorView.contentAttributes.of({ "aria-label": "..." })` and preserve an explicit `Esc`/tab-exit strategy or documented shortcut so keyboard users are not trapped ([CodeMirror Accessibility Discussion](https://discuss.codemirror.net/t/aria-label-on-editor-content/4700), checked `2026-12-01`). | Phase 4 |
| **A11Y-010** | **2.3.3 / Motion Preferences** | Respect `prefers-reduced-motion: reduce` for transitions, CSS keyframes, and any future animations. | Global CSS / Tailwind `motion-reduce:` → Phase 3 |

---

## 2. Verification Approach

- **Automated:** Run `vitest-axe` in component tests and `@axe-core/playwright` in E2E smoke checks (Phase 3+).
- **Manual:** Keyboard-only walkthrough (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`) on every release candidate before sign-off.
