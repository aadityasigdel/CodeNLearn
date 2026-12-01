/**
 * Build- and test-time schema validator for structured curriculum modules.
 */

function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

export function validateCurriculum(courses) {
    const errors = [];
    if (!Array.isArray(courses) || courses.length === 0) {
        return ["Courses array must be non-empty."];
    }

    const courseIds = new Set();
    const lessonIds = new Set();
    const quizIds = new Set();
    const questionIds = new Set();
    const slugs = new Set();

    for (const course of courses) {
        if (!isNonEmptyString(course?.id)) {
            errors.push("Course is missing a valid id.");
            continue;
        }
        if (courseIds.has(course.id)) {
            errors.push(`Duplicate course id: ${course.id}`);
        }
        courseIds.add(course.id);

        if (course.schemaVersion !== 1) {
            errors.push(`Course ${course.id} has invalid schemaVersion.`);
        }
        if (!isNonEmptyString(course.title)) {
            errors.push(`Course ${course.id} is missing title.`);
        }
        if (!Array.isArray(course.lessons) || course.lessons.length === 0) {
            errors.push(`Course ${course.id} must define at least one lesson.`);
            continue;
        }

        const courseLessonIds = new Set();
        const courseQuizMap = new Map();

        for (const quiz of course.quizzes || []) {
            if (!isNonEmptyString(quiz?.id)) {
                errors.push(`Course ${course.id} contains a quiz without id.`);
                continue;
            }
            if (quizIds.has(quiz.id)) {
                errors.push(`Duplicate quiz id: ${quiz.id}`);
            }
            quizIds.add(quiz.id);
            courseQuizMap.set(quiz.id, quiz);

            if (!isNonEmptyString(quiz.slug)) {
                errors.push(`Quiz ${quiz.id} is missing slug.`);
            } else if (slugs.has(quiz.slug)) {
                errors.push(`Duplicate slug: ${quiz.slug}`);
            } else {
                slugs.add(quiz.slug);
            }

            if (quiz.schemaVersion !== 1) {
                errors.push(`Quiz ${quiz.id} has invalid schemaVersion.`);
            }
            if (!isNonEmptyString(quiz.title)) {
                errors.push(`Quiz ${quiz.id} is missing title.`);
            }
            if (!Array.isArray(quiz.questions) || quiz.questions.length === 0) {
                errors.push(`Quiz ${quiz.id} must have at least one question.`);
                continue;
            }

            for (const q of quiz.questions) {
                if (!isNonEmptyString(q?.id)) {
                    errors.push(`Quiz ${quiz.id} has a question missing id.`);
                } else if (questionIds.has(q.id)) {
                    errors.push(`Duplicate question id: ${q.id}`);
                } else {
                    questionIds.add(q.id);
                }
                if (!isNonEmptyString(q?.prompt)) {
                    errors.push(`Question ${q?.id || "?"} in ${quiz.id} is missing prompt.`);
                }
                if (!Array.isArray(q?.options) || q.options.length < 2) {
                    errors.push(`Question ${q?.id || "?"} in ${quiz.id} must have at least 2 options.`);
                } else if (
                    typeof q.correctIndex !== "number" ||
                    !Number.isInteger(q.correctIndex) ||
                    q.correctIndex < 0 ||
                    q.correctIndex >= q.options.length
                ) {
                    errors.push(`Question ${q?.id || "?"} in ${quiz.id} has out-of-bounds correctIndex.`);
                }
                if (!isNonEmptyString(q?.explanation)) {
                    errors.push(`Question ${q?.id || "?"} in ${quiz.id} is missing explanation.`);
                }
            }
        }

        for (const lesson of course.lessons) {
            if (!isNonEmptyString(lesson?.id)) {
                errors.push(`Course ${course.id} contains a lesson without id.`);
                continue;
            }
            if (lessonIds.has(lesson.id)) {
                errors.push(`Duplicate lesson id: ${lesson.id}`);
            }
            lessonIds.add(lesson.id);
            courseLessonIds.add(lesson.id);

            if (!isNonEmptyString(lesson.slug)) {
                errors.push(`Lesson ${lesson.id} is missing slug.`);
            } else if (slugs.has(lesson.slug)) {
                errors.push(`Duplicate slug: ${lesson.slug}`);
            } else {
                slugs.add(lesson.slug);
            }

            if (lesson.schemaVersion !== 1) {
                errors.push(`Lesson ${lesson.id} has invalid schemaVersion.`);
            }
            if (lesson.courseId !== course.id) {
                errors.push(`Lesson ${lesson.id} courseId mismatch.`);
            }
            if (!isNonEmptyString(lesson.title)) {
                errors.push(`Lesson ${lesson.id} is missing title.`);
            }
            if (!Array.isArray(lesson.objectives) || lesson.objectives.length === 0) {
                errors.push(`Lesson ${lesson.id} must define learning objectives.`);
            }
            if (!Array.isArray(lesson.blocks) || lesson.blocks.length === 0) {
                errors.push(`Lesson ${lesson.id} must define content blocks.`);
            }
            if (lesson.quizId !== null) {
                const linkedQuiz = courseQuizMap.get(lesson.quizId);
                if (!linkedQuiz) {
                    errors.push(`Lesson ${lesson.id} references missing quizId: ${lesson.quizId}`);
                } else if (linkedQuiz.lessonId !== lesson.id) {
                    errors.push(`Quiz ${linkedQuiz.id} lessonId (${linkedQuiz.lessonId}) does not match ${lesson.id}.`);
                }
            }
        }

        // Validate prerequisites exist and are acyclic
        const prereqGraph = new Map();
        for (const lesson of course.lessons) {
            const prereqs = Array.isArray(lesson.prerequisites) ? lesson.prerequisites : [];
            for (const prereqId of prereqs) {
                if (!courseLessonIds.has(prereqId)) {
                    errors.push(`Lesson ${lesson.id} references missing prerequisite: ${prereqId}`);
                }
            }
            prereqGraph.set(lesson.id, prereqs);
        }

        const visiting = new Set();
        const visited = new Set();
        const hasCycle = (node) => {
            if (visiting.has(node)) return true;
            if (visited.has(node)) return false;
            visiting.add(node);
            for (const dep of prereqGraph.get(node) || []) {
                if (hasCycle(dep)) return true;
            }
            visiting.delete(node);
            visited.add(node);
            return false;
        };

        for (const lesson of course.lessons) {
            if (hasCycle(lesson.id)) {
                errors.push(`Prerequisite cycle detected involving lesson: ${lesson.id}`);
                break;
            }
        }
    }

    return errors;
}
