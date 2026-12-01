/* global process */
import { COURSES } from "../src/data/courses/index.js";
import { validateCurriculum } from "../src/services/contentValidator.js";

const errors = validateCurriculum(COURSES);

if (errors.length > 0) {
    console.error("Curriculum validation failed:");
    for (const err of errors) {
        console.error(` - ${err}`);
    }
    process.exit(1);
}

const totalLessons = COURSES.reduce((sum, c) => sum + c.lessons.length, 0);
const totalQuizzes = COURSES.reduce((sum, c) => sum + c.quizzes.length, 0);
console.log(
    `Curriculum validation passed (${COURSES.length} course, ${totalLessons} lessons, ${totalQuizzes} quizzes).`
);
