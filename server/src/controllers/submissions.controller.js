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

export async function listPending(req, res) {
    const submissions = await submissionsService.listPending();
    res.json(
        submissions.map((submission) => ({
            ...serializeSubmission(submission),
            title: submission.challenge.title,
            username: submission.user.username,
        })),
    );
}

export async function review(req, res) {
    const submission = await submissionsService.reviewSubmission(
        req.valid.params.id,
        req.user.id,
        req.body,
    );
    res.json({ submission: serializeSubmission(submission) });
}
