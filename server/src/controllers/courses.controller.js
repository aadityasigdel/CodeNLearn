import * as coursesService from "../services/courses.service.js";

export async function list(req, res) { res.json(await coursesService.listCourses(req.valid.query)); }
export async function get(req, res) { res.json({ course: await coursesService.getCourse(req.valid.params.id) }); }
export async function create(req, res) { res.status(201).json({ course: await coursesService.createCourse(req.body, req.user.id) }); }
export async function update(req, res) { res.json({ course: await coursesService.updateCourse(req.valid.params.id, req.body, req.user.id) }); }
export async function enroll(req, res) { res.status(201).json({ enrollment: await coursesService.enroll(req.valid.params.id, req.user.id) }); }
export async function mine(req, res) { res.json({ enrollments: await coursesService.listEnrollments(req.user.id) }); }
