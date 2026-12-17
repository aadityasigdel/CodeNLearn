# Interview PDF Study Materials — Design

## Intent

Make the 12 existing Node.js backend developer/interview-preparation PDFs discoverable to learners in Interview Academy. Keep them distinct from the structured Q&A bank because most cover JavaScript foundations rather than Node.js or Express-specific topics.

## Approved direction

Add a **Study materials** tab to the existing Interview Academy navigation. Show the PDFs grouped by their existing Day 1 batches, with each resource’s title and a link that opens the PDF in the browser. Preserve the existing Interview Academy visual system and keep the catalog, recall, and mock-interview flows intact.

## Approaches considered

- **A separate study-materials tab (recommended):** gives all PDFs one predictable home and preserves topic context through batch grouping.
- **Links embedded in track pages:** more contextual, but risks labeling JavaScript-foundation material as Node/Express-specific and splitting the complete set across screens.

The tab is preferred because it keeps the full resource set discoverable without misrepresenting its scope.

## Constraints and non-goals

- Preserve the original PDF files under `docs/resources/interview/`; keep public copies under `public/interview-resources/` so Vite includes them in production output.
- Keep resource metadata separate from React presentation, following the existing structured-content pattern.
- No new dependencies, backend endpoints, account requirement, or learner-progress persistence.
- PDFs shipped with the public site are publicly accessible; this feature does not add access control.
- Do not rewrite, excerpt, or change the educational content in the PDFs.

## Source-file organization

At the user's request, archive the original PDFs under `docs/resources/interview/` instead of leaving them in the repository root. Preserve byte-identical copies in `public/interview-resources/` for the live library.

## Open to implementation

Use the existing Interview Academy tab and list styles. Group and label resources from their existing batch/topic names; link directly to each static PDF path.
