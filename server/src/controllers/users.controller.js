import crypto from "node:crypto";
import { env } from "../config/env.js";
import { extractClientContext } from "../middleware/security.js";
import * as usersService from "../services/users.service.js";
import { serializeAuditLog, serializeUser } from "../utils/serializers.js";

export async function getMe(req, res) {
    res.json({ user: serializeUser(await usersService.getProfile(req.user.id)) });
}

export async function updateMe(req, res) {
    res.json({ user: serializeUser(await usersService.updateProfile(req.user.id, req.body)) });
}

export async function listUsers(req, res) {
    const { search, page, pageSize } = req.valid.query;
    const { users, total } = await usersService.listUsers({ search, page, pageSize });
    res.json({
        users: users.map(serializeUser),
        page,
        page_size: pageSize,
        total,
    });
}

export async function deleteUser(req, res) {
    const result = await usersService.softDeleteUser(
        req.valid.params.id,
        req.user.id,
        extractClientContext(req),
    );
    res.json(result);
}

export async function deleteMe(req, res) {
    const result = await usersService.softDeleteUser(
        req.user.id,
        req.user.id,
        extractClientContext(req),
        { allowSelf: true },
    );
    res.json(result);
}

export async function getAvatarUploadSignature(req, res) {
    if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
        return res.status(503).json({
            error: "Cloudinary image uploads are not configured on this server.",
        });
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "codenlearn/avatars";
    const publicId = `user_${req.user.id}`;
    const overwrite = "true";
    const invalidate = "true";
    const toSign = `folder=${folder}&invalidate=${invalidate}&overwrite=${overwrite}&public_id=${publicId}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`;
    const signature = crypto.createHash("sha1").update(toSign).digest("hex");

    return res.json({
        cloudName: env.CLOUDINARY_CLOUD_NAME,
        apiKey: env.CLOUDINARY_API_KEY,
        timestamp,
        signature,
        folder,
        publicId,
        overwrite,
        invalidate,
    });
}

export async function listAuditLogs(req, res) {
    const { event_type: eventType, page, pageSize } = req.valid.query;
    const result = await usersService.listAuditLogs({ eventType, page, pageSize });
    res.json({
        ...result,
        items: result.items.map(serializeAuditLog),
    });
}
