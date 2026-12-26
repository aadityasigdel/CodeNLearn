import { PYTHON_FUNDAMENTALS_COURSE } from "./pythonFundamentals.js";
import {
    CPP_COURSE,
    CSHARP_COURSE,
    JAVASCRIPT_COURSE,
    LUA_COURSE,
    SQL_COURSE,
    TYPESCRIPT_COURSE,
} from "./languageCourses.js";

export const COURSES = [
    PYTHON_FUNDAMENTALS_COURSE,
    JAVASCRIPT_COURSE,
    CSHARP_COURSE,
    LUA_COURSE,
    CPP_COURSE,
    TYPESCRIPT_COURSE,
    SQL_COURSE,
];

export function getCourseById(courseId) {
    return COURSES.find((course) => course.id === courseId) || null;
}

export function getCourseBySlug(slug) {
    return COURSES.find((course) => course.slug === slug || course.id === slug) || null;
}

export function getCourseBasePath(courseOrId) {
    const course = typeof courseOrId === "string" ? getCourseById(courseOrId) : courseOrId;
    if (!course) return "/lessons";
    return course.id === "python-fundamentals" ? "/python" : `/lessons/${course.slug}`;
}

export function getLessonUrl(lesson) {
    if (!lesson) return "/lessons";
    return `${getCourseBasePath(lesson.courseId)}/${lesson.slug}`;
}

export function getQuizUrl(quiz) {
    if (!quiz) return "/lessons";
    const course = COURSES.find((item) => item.quizzes.some((entry) => entry.id === quiz.id));
    return course ? `${getCourseBasePath(course)}/${quiz.slug}` : "/lessons";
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
