import { prisma } from "../db/client.js";
import { notFound } from "../utils/errors.js";

export async function setLessonProgress(userId, lessonId, completed) {
    const lesson = await prisma.lesson.findUnique({ where: { id: lessonId }, select: { id: true } });
    if (!lesson) throw notFound("Lesson not found");
    const progress = await prisma.lessonProgress.upsert({ where: { userId_lessonId: { userId, lessonId } }, create: { userId, lessonId, completedAt: completed ? new Date() : null }, update: { completedAt: completed ? new Date() : null } });
    await prisma.learningActivity.create({ data: { userId, type: completed ? "lesson_completed" : "lesson_reopened", metadata: { lessonId } } });
    return progress;
}

export async function learningSummary(userId) {
    const [enrollments, completedLessons, assessmentAttempts, challengeAttempts, recentActivity] = await prisma.$transaction([
        prisma.enrollment.findMany({ where: { userId }, include: { course: { include: { modules: { include: { lessons: { select: { id: true } } } } } } } }),
        prisma.lessonProgress.count({ where: { userId, completedAt: { not: null } } }),
        prisma.assessmentAttempt.findMany({ where: { userId, status: "submitted" }, orderBy: { submittedAt: "desc" }, take: 100, select: { score: true, passed: true, submittedAt: true } }),
        prisma.submission.count({ where: { userId } }),
        prisma.learningActivity.findMany({ where: { userId }, orderBy: [{ createdAt: "desc" }, { id: "asc" }], take: 10, select: { type: true, metadata: true, createdAt: true } }),
    ]);
    const totalLessons = enrollments.reduce((total, enrollment) => total + enrollment.course.modules.reduce((moduleTotal, module) => moduleTotal + module.lessons.length, 0), 0);
    const averageAssessmentScore = assessmentAttempts.length ? Math.round(assessmentAttempts.reduce((sum, attempt) => sum + (attempt.score ?? 0), 0) / assessmentAttempts.length) : 0;
    return { coursesEnrolled: enrollments.length, completedLessons, totalLessons, completionPercentage: totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0, averageAssessmentScore, assessmentAttempts: assessmentAttempts.length, challengeAttempts, recentActivity };
}
