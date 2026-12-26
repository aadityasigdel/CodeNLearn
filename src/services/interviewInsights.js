import { getLessonUrl } from "../data/courses/index";
const normalize = (value) => String(value || "").trim().toLocaleLowerCase();
const RATING_SCORE = { again: 0, hard: 50, good: 80, easy: 100 };

export function searchInterviewContent(tracks, query) {
    const term = normalize(query);
    if (!term || !Array.isArray(tracks)) return [];

    const results = [];
    for (const track of tracks) {
        for (const question of track.questions || []) {
            const searchable = [question.prompt, question.answer?.summary, ...(question.tags || [])]
                .map(normalize)
                .join(" ");
            if (searchable.includes(term)) {
                results.push({
                    id: question.id,
                    trackId: track.id,
                    trackTitle: track.title,
                    type: "question",
                    title: question.prompt,
                    excerpt: question.answer?.summary || "",
                });
            }
        }
        for (const concept of track.concepts || []) {
            const searchable = [concept.title, concept.summary, ...(concept.tags || [])].map(normalize).join(" ");
            if (searchable.includes(term)) {
                results.push({
                    id: concept.id,
                    trackId: track.id,
                    trackTitle: track.title,
                    type: "concept",
                    title: concept.title,
                    excerpt: concept.summary,
                });
            }
        }
    }
    return results;
}

function lessonSearchText(lesson) {
    const blockText = (lesson.blocks || []).flatMap((block) => {
        if (typeof block.text === "string") return [block.text];
        if (Array.isArray(block.items)) {
            return block.items.flatMap((item) => [item.label, item.text].filter(Boolean));
        }
        return [];
    });
    return [lesson.title, ...(lesson.objectives || []), ...blockText].filter(Boolean).join(" ");
}

export function searchLearningContent({ lessons = [], challenges = [], interviewTracks = [] } = {}, query) {
    const term = normalize(query);
    if (!term) return [];

    const results = [];
    for (const lesson of lessons) {
        if (normalize(lessonSearchText(lesson)).includes(term)) {
            results.push({
                id: `lesson:${lesson.id}`,
                contentId: lesson.id,
                type: "lesson",
                title: lesson.title,
                trackTitle: "Python Fundamentals",
                excerpt: lesson.objectives?.[0] || lesson.description || "",
                href: getLessonUrl(lesson),
            });
        }
    }

    for (const challenge of challenges) {
        if (normalize([challenge.title, challenge.description, challenge.language, challenge.difficulty].join(" ")).includes(term)) {
            results.push({
                id: `challenge:${challenge.id}`,
                contentId: challenge.id,
                type: "challenge",
                title: challenge.title,
                trackTitle: challenge.language,
                excerpt: challenge.description,
                href: `/practice?challenge=${encodeURIComponent(challenge.id)}`,
            });
        }
    }

    for (const track of interviewTracks) {
        for (const question of track.questions || []) {
            const searchable = [track.title, track.category, question.prompt, question.answer?.summary, ...(question.tags || [])]
                .filter(Boolean)
                .join(" ");
            if (normalize(searchable).includes(term)) {
                results.push({
                    id: `question:${question.id}`,
                    contentId: question.id,
                    type: "interview question",
                    trackId: track.id,
                    title: question.prompt,
                    trackTitle: track.title,
                    excerpt: question.answer?.summary || "",
                    href: `/interview/${track.id}`,
                });
            }
        }
    }

    return results;
}

export function calculateInterviewReadiness(tracks, studySpace) {
    if (!Array.isArray(tracks)) return [];

    return tracks.map((track) => {
        const quiz = studySpace?.progress?.quizzes?.[track.assessment?.id];
        const quizScore =
            Number.isFinite(quiz?.bestScore) && Number.isFinite(quiz?.total) && quiz.total > 0
                ? Math.round((quiz.bestScore / quiz.total) * 100)
                : null;
        const ratedQuestions = (track.questions || [])
            .map((question) => studySpace?.reviewSchedule?.[question.id]?.rating)
            .filter((rating) => Object.hasOwn(RATING_SCORE, rating));
        const recallScore = ratedQuestions.length
            ? Math.round(ratedQuestions.reduce((total, rating) => total + RATING_SCORE[rating], 0) / ratedQuestions.length)
            : null;
        const availableScores = [quizScore, recallScore].filter((score) => score !== null);
        const score = availableScores.length
            ? Math.round(availableScores.reduce((total, value) => total + value, 0) / availableScores.length)
            : null;

        return {
            trackId: track.id,
            title: track.title,
            score,
            quizScore,
            recallScore,
            ratedQuestions: ratedQuestions.length,
            needsReview:
                (quizScore !== null && quizScore < 70) ||
                (recallScore !== null && recallScore < 70),
        };
    });
}

export function selectMockInterviewQuestions(tracks, { count = 5, difficulty, random = Math.random } = {}) {
    const pool = (Array.isArray(tracks) ? tracks : []).flatMap((track) =>
        (track.questions || [])
            .filter((question) => !difficulty || question.difficulty === difficulty)
            .map((question) => ({ ...question, trackId: track.id, trackTitle: track.title })),
    );

    for (let index = pool.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(random() * (index + 1));
        [pool[index], pool[swapIndex]] = [pool[swapIndex], pool[index]];
    }

    const requestedCount = Number.isInteger(count) ? Math.max(1, count) : 5;
    return pool.slice(0, Math.min(requestedCount, pool.length));
}

export function summarizeMockInterview(questions, ratings, startedAt, finishedAt) {
    const safeRatings = Array.isArray(ratings) ? ratings : [];
    const questionIds = questions.map((question) => question.id);
    const ratedIds = new Set(safeRatings.map((entry) => entry.questionId));
    const attemptedQuestionIds = questionIds.filter((id) => ratedIds.has(id));
    const ratingTotal = safeRatings.reduce(
        (total, entry) => total + (Number.isInteger(entry.rating) && entry.rating >= 1 && entry.rating <= 4 ? entry.rating : 0),
        0,
    );
    return {
        id: `${finishedAt}-${questions.length}`,
        completedAt: new Date(finishedAt).toISOString(),
        durationSeconds: Math.max(0, Math.round((finishedAt - startedAt) / 1000)),
        questionCount: questions.length,
        attemptedQuestionIds,
        unattemptedQuestionIds: questionIds.filter((id) => !ratedIds.has(id)),
        overallRating: safeRatings.length ? Math.round(ratingTotal / safeRatings.length) : 0,
        trackIds: [...new Set(questions.map((question) => question.trackId))],
        questionIds,
        ratings: safeRatings,
    };
}
