import * as service from "../services/assessments.service.js";
export async function list(_req, res) { res.json({ assessments: await service.listAssessments() }); }
export async function create(req, res) { res.status(201).json({ assessment: await service.createAssessment(req.body, req.user.id) }); }
export async function start(req, res) { res.status(201).json({ attempt: await service.startAttempt(req.valid.params.id, req.user.id) }); }
export async function submit(req, res) { res.json(await service.submitAttempt(req.valid.params.attemptId, req.user.id, req.body)); }
export async function history(req, res) { res.json({ attempts: await service.history(req.valid.params.id, req.user.id) }); }
