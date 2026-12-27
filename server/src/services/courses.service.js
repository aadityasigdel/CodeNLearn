import { prisma } from "../db/client.js";
import { conflict, notFound } from "../utils/errors.js";

function includeTree() { return { modules: { orderBy: { position: "asc" }, include: { lessons: { orderBy: { position: "asc" } } } } }; }

export async function listCourses({ status = "published", page = 1, pageSize = 20 }) {
    const where = { status };
    const [items, total] = await prisma.$transaction([
        prisma.course.findMany({ where, orderBy: [{ updatedAt: "desc" }, { id: "asc" }], skip: (page - 1) * pageSize, take: pageSize, include: includeTree() }),
        prisma.course.count({ where }),
    ]);
    return { items, page, pageSize, total, totalPages: Math.ceil(total / pageSize) };
}

export async function getCourse(id) {
    const course = await prisma.course.findFirst({ where: { id, status: "published" }, include: includeTree() });
    if (!course) throw notFound("Course not found");
    return course;
}

export async function createCourse(input, userId) {
    return prisma.course.create({ data: { slug: input.slug, title: input.title, description: input.description, status: input.status, createdBy: userId, modules: { create: input.modules.map((module) => ({ slug: module.slug, title: module.title, position: module.position, lessons: { create: module.lessons } })) } }, include: includeTree() });
}

export async function enroll(courseId, userId) {
    const course = await prisma.course.findFirst({ where: { id: courseId, status: "published" }, select: { id: true } });
    if (!course) throw notFound("Course not found");
    try { return await prisma.enrollment.create({ data: { courseId, userId }, include: { course: { include: includeTree() } } }); } catch (error) { if (error?.code === "P2002") throw conflict("Already enrolled in this course"); throw error; }
}

export async function listEnrollments(userId) { return prisma.enrollment.findMany({ where: { userId }, orderBy: { enrolledAt: "desc" }, include: { course: { include: includeTree() } } }); }
