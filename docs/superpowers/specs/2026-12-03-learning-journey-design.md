# Learning Journey Connections

**Status:** Approved for planning; implementation not authorized.

## Intent

Help self-directed learners move from understanding a programming concept to applying it in code and explaining it in an interview. Keep the journey useful offline, local-first, and account-optional.

## Current State and Problem

Home offers the next unfinished Python lesson. Coding Practice runs nine local challenges across JavaScript, Python, and TypeScript and stores attempt summaries. Interview Academy has nine tracks, shared search, recall scheduling, and quiz/recall-based readiness. Study Space keeps progress, notes, bookmarks, and backups locally.

These features work, but learners must make the connections themselves. Content does not consistently identify related material across the three learning modes, Home's next step is lesson-only, and coding results do not inform interview preparation.

## Approaches

1. **Lightweight concept map plus rule-based next action — recommended.** Add modest, stable topic IDs to existing learning content and derive links and recommendations from local progress. This connects current modules without a backend, a new progress store, or a full curriculum rewrite.
2. **Fully curated learning paths.** Authors define complete lesson-to-challenge-to-interview sequences. This gives stronger editorial control but requires more authoring and ongoing path maintenance.
3. **Progress dashboard only.** Aggregate existing completion and attempt metrics. This is the smallest change but shows activity without helping learners transfer knowledge or choose what to do next.

## Proposed Learner Flow

1. Home shows one non-blocking **Next study action**, the topic, and a short reason.
2. A lesson links to a related practice challenge; a completed challenge links to a related interview prompt.
3. Interview prompts link back to the lesson or challenge for that topic.
4. Study Space shows separate evidence for learning, practice, and recall, plus a link to the relevant activity. Learners can still browse any module or ignore the recommendation.

## Recommendation Rules

Use a pure, deterministic selector over the existing local Study Space state. Apply this order:

1. A previously seen recall item whose `dueAt` has arrived.
2. A linked challenge with a latest completed attempt that did not pass all visible tests.
3. A linked lesson or quiz whose best score is below the existing 70% review threshold.
4. The next prerequisite-ready, incomplete lesson.
5. A related challenge not yet attempted.
6. A related interview prompt not yet rated; otherwise, fall back to the next lesson or a general review action.

Always explain the selected reason and provide a direct link. Recommendations are suggestions, never gates. Do not treat unrated, never-seen questions as overdue; the current recall queue otherwise includes unseen questions.

## Topic-Level Evidence

Group content with stable topic IDs and display three independent signals:

- **Learned:** linked lesson completion and quiz best score.
- **Practiced:** latest/best linked challenge outcome and passed-test count.
- **Recalled:** learner's latest recall rating and next due date.

Show the underlying activity as evidence. Do not combine these into a single mastery or employability score; a self-rating or visible browser test is not authoritative proof of skill.

## Scope and Constraints

- Add only enough static topic metadata to connect content that is genuinely related; do not force links to fill a graph.
- Reuse lesson, quiz, coding-attempt, and recall data already stored locally. No new account requirement, backend API, cloud dependency, or user-state migration.
- Validate topic IDs and content references at build time.
- Keep existing navigation, direct access to every module, and local backup behavior intact.
- Do not add streaks, points, AI recommendations, new modules, or roadmap phases in this slice.

## Acceptance Criteria

1. A learner can move from a mapped lesson to its related challenge and interview prompt, and back, using clear links.
2. Home selects the same next action for the same content and local state, following the stated priority and explaining why.
3. A fresh or legacy local profile gets a useful first lesson recommendation; unseen recall items are not mislabeled overdue.
4. Topic evidence shows its source outcomes separately and does not claim mastery from a quiz, coding test, or self-rating alone.
5. Invalid or missing content references fail build-time validation; unmapped content remains usable without errors.
6. The journey functions offline and without registration; existing Study Space data and exports remain compatible.
7. Tests cover priority ordering, pass/fail and due-review cases, empty/legacy state, reference validation, and navigation links.
