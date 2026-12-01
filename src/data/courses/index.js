import { PYTHON_FUNDAMENTALS_COURSE } from "./pythonFundamentals.js";

export const COURSES = [PYTHON_FUNDAMENTALS_COURSE];

export function getCourseById(courseId) {
    return COURSES.find((course) => course.id === courseId) || null;
}

export function getLessonBySlug(slug, courseId = "python-fundamentals") {
    const course = getCourseById(courseId);
    if (!course) return null;
    return course.lessons.find((lesson) => lesson.slug === slug) || null;
}

export function getLessonById(lessonId) {
    for (const course of COURSES) {
        const match = course.lessons.find((lesson) => lesson.id === lessonId);
        if (match) return match;
    }
    return null;
}

export function getQuizBySlug(slug, courseId = "python-fundamentals") {
    const course = getCourseById(courseId);
    if (!course) return null;
    return course.quizzes.find((quiz) => quiz.slug === slug) || null;
}

export function getQuizById(quizId) {
    for (const course of COURSES) {
        const match = course.quizzes.find((quiz) => quiz.id === quizId);
        if (match) return match;
    }
    return null;
}
