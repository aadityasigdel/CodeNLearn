import { prisma } from "../db/client.js";
import { conflict, notFound } from "../utils/errors.js";

export async function getProfile(userId) {
    const user = await prisma.user.findFirst({
        where: { id: userId, deletedAt: null },
    });
    if (!user) throw notFound("User not found");
    return user;
}

export async function updateProfile(userId, input) {
    const data = {};
    if (Object.hasOwn(input, "company")) data.company = input.company;
    if (Object.hasOwn(input, "bio")) data.bio = input.bio;
    if (Object.hasOwn(input, "phone")) data.phone = input.phone;
    if (Object.hasOwn(input, "profile_picture")) data.profilePicture = input.profile_picture;

    return prisma.$transaction(async (tx) => {
        const updated = await tx.user.updateMany({
            where: { id: userId, deletedAt: null },
            data,
        });
        if (updated.count !== 1) throw notFound("User not found");
        return tx.user.findFirst({ where: { id: userId, deletedAt: null } });
    });
}

export async function listUsers({ search, page, pageSize }) {
    const where = {
        deletedAt: null,
        ...(search
            ? {
                  OR: [
                      { username: { contains: search, mode: "insensitive" } },
                      { email: { contains: search, mode: "insensitive" } },
                  ],
              }
            : {}),
    };
    const [users, total] = await prisma.$transaction([
        prisma.user.findMany({
            where,
            orderBy: [{ createdAt: "asc" }, { id: "asc" }],
            skip: (page - 1) * pageSize,
            take: pageSize,
        }),
        prisma.user.count({ where }),
    ]);
    return { users, total };
}

export async function softDeleteUser(userId, actingUserId) {
    if (userId === actingUserId) throw conflict("You cannot delete your own account");

    return prisma.$transaction(async (tx) => {
        const user = await tx.user.findFirst({
            where: { id: userId, deletedAt: null },
            select: { id: true },
        });
        if (!user) throw notFound("User not found");

        const deletedAt = new Date();
        await tx.user.update({ where: { id: userId }, data: { deletedAt } });
        await tx.refreshToken.updateMany({
            where: { userId, revokedAt: null },
            data: { revokedAt: deletedAt },
        });
        await tx.studySpaceSnapshot.deleteMany({ where: { userId } });
        return { id: userId, deleted_at: deletedAt };
    });
}
