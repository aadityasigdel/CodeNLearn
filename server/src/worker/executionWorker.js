import { prisma } from "../db/client.js";
import { EXECUTION_POLICY, validateExecutionPolicy } from "./executionPolicy.js";

// Deliberately fail closed until a real container executor is supplied.
// This worker never evaluates learner source in the API or worker Node process.
export async function claimNextJob() {
    validateExecutionPolicy();
    return prisma.$transaction(async (tx) => {
        const job = await tx.executionJob.findFirst({ where: { status: "queued", language: "javascript" }, orderBy: [{ createdAt: "asc" }, { id: "asc" }] });
        if (!job) return null;
        return tx.executionJob.update({ where: { id: job.id }, data: { status: "running", startedAt: new Date(), errorCode: "SANDBOX_NOT_CONFIGURED" } });
    });
}

export function sandboxNotConfiguredResult() {
    return { status: "failed", errorCode: "SANDBOX_NOT_CONFIGURED", policy: EXECUTION_POLICY };
}
