import { COURSES, getLessonById, getQuizById } from "../data/courses/index.js";
import { findInterviewQuestion, INTERVIEW_TRACKS } from "../data/interviews/index.js";
import { practiceChallenges } from "../data/practice/index.js";
import { LEARNING_TOPICS } from "../data/learningTopics.js";

const VALID_REVIEW_RATINGS = new Set(["again", "hard", "good", "easy"]);

function isObject(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getStudyData(studySpace) {
    const state = isObject(studySpace) ? studySpace : {};
    return {
        lessons: isObject(state.progress?.lessons) ? state.progress.lessons : {},
        quizzes: isObject(state.progress?.quizzes) ? state.progress.quizzes : {},
        codingAttempts: isObject(state.codingAttempts) ? state.codingAttempts : {},
        reviewSchedule: isObject(state.reviewSchedule) ? state.reviewSchedule : {},
    };
}

function getBestScorePercent(quizProgress) {
    if (
        !isObject(quizProgress) ||
        !Number.isFinite(quizProgress.bestScore) ||
        !Number.isFinite(quizProgress.total) ||
        quizProgress.total <= 0 ||
        quizProgress.bestScore < 0 ||
        quizProgress.bestScore > quizProgress.total
    ) {
        return null;
    }
    return (quizProgress.bestScore / quizProgress.total) * 100;
}

function getAttemptEvidence(attempt) {
    const record = isObject(attempt) ? attempt : {};
    const history = Array.isArray(record.history) ? record.history : [];
    const latest = isObject(history[0]) ? history[0] : null;
    const bestAttempt = history.reduce((best, entry) => {
        if (
            !isObject(entry) ||
            !Number.isFinite(entry.passed) ||
            (best && entry.passed <= best.passed)
        ) {
            return best;
        }
        return entry;
    }, null);
    const hasHistory = history.length > 0;
    const total = Number.isFinite(record.total)
        ? record.total
        : Number.isFinite(bestAttempt?.total)
          ? bestAttempt.total
          : null;

    return {
        attemptCount: Number.isFinite(record.attempts) && record.attempts >= 0
            ? record.attempts
            : history.length,
        latestStatus: hasHistory
            ? typeof latest?.status === "string"
                ? latest.status
                : null
            : typeof record.lastStatus === "string"
              ? record.lastStatus
              : null,
        latestPassed: hasHistory
            ? Number.isFinite(latest?.passed)
                ? latest.passed
                : null
            : Number.isFinite(record.lastPassed)
              ? record.lastPassed
              : null,
        latestTotal: hasHistory
            ? Number.isFinite(latest?.total)
                ? latest.total
                : null
            : total,
        bestPassed: hasHistory
            ? Number.isFinite(bestAttempt?.passed)
                ? bestAttempt.passed
                : null
            : Number.isFinite(record.bestPassed)
              ? record.bestPassed
              : null,
        bestTotal: hasHistory
            ? Number.isFinite(bestAttempt?.total)
                ? bestAttempt.total
                : null
            : Number.isFinite(record.bestTotal)
              ? record.bestTotal
              : Number.isFinite(record.total)
                ? record.total
                : null,
    };
}

export function getTopicEvidence(studySpace) {
    const { lessons, quizzes, codingAttempts, reviewSchedule } = getStudyData(studySpace);

    return LEARNING_TOPICS.map((topic) => ({
        topicId: topic.id,
        title: topic.title,
        learned: {
            lessons: topic.lessonIds.map((id) => ({
                id,
                completed: lessons[id]?.completed === true,
            })),
            quizzes: topic.quizIds.map((id) => ({
                id,
                bestScorePercent: getBestScorePercent(quizzes[id]),
            })),
        },
        practiced: topic.challengeIds.map((challengeId) => {
            const attempt = codingAttempts[challengeId];
            return {
                challengeId,
                ...getAttemptEvidence(attempt),
            };
        }),
        recalled: topic.interviewQuestionIds.map((questionId) => {
            const review = reviewSchedule[questionId];
            return {
                questionId,
                lastRating: typeof review?.rating === "string" ? review.rating : null,
                dueAt: Number.isFinite(review?.dueAt) ? review.dueAt : null,
            };
        }),
    }));
}

function makeLessonAction(lesson, topicId, reason) {
    return {
        kind: "lesson",
        topicId,
        contentId: lesson.id,
        title: lesson.title,
        reason,
        href: `/python/${lesson.slug}`,
    };
}

function makeChallengeAction(challenge, topicId, reason) {
    return {
        kind: "challenge",
        topicId,
        contentId: challenge.id,
        title: challenge.title,
        reason,
        href: `/practice?challenge=${challenge.id}`,
    };
}

function getLatestAttempt(challengeId, codingAttempts) {
    const record = codingAttempts[challengeId];
    if (!isObject(record)) return null;
    const history = Array.isArray(record.history) ? record.history : [];
    const latest = isObject(history[0]) ? history[0] : null;

    if (history.length > 0) {
        return latest;
    }
    if (typeof record.lastStatus === "string") {
        return {
            status: record.lastStatus,
            passed: Number.isFinite(record.lastPassed) ? record.lastPassed : null,
            total: Number.isFinite(record.total) ? record.total : null,
        };
    }
    return null;
}

function attemptFailedToPassVisibleTests(attempt) {
    if (!attempt) return false;
    if (
        Number.isFinite(attempt.passed) &&
        Number.isFinite(attempt.total) &&
        attempt.total > 0
    ) {
        return attempt.passed < attempt.total;
    }
    return attempt.status !== "passed";
}

function hasAttempt(challengeId, codingAttempts) {
    const record = codingAttempts[challengeId];
    if (!isObject(record)) return false;
    return (
        (Number.isFinite(record.attempts) && record.attempts > 0) ||
        (Array.isArray(record.history) && record.history.length > 0) ||
        typeof record.lastStatus === "string"
    );
}

function getReadyIncompleteLesson(lesson, lessons) {
    if (!lesson || lessons[lesson.id]?.completed === true) return false;
    return (Array.isArray(lesson.prerequisites) ? lesson.prerequisites : []).every(
        (prerequisiteId) => lessons[prerequisiteId]?.completed === true,
    );
}

function findNextLesson(lessons) {
    const mappedLessons = new Set();
    for (const topic of LEARNING_TOPICS) {
        for (const lessonId of topic.lessonIds) {
            mappedLessons.add(lessonId);
            const lesson = getLessonById(lessonId);
            if (getReadyIncompleteLesson(lesson, lessons)) {
                return {
                    lesson,
                    topicId: topic.id,
                };
            }
        }
    }

    for (const course of COURSES) {
        for (const lesson of course.lessons) {
            if (!mappedLessons.has(lesson.id) && getReadyIncompleteLesson(lesson, lessons)) {
                return { lesson, topicId: null };
            }
        }
    }
    return null;
}

export function selectNextStudyAction(studySpace, now = Date.now()) {
    if (!Number.isFinite(now)) {
        throw new Error("Study time must be a finite timestamp.");
    }

    const { lessons, quizzes, codingAttempts, reviewSchedule } = getStudyData(studySpace);
    const dueRecalls = [];

    for (const topic of LEARNING_TOPICS) {
        for (const questionId of topic.interviewQuestionIds) {
            const review = reviewSchedule[questionId];
            if (
                VALID_REVIEW_RATINGS.has(review?.rating) &&
                Number.isFinite(review.dueAt) &&
                review.dueAt <= now
            ) {
                dueRecalls.push({ topic, questionId, dueAt: review.dueAt });
            }
        }
    }
    dueRecalls.sort(
        (left, right) => left.dueAt - right.dueAt || left.questionId.localeCompare(right.questionId),
    );
    if (dueRecalls.length > 0) {
        const { topic, questionId } = dueRecalls[0];
        const interviewItem = findInterviewQuestion(questionId);
        if (interviewItem) {
            return {
                kind: "recall",
                topicId: topic.id,
                contentId: questionId,
                title: interviewItem.question.prompt,
                reason: "This interview question is due for review.",
                href: `/interview?tab=review&question=${questionId}`,
            };
        }
    }

    for (const topic of LEARNING_TOPICS) {
        for (const challengeId of topic.challengeIds) {
            const latestAttempt = getLatestAttempt(challengeId, codingAttempts);
            if (!attemptFailedToPassVisibleTests(latestAttempt)) continue;
            const challenge = practiceChallenges.find((item) => item.id === challengeId);
            if (!challenge) continue;

            const hasCounts =
                Number.isFinite(latestAttempt.passed) &&
                Number.isFinite(latestAttempt.total) &&
                latestAttempt.total > 0;
            const reason = hasCounts
                ? `Your latest attempt passed ${latestAttempt.passed} of ${latestAttempt.total} visible tests. Try this challenge again.`
                : "Your latest attempt did not pass all visible tests. Try this challenge again.";
            return makeChallengeAction(challenge, topic.id, reason);
        }
    }

    for (const topic of LEARNING_TOPICS) {
        for (const quizId of topic.quizIds) {
            const bestScorePercent = getBestScorePercent(quizzes[quizId]);
            if (bestScorePercent === null || bestScorePercent >= 70) continue;

            const quiz = getQuizById(quizId);
            const lesson = getLessonById(quiz?.lessonId) ||
                topic.lessonIds.map((lessonId) => getLessonById(lessonId)).find(Boolean);
            if (!lesson) continue;
            return makeLessonAction(
                lesson,
                topic.id,
                "Your best quiz score for this topic is below 70%. Review the lesson and try the quiz again.",
            );
        }
    }

    const nextLesson = findNextLesson(lessons);
    if (nextLesson) {
        const reason = nextLesson.lesson.id === COURSES[0]?.lessons[0]?.id
            ? `Start with the first lesson in ${COURSES[0].title}.`
            : "Continue with the next prerequisite-ready lesson.";
        return makeLessonAction(nextLesson.lesson, nextLesson.topicId, reason);
    }

    for (const topic of LEARNING_TOPICS) {
        for (const challengeId of topic.challengeIds) {
            if (hasAttempt(challengeId, codingAttempts)) continue;
            const challenge = practiceChallenges.find((item) => item.id === challengeId);
            if (!challenge) continue;
            return makeChallengeAction(
                challenge,
                topic.id,
                "This mapped challenge has not been attempted yet.",
            );
        }
    }

    for (const topic of LEARNING_TOPICS) {
        for (const questionId of topic.interviewQuestionIds) {
            const rating = reviewSchedule[questionId]?.rating;
            if (VALID_REVIEW_RATINGS.has(rating)) continue;
            const interviewItem = findInterviewQuestion(questionId);
            if (!interviewItem) continue;
            return {
                kind: "interview",
                topicId: topic.id,
                contentId: questionId,
                title: interviewItem.question.prompt,
                reason: "Try explaining this topic with a linked interview question.",
                href: `/interview/${interviewItem.track.id}`,
            };
        }
    }

    if (INTERVIEW_TRACKS.length > 0) {
        return {
            kind: "interview",
            topicId: null,
            contentId: null,
            title: "Browse Interview Academy",
            reason: "Explore interview tracks and choose a topic to review.",
            href: "/interview",
        };
    }

    if (LEARNING_TOPICS.length > 0) {
        return {
            kind: "interview",
            topicId: null,
            contentId: null,
            title: "Browse Interview Academy",
            reason: "Explore interview topics to continue your study journey.",
            href: "/interview",
        };
    }

    return null;
}
