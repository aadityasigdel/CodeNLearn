import * as challengesService from "../services/challenges.service.js";
import { serializeChallenge } from "../utils/serializers.js";

export async function list(req, res) {
    const result = await challengesService.listChallenges(req.valid.query);
    if (Array.isArray(result)) {
        res.json(result.map(serializeChallenge));
        return;
    }
    res.json({ ...result, items: result.items.map(serializeChallenge) });
}

export async function create(req, res) {
    const challenge = await challengesService.createChallenge(req.body, req.user.id);
    res.status(201).json({ challenge: serializeChallenge(challenge) });
}

export async function update(req, res) {
    const challenge = await challengesService.updateChallenge(req.valid.params.id, req.body);
    res.json({ challenge: serializeChallenge(challenge) });
}

export async function remove(req, res) {
    await challengesService.deleteChallenge(req.valid.params.id);
    res.status(204).end();
}
