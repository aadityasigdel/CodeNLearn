import * as jobs from "../services/executionJobs.service.js";
export async function create(req, res) { res.status(202).json({ job: await jobs.enqueue(req.user.id, req.body) }); }
export async function get(req, res) { res.json({ job: await jobs.getOwnedJob(req.user.id, req.valid.params.id) }); }
export async function list(req, res) { res.json({ jobs: await jobs.listOwnedJobs(req.user.id) }); }
