function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

function idsFrom(items) {
    return new Set(
        items
            .filter((item) => isNonEmptyString(item?.id))
            .map((item) => item.id),
    );
}

function validateReferences(topic, field, label, availableIds, errors) {
    const topicLabel = isNonEmptyString(topic?.id) ? topic.id : "unknown topic";
    const references = topic?.[field];
    if (!Array.isArray(references)) {
        errors.push(`Topic ${topicLabel} must define ${field} as an array.`);
        return;
    }

    const seen = new Set();
    for (const id of references) {
        if (!isNonEmptyString(id)) {
            errors.push(`Topic ${topicLabel} contains an invalid ${label} reference.`);
            continue;
        }
        if (seen.has(id)) {
            errors.push(`Topic ${topicLabel} contains duplicate ${label} reference: ${id}`);
            continue;
        }
        seen.add(id);
        if (!availableIds.has(id)) {
            errors.push(`Topic ${topicLabel} references missing ${label}: ${id}`);
        }
    }
}

export function validateLearningTopics(
    topics,
    { courses = [], challenges = [], interviewTracks = [] } = {},
) {
    if (!Array.isArray(topics) || topics.length === 0) {
        return ["Learning topics must be a non-empty array."];
    }

    const coursesList = Array.isArray(courses) ? courses : [];
    const challengesList = Array.isArray(challenges) ? challenges : [];
    const interviewTracksList = Array.isArray(interviewTracks) ? interviewTracks : [];
    const lessonIds = idsFrom(coursesList.flatMap((course) => course?.lessons || []));
    const quizIds = idsFrom(coursesList.flatMap((course) => course?.quizzes || []));
    const challengeIds = idsFrom(challengesList);
    const interviewConceptIds = idsFrom(
        interviewTracksList.flatMap((track) => track?.concepts || []),
    );
    const interviewQuestionIds = idsFrom(
        interviewTracksList.flatMap((track) => track?.questions || []),
    );

    const errors = [];
    const topicIds = new Set();
    for (const topic of topics) {
        if (!isNonEmptyString(topic?.id)) {
            errors.push("Topic is missing a valid id.");
        } else if (topicIds.has(topic.id)) {
            errors.push(`Duplicate topic id: ${topic.id}`);
        } else {
            topicIds.add(topic.id);
        }

        const label = isNonEmptyString(topic?.id) ? topic.id : "unknown topic";
        if (!isNonEmptyString(topic?.title)) {
            errors.push(`Topic ${label} is missing a valid title.`);
        }

        validateReferences(topic, "lessonIds", "lesson", lessonIds, errors);
        validateReferences(topic, "quizIds", "quiz", quizIds, errors);
        validateReferences(topic, "challengeIds", "challenge", challengeIds, errors);
        validateReferences(
            topic,
            "interviewConceptIds",
            "interview concept",
            interviewConceptIds,
            errors,
        );
        validateReferences(
            topic,
            "interviewQuestionIds",
            "interview question",
            interviewQuestionIds,
            errors,
        );
    }

    return errors;
}
