const REQUIRED_TRACK_IDS = [
    "javascript",
    "typescript",
    "react",
    "node-express",
    "http-rest",
    "databases",
    "backend-security",
    "git-devops",
    "system-design",
];
const DIFFICULTIES = new Set(["Foundational", "Intermediate", "Senior/System"]);

function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

function addUniqueId(ids, id, label, errors) {
    if (!isNonEmptyString(id)) {
        errors.push(`${label} is missing an id.`);
    } else if (ids.has(id)) {
        errors.push(`Duplicate interview content id: ${id}`);
    } else {
        ids.add(id);
    }
}

export function validateInterviewTracks(tracks) {
    if (!Array.isArray(tracks) || tracks.length !== REQUIRED_TRACK_IDS.length) {
        return [`Interview Academy must define exactly ${REQUIRED_TRACK_IDS.length} tracks.`];
    }

    const errors = [];
    const ids = new Set();
    const trackIds = new Set();

    for (const track of tracks) {
        addUniqueId(trackIds, track?.id, "Interview track", errors);
        const label = isNonEmptyString(track?.id) ? track.id : "unknown track";

        if (track?.schemaVersion !== 1) {
            errors.push(`${label} has an unsupported schema version.`);
        }
        if (
            !isNonEmptyString(track?.title) ||
            !isNonEmptyString(track?.category) ||
            !isNonEmptyString(track?.description)
        ) {
            errors.push(`${label} must have a title, category, and description.`);
        }
        if (!["5A", "5B", "5C"].includes(track?.stage)) {
            errors.push(`${label} has an invalid stage.`);
        }
        if (!Array.isArray(track?.sources) || track.sources.length === 0) {
            errors.push(`${label} must include authoritative references.`);
        } else {
            for (const source of track.sources) {
                let validUrl = false;
                try {
                    const url = new URL(source?.url);
                    validUrl = url.protocol === "https:";
                } catch {
                    validUrl = false;
                }
                if (!isNonEmptyString(source?.title) || !validUrl) {
                    errors.push(`${label} contains an invalid source reference.`);
                }
            }
        }

        if (!Array.isArray(track?.concepts) || track.concepts.length < 3) {
            errors.push(`${label} must include at least 3 concept guides.`);
        } else {
            for (const concept of track.concepts) {
                addUniqueId(ids, concept?.id, `${label} concept`, errors);
                if (
                    !isNonEmptyString(concept?.title) ||
                    !isNonEmptyString(concept?.summary) ||
                    !isNonEmptyString(concept?.example) ||
                    !isNonEmptyString(concept?.exampleLanguage) ||
                    !isNonEmptyString(concept?.pitfall) ||
                    !Array.isArray(concept?.tags) ||
                    concept.tags.length === 0 ||
                    concept.tags.some((tag) => !isNonEmptyString(tag))
                ) {
                    errors.push(`${label} concept ${concept?.id || "?"} needs an explanation, example, pitfall, and tags.`);
                }
            }
        }

        if (!Array.isArray(track?.questions) || track.questions.length < 3) {
            errors.push(`${label} must include at least 3 interview questions.`);
        } else {
            for (const question of track.questions) {
                addUniqueId(ids, question?.id, `${label} question`, errors);
                const answer = question?.answer;
                if (
                    !isNonEmptyString(question?.prompt) ||
                    !DIFFICULTIES.has(question?.difficulty) ||
                    !Array.isArray(question?.tags) ||
                    question.tags.length === 0 ||
                    question.tags.some((tag) => !isNonEmptyString(tag)) ||
                    !isNonEmptyString(answer?.summary) ||
                    !isNonEmptyString(answer?.rationale) ||
                    !isNonEmptyString(answer?.tradeoffs) ||
                    !Array.isArray(question?.followUps) ||
                    question.followUps.length < 1 ||
                    question.followUps.length > 2 ||
                    question.followUps.some((followUp) => !isNonEmptyString(followUp))
                ) {
                    errors.push(`${label} question ${question?.id || "?"} is missing calibrated answer or follow-up content.`);
                }
            }
        }

        const assessment = track?.assessment;
        addUniqueId(ids, assessment?.id, `${label} assessment`, errors);
        if (
            !isNonEmptyString(assessment?.title) ||
            !Array.isArray(assessment?.questions) ||
            assessment.questions.length < 3 ||
            !Number.isInteger(assessment?.passingScore) ||
            assessment.passingScore < 1 ||
            assessment.passingScore > (assessment?.questions?.length || 0)
        ) {
            errors.push(`${label} assessment needs a title, passing score, and at least 3 questions.`);
        } else {
            for (const question of assessment.questions) {
                addUniqueId(ids, question?.id, `${label} assessment question`, errors);
                if (
                    !isNonEmptyString(question?.prompt) ||
                    !Array.isArray(question?.options) ||
                    question.options.length < 2 ||
                    question.options.some((option) => !isNonEmptyString(option)) ||
                    !Number.isInteger(question?.correctIndex) ||
                    question.correctIndex < 0 ||
                    question.correctIndex >= question.options.length ||
                    !isNonEmptyString(question?.explanation)
                ) {
                    errors.push(`${label} assessment question ${question?.id || "?"} is invalid.`);
                }
            }
        }
    }

    for (const requiredId of REQUIRED_TRACK_IDS) {
        if (!trackIds.has(requiredId)) errors.push(`Missing required interview track: ${requiredId}`);
    }

    return errors;
}
