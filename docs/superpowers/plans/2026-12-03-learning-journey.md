# Local Learning Journey Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Connect lessons, coding practice, and interview prep with local topic evidence and one deterministic, non-blocking next action.

**Architecture:** Keep topic relationships as static content metadata and derive progress and recommendations from the existing local Study Space state. Add a pure recommendation service, reuse it on Home and Study Space, and render related-content links at the existing lesson, challenge, and interview surfaces.

**Tech Stack:** JavaScript/JSX, React 18, Vite 5, React Router 7, Vitest, React Testing Library.

**Spec:** [../specs/2026-12-03-learning-journey-design.md](../specs/2026-12-03-learning-journey-design.md)

## Global Constraints

- Keep all application source in JavaScript and JSX; do not migrate to TypeScript.
- Keep core learning usable without registration, a backend, or a network connection.
- Reuse local Study Space data; do not add a user-state migration or new persistence layer.
- Do not add streaks, points, AI recommendations, new modules, or roadmap phases.
- Keep recommendations optional, explain their reason, and do not imply authoritative mastery.
- Do not commit or change the roadmap without separate explicit authorization.

## Review Focus

- Fresh or legacy Study Space data: recommend the introduction lesson and do not mark unseen interview questions overdue; test in `learningJourney.test.js`.
- Dangling, duplicate, or wrong-kind topic references: fail content validation with a useful message; test in `learningJourney.test.js`.
- Several simultaneous recommendation signals: obey priority and resolve ties deterministically; test in `learningJourney.test.js`.
- A challenge history with mixed outcomes: use its newest completed attempt, not an older failure or best score alone; test in `learningJourney.test.js`.
- Missing optional topic evidence or unmapped content: render safely and preserve normal navigation; test in `LearningTopicLinks.test.jsx` and `studySpace.test.jsx`.

---

### Task 1: Define and Validate Topic Relationships

**Files:**
- Create: `src/data/learningTopics.js`
- Create: `src/services/learningTopicValidator.js`
- Modify: `scripts/validateContent.mjs`
- Test: `src/__tests__/learningJourney.test.js`

**Interfaces:**
- `LEARNING_TOPICS` entries contain `id`, `title`, `lessonIds`, `quizIds`, `challengeIds`, `interviewConceptIds`, and `interviewQuestionIds`.
- `validateLearningTopics(topics, { courses, challenges, interviewTracks })` returns an array of validation error strings.

- [ ] **Step 1: Write failing topic-map validation tests**

Add tests named `accepts valid cross-module topic references`, `rejects duplicate topic ids and duplicate references within a topic`, and `rejects references to missing lessons, quizzes, challenges, concepts, or questions`. Include a valid initial `functions` topic linking `py-03-functions`, `quiz-py-03`, the matching language variants of Sum an Array, and the JavaScript closures concept/question.

- [ ] **Step 2: Run the tests and verify they fail**

Run: `npm test -- src/__tests__/learningJourney.test.js -t "topic"`
Expected: FAIL because the topic map and validator do not exist yet.

- [ ] **Step 3: Add the static topic map and validator**

Implement `src/data/learningTopics.js` and `validateLearningTopics` in `src/services/learningTopicValidator.js`. Validate unique topic IDs and duplicate resource IDs within each topic, while allowing a resource to belong to multiple topics; check every reference against the supplied course, challenge, and interview data. Add the validator result to the errors collected by `scripts/validateContent.mjs`.

- [ ] **Step 4: Run validation tests and the build**

Run: `npm test -- src/__tests__/learningJourney.test.js -t "topic"`
Expected: PASS.

Run: `npm run build`
Expected: Content validation and production build pass with the topic map included.

### Task 2: Derive Evidence and the Next Study Action

**Files:**
- Create: `src/services/learningJourney.js`
- Test: `src/__tests__/learningJourney.test.js`

**Interfaces:**
- `getTopicEvidence(studySpace)` returns `{ topicId, title, learned, practiced, recalled }` per topic. `learned` has `lessons: [{ id, completed }]` and `quizzes: [{ id, bestScorePercent }]` (`null` when no valid score exists); `practiced` has `[{ challengeId, attemptCount, latestStatus, latestPassed, latestTotal, bestPassed, bestTotal }]`; `recalled` has `[{ questionId, lastRating, dueAt }]` (`null` for missing review fields).
- `selectNextStudyAction(studySpace, now = Date.now())` returns `{ kind, topicId, contentId, title, reason, href }`, or `null` only if no lesson, topic, or interview track is available.
- `kind` is one of `recall`, `challenge`, `lesson`, or `interview`; an unmapped fallback lesson or final interview-browse action uses `topicId: null`.

- [ ] **Step 1: Write failing evidence and recommendation tests**

Add tests named `keeps learned practiced and recalled evidence separate`, `prefers a previously rated due recall item`, `recommends retry after the latest failed challenge`, `uses newest completed challenge outcome when attempt history mixes outcomes`, `uses legacy lastStatus when attempt history is absent`, `recommends lesson review below 70 percent`, `uses the next lesson for a fresh profile`, `does not treat an unseen question as overdue`, `breaks equal-priority ties deterministically`, and `offers interview browsing when no lesson or mapped action remains`. Assert reasons, `contentId`, and route targets as well as action kind; a recall action targets `/interview?tab=review&question=:questionId`.

- [ ] **Step 2: Run the tests and verify they fail**

Run: `npm test -- src/__tests__/learningJourney.test.js -t "evidence|recommends|prefers|overdue|ties|next lesson|mixes outcomes|legacy|browsing"`
Expected: FAIL because the selector and evidence functions do not exist.

