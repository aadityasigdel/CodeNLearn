import { describe, expect, it } from "vitest";
import { COURSES } from "../data/courses/index.js";
import { INTERVIEW_TRACKS } from "../data/interviews/index.js";
import { practiceChallenges } from "../data/practice/index.js";
import { LEARNING_TOPICS } from "../data/learningTopics.js";
import { createDefaultStudySpace } from "../services/storage.js";
import { getTopicEvidence, selectNextStudyAction } from "../services/learningJourney.js";
import { validateLearningTopics } from "../services/learningTopicValidator.js";

const registries = {
    courses: COURSES,
    challenges: practiceChallenges,
    interviewTracks: INTERVIEW_TRACKS,
};

const copyTopic = (topic, overrides = {}) => ({
    ...topic,
    lessonIds: [...topic.lessonIds],
    quizIds: [...topic.quizIds],
    challengeIds: [...topic.challengeIds],
    interviewConceptIds: [...topic.interviewConceptIds],
    interviewQuestionIds: [...topic.interviewQuestionIds],
    ...overrides,
});

describe("learning journey topics", () => {
    it("accepts valid cross-module topic references", () => {
        expect(LEARNING_TOPICS).toHaveLength(1);
        expect(LEARNING_TOPICS[0]).toMatchObject({
            id: "functions",
            title: "Functions",
            lessonIds: ["py-03-functions"],
            quizIds: ["quiz-py-03"],
            challengeIds: ["js-sum-array", "py-sum-list", "ts-sum-array"],
            interviewConceptIds: ["javascript-closures"],
            interviewQuestionIds: ["javascript-q-closure"],
        });
        expect(validateLearningTopics(LEARNING_TOPICS, registries)).toEqual([]);

        const sharedReferences = copyTopic(LEARNING_TOPICS[0], {
            id: "functions-practice",
            title: "Functions practice",
        });
        expect(validateLearningTopics([...LEARNING_TOPICS, sharedReferences], registries)).toEqual([]);
    });

    it("rejects duplicate topic ids and duplicate references within a topic", () => {
        const topic = LEARNING_TOPICS[0];
        const duplicateIdErrors = validateLearningTopics(
            [topic, copyTopic(topic)],
            registries,
        );
        expect(duplicateIdErrors).toContain("Duplicate topic id: functions");

        const duplicatedReferences = copyTopic(topic, {
            lessonIds: [...topic.lessonIds, topic.lessonIds[0]],
            quizIds: [...topic.quizIds, topic.quizIds[0]],
            challengeIds: [...topic.challengeIds, topic.challengeIds[0]],
            interviewConceptIds: [...topic.interviewConceptIds, topic.interviewConceptIds[0]],
            interviewQuestionIds: [...topic.interviewQuestionIds, topic.interviewQuestionIds[0]],
        });
        const referenceErrors = validateLearningTopics([duplicatedReferences], registries);
        expect(referenceErrors).toContain("Topic functions contains duplicate lesson reference: py-03-functions");
        expect(referenceErrors).toContain("Topic functions contains duplicate quiz reference: quiz-py-03");
        expect(referenceErrors).toContain("Topic functions contains duplicate challenge reference: js-sum-array");
        expect(referenceErrors).toContain(
            "Topic functions contains duplicate interview concept reference: javascript-closures",
        );
        expect(referenceErrors).toContain(
            "Topic functions contains duplicate interview question reference: javascript-q-closure",
        );
    });

    it("rejects references to missing lessons, quizzes, challenges, concepts, or questions", () => {
        const invalidTopic = copyTopic(LEARNING_TOPICS[0], {
            lessonIds: ["missing-lesson"],
            quizIds: ["missing-quiz"],
            challengeIds: ["missing-challenge"],
            interviewConceptIds: ["missing-concept"],
            interviewQuestionIds: ["missing-question"],
        });
        const errors = validateLearningTopics([invalidTopic], registries);

        expect(errors).toContain("Topic functions references missing lesson: missing-lesson");
        expect(errors).toContain("Topic functions references missing quiz: missing-quiz");
        expect(errors).toContain("Topic functions references missing challenge: missing-challenge");
        expect(errors).toContain("Topic functions references missing interview concept: missing-concept");
        expect(errors).toContain("Topic functions references missing interview question: missing-question");
    });
});

