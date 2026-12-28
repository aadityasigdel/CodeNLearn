import { claimNextJob } from "./executionWorker.js";

const POLL_MS = 500;
let stopping = false;

async function poll() {
    if (stopping) return;
    const job = await claimNextJob();
    if (job) console.error(`Execution sandbox is not configured; job ${job.id} was claimed fail-closed.`);
    setTimeout(poll, POLL_MS).unref();
}

process.on("SIGTERM", () => { stopping = true; });
process.on("SIGINT", () => { stopping = true; });
poll().catch((error) => { console.error(error.message); process.exitCode = 1; });
