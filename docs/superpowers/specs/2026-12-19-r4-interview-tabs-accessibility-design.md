# R4 Interview Tabs Accessibility Design

## Intent

Make the Interview Academy's in-page view switcher clear and operable for keyboard and assistive-technology users, while allowing each selected view to be deep-linked and preserved by browser history.

## Goals

- Implement the WAI-ARIA tabs pattern with `tablist`, `tab`, `aria-selected`, and a labelled `tabpanel`.
- Support Left/Right Arrow plus Home/End keyboard navigation and focus the activated tab.
- Keep the `tab` query parameter synchronized with selection, including browser back/forward navigation and existing query parameters.
- Add focused component tests for semantics, keyboard interaction, direct links, and URL updates.

## Non-goals

- Redesigning Interview Academy content or changing its visual style.
- Auditing or fixing accessibility across other routes, or claiming the complete R4 accessibility gate has passed.
- Running tests or builds in this batch; the user asked to defer test execution.

## Constraints

- Preserve the existing React 18, JavaScript/JSX, React Router, and Tailwind patterns.
- Keep the four existing views and labels.
- Add tests but leave them and all other checks unexecuted until the user authorizes testing.

## Approaches

1. **Accessible tabs with URL synchronization (selected):** model the view switcher as a tab interface, add standard arrow/Home/End keyboard interaction, and derive its selected view from the query string. This matches the existing in-place panel switching and supports deep links/history.
2. **Query-string links:** use native links for navigation. This avoids custom tab keyboard behavior but represents the views as navigation rather than one tabbed panel.
3. **Keep buttons with a focus/announcement improvement:** smallest code change, but does not resolve the current mismatch between panel switching, navigation semantics, and URL state.

## Implementation details

Use the existing `TABS` registry and React Router search-parameter API. Preserve unrelated query parameters (including the selected recall question), fall back to the catalog for missing or invalid tab IDs, and render the active view in one labelled tab panel. Tests will cover the observable semantics and keyboard/URL behavior, but no test command will be run in this batch.

## Remaining to confirm

Owner approval of this design is required before implementation.
