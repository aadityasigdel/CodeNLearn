import { prisma } from "../db/client.js";
import { notFound } from "../utils/errors.js";

const learnerJobSelect = { id: true, language: true, status: true, stdout: true, stderr: true, exitCode: true, errorCode: true, createdAt: true, startedAt: true, finishedAt: true };

export async function enqueue(userId, input) {
    return prisma.executionJob.create({ data: { userId, language: input.language, source: input.source }, select: learnerJobSelect });
}

export async function getOwnedJob(userId, id) {
    const job = await prisma.executionJob.findFirst({ where: { id, userId }, select: learnerJobSelect });
    if (!job) throw notFound("Execution job not found");
    return job;
}

export async function listOwnedJobs(userId) { return prisma.executionJob.findMany({ where: { userId }, orderBy: [{ createdAt: "desc" }, { id: "asc" }], take: 50, select: learnerJobSelect }); }
