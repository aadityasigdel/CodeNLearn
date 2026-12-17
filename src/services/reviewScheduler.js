const REVIEW_RATINGS = new Set(["again", "hard", "good", "easy"]);
const DAY_IN_MS = 24 * 60 * 60 * 1000;

export function calculateNextReview(previous, rating, now = Date.now()) {
    if (!REVIEW_RATINGS.has(rating)) {
        throw new Error(`Unsupported review rating: ${String(rating)}`);
    }
    if (!Number.isFinite(now)) {
        throw new Error("Review time must be a finite timestamp.");
    }

    const repetitions = Number.isInteger(previous?.repetitions) && previous.repetitions >= 0
        ? previous.repetitions
        : 0;
    const previousInterval =
        Number.isInteger(previous?.intervalDays) && previous.intervalDays > 0
            ? previous.intervalDays
            : 0;
    const previousEase =
        Number.isFinite(previous?.easeFactor) && previous.easeFactor >= 1.3
            ? previous.easeFactor
            : 2.5;

    const easeAdjustment = { again: -0.2, hard: -0.15, good: 0, easy: 0.15 }[rating];
    const easeFactor = Math.min(2.8, Math.max(1.3, previousEase + easeAdjustment));
    let intervalDays;
    let nextRepetitions;

    if (rating === "again") {
        intervalDays = 1;
        nextRepetitions = 0;
    } else {
        nextRepetitions = repetitions + 1;
        if (rating === "hard") {
            intervalDays = repetitions === 0 ? 1 : Math.max(1, Math.round(previousInterval * 1.2));
        } else if (rating === "good") {
            intervalDays = repetitions === 0 ? 1 : repetitions === 1 ? 3 : Math.round(previousInterval * easeFactor);
        } else {
            intervalDays = repetitions === 0 ? 4 : repetitions === 1 ? 6 : Math.round(previousInterval * (easeFactor + 0.15));
        }
    }

    return {
        rating,
        intervalDays: Math.min(365, intervalDays),
        repetitions: nextRepetitions,
        easeFactor,
        dueAt: now + Math.min(365, intervalDays) * DAY_IN_MS,
        updatedAt: new Date(now).toISOString(),
    };
}

export function createReviewQueue(tracks, reviewSchedule = {}, now = Date.now()) {
    if (!Array.isArray(tracks) || !Number.isFinite(now)) return [];
    const schedule = reviewSchedule && typeof reviewSchedule === "object" ? reviewSchedule : {};

    return tracks
        .flatMap((track) =>
            (Array.isArray(track.questions) ? track.questions : []).map((question) => ({
                ...question,
                trackId: track.id,
                trackTitle: track.title,
                dueAt: Number.isFinite(schedule[question.id]?.dueAt)
                    ? schedule[question.id].dueAt
                    : 0,
            })),
        )
        .filter((question) => question.dueAt <= now)
        .sort((left, right) => left.dueAt - right.dueAt || left.id.localeCompare(right.id));
}
