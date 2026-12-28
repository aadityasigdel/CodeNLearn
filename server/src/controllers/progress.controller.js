import * as progressService from "../services/progress.service.js";
export async function updateLesson(req, res) { res.json({ progress: await progressService.setLessonProgress(req.user.id, req.body.lessonId, req.body.completed) }); }
export async function summary(req, res) { res.json({ summary: await progressService.learningSummary(req.user.id) }); }