describe("learning journey evidence and recommendations", () => {
    const now = Date.parse("2026-12-03T00:00:00.000Z");
    const topic = LEARNING_TOPICS[0];
    const questionId = topic.interviewQuestionIds[0];

    function completeAllLessons(studySpace) {
        for (const course of COURSES) {
            for (const lesson of course.lessons) {
                studySpace.progress.lessons[lesson.id] = { completed: true };
            }
        }
    }

    it("keeps learned practiced and recalled evidence separate", () => {
        const studySpace = createDefaultStudySpace();
        studySpace.progress.lessons["py-03-functions"] = { completed: true };
        studySpace.progress.quizzes["quiz-py-03"] = { bestScore: 6, total: 10 };
        studySpace.codingAttempts["js-sum-array"] = {
            attempts: 2,
            bestPassed: 3,
            total: 3,
            lastStatus: "failed",
            history: [{ status: "failed", passed: 2, total: 3 }],
        };
        studySpace.reviewSchedule[questionId] = { rating: "hard", dueAt: now + 1000 };

        expect(getTopicEvidence(studySpace)).toEqual([
            {
                topicId: "functions",
                title: "Functions",
                learned: {
                    lessons: [{ id: "py-03-functions", completed: true }],
                    quizzes: [{ id: "quiz-py-03", bestScorePercent: 60 }],
                },
                practiced: [
                    {
                        challengeId: "js-sum-array",
                        attemptCount: 2,
                        latestStatus: "failed",
                        latestPassed: 2,
                        latestTotal: 3,
                        bestPassed: 2,
                        bestTotal: 3,
                    },
                    {
                        challengeId: "py-sum-list",
                        attemptCount: 0,
                        latestStatus: null,
                        latestPassed: null,
                        latestTotal: null,
                        bestPassed: null,
                        bestTotal: null,
                    },
                    {
                        challengeId: "ts-sum-array",
                        attemptCount: 0,
                        latestStatus: null,
                        latestPassed: null,
                        latestTotal: null,
                        bestPassed: null,
                        bestTotal: null,
                    },
                ],
                recalled: [{ questionId, lastRating: "hard", dueAt: now + 1000 }],
            },
        ]);
    });

    it("uses history instead of contradictory legacy challenge fields", () => {
        const studySpace = createDefaultStudySpace();
        studySpace.codingAttempts["js-sum-array"] = {
            attempts: 2,
            lastStatus: "passed",
            lastPassed: 3,
            bestPassed: 3,
            bestTotal: 4,
            total: 4,
            history: [
                { passed: 2, total: 3 },
                { status: "failed", passed: 1, total: 3 },
            ],
        };

        expect(getTopicEvidence(studySpace)[0].practiced[0]).toMatchObject({
            latestStatus: null,
            latestPassed: 2,
            latestTotal: 3,
            bestPassed: 2,
            bestTotal: 3,
        });
    });

    it("prefers a previously rated due recall item", () => {
        const studySpace = createDefaultStudySpace();
        studySpace.reviewSchedule[questionId] = { rating: "good", dueAt: now };

        expect(selectNextStudyAction(studySpace, now)).toEqual({
            kind: "recall",
            topicId: "functions",
            contentId: questionId,
            title: "What does a closure retain, and when can that become a bug?",
            reason: "This interview question is due for review.",
            href: `/interview?tab=review&question=${questionId}`,
        });
    });

    it("recommends retry after the latest failed challenge", () => {
        const studySpace = createDefaultStudySpace();
        studySpace.codingAttempts["js-sum-array"] = {
            attempts: 1,
            bestPassed: 2,
            total: 3,
            lastStatus: "failed",
            history: [{ status: "failed", passed: 2, total: 3 }],
        };

        expect(selectNextStudyAction(studySpace, now)).toEqual({
            kind: "challenge",
            topicId: "functions",
            contentId: "js-sum-array",
            title: "Sum an Array",
            reason: "Your latest attempt passed 2 of 3 visible tests. Try this challenge again.",
            href: "/practice?challenge=js-sum-array",
        });
    });

    it("uses newest completed challenge outcome when attempt history mixes outcomes", () => {
        const studySpace = createDefaultStudySpace();
        studySpace.codingAttempts["js-sum-array"] = {
            attempts: 2,
            bestPassed: 3,
            total: 3,
            lastStatus: "failed",
            history: [
                { status: "passed", passed: 3, total: 3 },
                { status: "failed", passed: 1, total: 3 },
            ],
        };

        expect(selectNextStudyAction(studySpace, now)).toMatchObject({
            kind: "lesson",
            topicId: null,
            contentId: "py-intro",
            title: "Introduction to Python",
            reason: "Start with the first lesson in Python Fundamentals.",
            href: "/python/pythonIntro",
        });
    });

    it("uses legacy lastStatus when attempt history is absent", () => {
        const studySpace = createDefaultStudySpace();
        studySpace.codingAttempts["js-sum-array"] = {
            attempts: 1,
            bestPassed: 2,
            total: 3,
            lastStatus: "failed",
        };

        expect(selectNextStudyAction(studySpace, now)).toMatchObject({
            kind: "challenge",
            topicId: "functions",
            contentId: "js-sum-array",
            title: "Sum an Array",
            reason: "Your latest attempt did not pass all visible tests. Try this challenge again.",
            href: "/practice?challenge=js-sum-array",
        });
    });

    it("recommends lesson review below 70 percent", () => {
        const studySpace = createDefaultStudySpace();
        studySpace.progress.quizzes["quiz-py-03"] = { bestScore: 6, total: 10 };

        expect(selectNextStudyAction(studySpace, now)).toEqual({
            kind: "lesson",
            topicId: "functions",
            contentId: "py-03-functions",
            title: "Lesson 3: Functions",
            reason: "Your best quiz score for this topic is below 70%. Review the lesson and try the quiz again.",
            href: "/python/pylesson3",
        });
    });

    it("uses the next lesson for a fresh profile", () => {
        expect(selectNextStudyAction(createDefaultStudySpace(), now)).toMatchObject({
            kind: "lesson",
            topicId: null,
            contentId: "py-intro",
            title: "Introduction to Python",
            reason: "Start with the first lesson in Python Fundamentals.",
            href: "/python/pythonIntro",
        });
    });

    it("does not treat an unseen question as overdue", () => {
        const action = selectNextStudyAction(createDefaultStudySpace(), now);

        expect(action).toMatchObject({
            kind: "lesson",
            contentId: "py-intro",
            title: "Introduction to Python",
            reason: "Start with the first lesson in Python Fundamentals.",
            href: "/python/pythonIntro",
        });
        expect(action?.kind).not.toBe("recall");
    });

    it("breaks equal-priority ties deterministically", () => {
        const studySpace = createDefaultStudySpace();
        completeAllLessons(studySpace);
        studySpace.progress.quizzes["quiz-py-03"] = { bestScore: 8, total: 10 };
        studySpace.reviewSchedule[questionId] = { rating: "good", dueAt: now + 1000 };

        expect(selectNextStudyAction(studySpace, now)).toMatchObject({
            kind: "challenge",
            topicId: "functions",
            contentId: "js-sum-array",
            title: "Sum an Array",
            reason: "This mapped challenge has not been attempted yet.",
            href: "/practice?challenge=js-sum-array",
        });
    });

    it("offers interview browsing when no lesson or mapped action remains", () => {
        const studySpace = createDefaultStudySpace();
        completeAllLessons(studySpace);
        studySpace.progress.quizzes["quiz-py-03"] = { bestScore: 8, total: 10 };
        for (const challengeId of topic.challengeIds) {
            studySpace.codingAttempts[challengeId] = {
                attempts: 1,
                bestPassed: 3,
                total: 3,
                lastStatus: "passed",
                history: [{ status: "passed", passed: 3, total: 3 }],
            };
        }
        studySpace.reviewSchedule[questionId] = { rating: "good", dueAt: now + 1000 };

        expect(selectNextStudyAction(studySpace, now)).toEqual({
            kind: "interview",
            topicId: null,
            contentId: null,
            title: "Browse Interview Academy",
            reason: "Explore interview tracks and choose a topic to review.",
            href: "/interview",
        });
    });
});
