import { prisma } from "../db/client.js";
import { conflict, notFound } from "../utils/errors.js";
const questionSelect = { id: true, prompt: true, options: true, explanation: true, position: true };
export async function listAssessments() { return prisma.assessment.findMany({ orderBy: { createdAt: "desc" }, include: { questions: { orderBy: { position: "asc" }, select: questionSelect } } }); }
export async function createAssessment(input, createdBy) { return prisma.assessment.create({ data: { title: input.title, description: input.description, passingScore: input.passingScore, retryLimit: input.retryLimit, createdBy, questions: { create: input.questions } }, include: { questions: { orderBy: { position: "asc" }, select: questionSelect } } }); }
export async function startAttempt(assessmentId, userId) {
    const assessment = await prisma.assessment.findUnique({ where: { id: assessmentId }, include: { questions: { orderBy: { position: "asc" }, select: questionSelect }, _count: { select: { attempts: true } } } });
    if (!assessment) throw notFound("Assessment not found");
    const attempts = await prisma.assessmentAttempt.count({ where: { assessmentId, userId, status: "submitted" } });
    if (attempts >= assessment.retryLimit) throw conflict("Assessment retry limit reached");
    return prisma.assessmentAttempt.create({ data: { assessmentId, userId }, include: { assessment: { select: { id: true, title: true, description: true, passingScore: true, questions: { orderBy: { position: "asc" }, select: questionSelect } } } } });
}
export async function submitAttempt(attemptId, userId, input) {
    return prisma.$transaction(async (tx) => {
        const attempt = await tx.assessmentAttempt.findFirst({ where: { id: attemptId, userId }, include: { assessment: { include: { questions: true } } } });
        if (!attempt) throw notFound("Assessment attempt not found");
        if (attempt.status !== "in_progress") throw conflict("Assessment attempt already submitted");
        const byId = new Map(attempt.assessment.questions.map((q) => [q.id, q]));
        if (input.answers.length !== byId.size || input.answers.some((answer) => !byId.has(answer.questionId))) throw conflict("Answers must include each assessment question exactly once");
        const answers = input.answers.map((answer) => { const question = byId.get(answer.questionId); return { questionId: question.id, selectedIndex: answer.selectedIndex, isCorrect: answer.selectedIndex === question.correctIndex }; });
        const score = answers.filter((answer) => answer.isCorrect).length;
        const passed = score >= attempt.assessment.passingScore;
        const updated = await tx.assessmentAttempt.update({ where: { id: attemptId }, data: { status: "submitted", score, passed, submittedAt: new Date(), answers: { create: answers } }, include: { answers: true } });
        return { attempt: updated, total: byId.size, passed, score };
    });
}
export async function history(assessmentId, userId) { return prisma.assessmentAttempt.findMany({ where: { assessmentId, userId, status: "submitted" }, orderBy: { submittedAt: "desc" }, select: { id: true, score: true, passed: true, startedAt: true, submittedAt: true } }); }