- [ ] **Step 3: Implement the pure local journey functions**

Use the static map plus existing `progress.lessons`, quiz `bestScore`/`total`, newest-first `codingAttempts.history`, and `reviewSchedule`. Compute quiz percentages as `bestScore / total * 100` when `total > 0`; use the first history entry as the latest attempt and fall back to legacy `lastStatus` when history is absent. Apply the approved priority order: explicitly rated due recall; latest completed challenge attempt that did not pass all visible tests; quiz best score below 70%; next prerequisite-ready incomplete lesson; unattempted mapped challenge; then an unrated linked interview prompt; finally a general Interview Academy browse action (`kind: "interview"`, `topicId: null`, `contentId: null`, `href: "/interview"`) if no lesson remains. Resolve multiple candidates at the same priority in `LEARNING_TOPICS` order and each ID list's declared order; due recalls sort by `dueAt` then question ID, matching the existing scheduler. Never block browsing or require a new storage field.

- [ ] **Step 4: Run the focused service tests**

Run: `npm test -- src/__tests__/learningJourney.test.js`
Expected: PASS, including fresh-state and deterministic-tie cases.

### Task 3: Link Related Learning Across Existing Screens

**Files:**
- Create: `src/components/learning/LearningTopicLinks.jsx`
- Modify: `src/components/learning/LessonRenderer.jsx`
- Modify: `src/pages/Practice.jsx`
- Modify: `src/pages/Interview.jsx`
- Test: `src/__tests__/LearningTopicLinks.test.jsx`
- Test: `src/__tests__/Interview.test.jsx`

**Interfaces:**
- `LearningTopicLinks({ contentType, contentId, topicId })` accepts `lesson`, `challenge`, `interviewConcept`, or `interviewQuestion`, or a `topicId` to render all mapped activities for that topic; it renders nothing when no related material exists.
- Links use existing routes: `/python/:slug`, `/practice?challenge=:id`, `/interview/:trackId`, and `/interview?tab=review&question=:questionId` for a selected recall card.

- [ ] **Step 1: Write failing link-component and screen-flow tests**

Add tests named `shows matching challenge and interview links for a lesson`, `links a challenge back to its lesson and interview track`, `links an interview item back to mapped learning activities`, `shows all mapped activities when given a topic id`, and `renders no empty related-links section for unmapped content` in `LearningTopicLinks.test.jsx`; add `opens the selected due question from the interview URL` in `Interview.test.jsx`. Assert accessible link names and destinations, and verify an unknown question ID falls back to the first due card.

- [ ] **Step 2: Run the tests and verify they fail**

Run: `npm test -- src/__tests__/LearningTopicLinks.test.jsx src/__tests__/Interview.test.jsx`
Expected: FAIL because the component does not exist.

- [ ] **Step 3: Add related-content links**

Implement the reusable component using `LEARNING_TOPICS`, `getLessonById`, `practiceChallenges`, and the interview track/question data. Resolve interview concepts by searching each track's `concepts` array; do not add a separate lookup service. Add the component to the lesson, current challenge, and interview concept/question views without changing their existing navigation or requiring an account. A supplied `topicId` renders all mapped lesson, challenge, and interview links; otherwise derive the topic from the supplied content item. Read `tab` and `question` query parameters in `Interview`; when opening the review tab with a due `question` ID, show that card first, then continue with the normal due queue after it is rated.

- [ ] **Step 4: Run link and related screen tests**

Run: `npm test -- src/__tests__/LearningTopicLinks.test.jsx src/__tests__/learningAcademy.test.jsx src/__tests__/Practice.test.jsx src/__tests__/Interview.test.jsx`
Expected: PASS.

### Task 4: Surface the Next Action and Topic Evidence

**Files:**
- Modify: `src/Home.jsx`
- Modify: `src/pages/StudySpace.jsx`
- Test: `src/__tests__/routes.test.jsx`
- Test: `src/__tests__/studySpace.test.jsx`

**Interfaces:**
- Home consumes `selectNextStudyAction(studySpace)` and displays one action with its reason and direct link.
- Study Space consumes `getTopicEvidence(studySpace)` and displays separate learned, practiced, and recalled signals for mapped topics.
- Each topic evidence card renders `LearningTopicLinks({ topicId })` from Task 3.

- [ ] **Step 1: Write failing Home and Study Space tests**

Add tests named `shows the selected next action and its reason on Home`, `falls back to the next lesson when no mapped action applies`, and `shows separate topic evidence with links and without a combined mastery score`. Verify existing course continuation, local-only behavior, and links to mapped activities remain available.

- [ ] **Step 2: Run the tests and verify they fail**

Run: `npm test -- src/__tests__/routes.test.jsx src/__tests__/studySpace.test.jsx -t "next action|topic evidence"`
Expected: FAIL because the new recommendation and evidence UI are absent.

- [ ] **Step 3: Render the recommendation and evidence**

Add a compact, non-blocking next-action area to Home and a topic-evidence section to Study Space. Show the action reason and underlying local outcomes; do not label a topic mastered or calculate an aggregate score.

- [ ] **Step 4: Run focused tests and production validation**

Run: `npm test -- src/__tests__/learningJourney.test.js src/__tests__/LearningTopicLinks.test.jsx src/__tests__/Interview.test.jsx src/__tests__/routes.test.jsx src/__tests__/studySpace.test.jsx`
Expected: PASS, including the existing Study Space backup/import tests.

Run: `npm run build`
Expected: Topic-reference validation, existing content validation, and production build pass.
