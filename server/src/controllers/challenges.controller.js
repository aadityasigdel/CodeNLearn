import { sendCacheableJson } from "../middleware/httpCache.js";
import { extractClientContext } from "../middleware/security.js";
import * as challengesService from "../services/challenges.service.js";
import { serializeChallenge } from "../utils/serializers.js";

export async function list(req, res) {
    const result = await challengesService.listChallenges(req.valid.query);
    const payload = Array.isArray(result)
        ? result.map(serializeChallenge)
        : { ...result, items: result.items.map(serializeChallenge) };
    sendCacheableJson(req, res, payload, { maxAgeSeconds: 15, staleWhileRevalidateSeconds: 30, isPublic: true });
}

export async function create(req, res) {
    const challenge = await challengesService.createChallenge(req.body, req.user.id, extractClientContext(req));
    res.status(201).json({ challenge: serializeChallenge(challenge) });
}

export async function update(req, res) {
    const challenge = await challengesService.updateChallenge(
        req.valid.params.id,
        req.body,
        req.user.id,
        extractClientContext(req),
    );
    res.json({ challenge: serializeChallenge(challenge) });
}

export async function remove(req, res) {
    await challengesService.deleteChallenge(req.valid.params.id, req.user.id, extractClientContext(req));
    res.status(204).end();
}
