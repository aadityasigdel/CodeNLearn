import { extractClientContext } from "../middleware/security.js";
import * as submissionsService from "../services/submissions.service.js";
import { serializeSubmission } from "../utils/serializers.js";

export async function submit(req, res) {
    const { submission, created } = await submissionsService.submitSolution(
        req.user.id,
        req.valid.params.id,
        req.body.submitted_code,
    );
    res.status(created ? 201 : 200).json({ submission: serializeSubmission(submission) });
}

export async function listCompletedForUser(req, res) {
    const submissions = await submissionsService.listCompletedForUser(req.user.id);
    res.json(submissions.map(serializeSubmission));
}

function serializePendingItem(submission) {
    return {
        ...serializeSubmission(submission),
        title: submission.challenge.title,
        username: submission.user.username,
    };
}

export async function listPending(req, res) {
    const result = await submissionsService.listPending(req.valid?.query);
    if (Array.isArray(result)) {
        res.json(result.map(serializePendingItem));
        return;
    }
    res.json({
        ...result,
        items: result.items.map(serializePendingItem),
    });
}

export async function review(req, res) {
    const submission = await submissionsService.reviewSubmission(
        req.valid.params.id,
        req.user.id,
        req.body,
        extractClientContext(req),
    );
    res.json({ submission: serializeSubmission(submission) });
}
