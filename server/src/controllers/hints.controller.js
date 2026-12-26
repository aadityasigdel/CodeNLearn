import * as hintsService from "../services/hints.service.js";

export async function getTokens(req, res) {
    const state = await hintsService.getHintTokens(req.user.id);
    res.set("Cache-Control", "no-store").json(state);
}

export async function consumeToken(req, res) {
    const state = await hintsService.consumeHintToken(req.user.id);
    res.set("Cache-Control", "no-store").json(state);
}
