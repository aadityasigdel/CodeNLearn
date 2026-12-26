/* global process */
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { COURSES } from "../src/data/courses/index.js";
import { INTERVIEW_STUDY_MATERIALS } from "../src/data/interviews/studyMaterials.js";
import { PRACTICE_LANGUAGES, practiceChallenges } from "../src/data/practice/index.js";
import { INTERVIEW_TRACKS } from "../src/data/interviews/index.js";
import { LEARNING_TOPICS } from "../src/data/learningTopics.js";
import { validateCurriculum } from "../src/services/contentValidator.js";
import { validateInterviewTracks } from "../src/services/interviewValidator.js";
import { validateLearningTopics } from "../src/services/learningTopicValidator.js";
import { validatePracticeChallenges } from "../src/services/practiceValidator.js";

const errors = [
    ...validateCurriculum(COURSES).map((error) => `Curriculum: ${error}`),
    ...validatePracticeChallenges(practiceChallenges).map((error) => `Practice: ${error}`),
    ...validateInterviewTracks(INTERVIEW_TRACKS).map((error) => `Interview: ${error}`),
    ...validateLearningTopics(LEARNING_TOPICS, {
        courses: COURSES,
        challenges: practiceChallenges,
        interviewTracks: INTERVIEW_TRACKS,
    }).map((error) => `Learning topics: ${error}`),
    ...INTERVIEW_STUDY_MATERIALS.flatMap((material) => {
        const publicRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public");
        const target = path.resolve(publicRoot, material.href.replace(/^\/+/, ""));
        return existsSync(target) ? [] : [`Study materials: missing file ${material.href}`];
    }),
];

if (errors.length > 0) {
    console.error("Content validation failed:");
    for (const err of errors) {
        console.error(` - ${err}`);
    }
    process.exit(1);
}

const totalLessons = COURSES.reduce((sum, c) => sum + c.lessons.length, 0);
const totalQuizzes = COURSES.reduce((sum, c) => sum + c.quizzes.length, 0);
console.log(`Curriculum validation passed (${COURSES.length} course, ${totalLessons} lessons, ${totalQuizzes} quizzes).`);
console.log(
    `Practice validation passed (${PRACTICE_LANGUAGES.length} languages, ${practiceChallenges.length} challenges).`,
);
console.log(`Interview validation passed (${INTERVIEW_TRACKS.length} tracks).`);
console.log(`Study materials validation passed (${INTERVIEW_STUDY_MATERIALS.length} PDFs).`);
console.log(`Learning topic validation passed (${LEARNING_TOPICS.length} topics).`);
