import * as usersService from "../services/users.service.js";
import { serializeUser } from "../utils/serializers.js";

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
    const result = await usersService.softDeleteUser(req.valid.params.id, req.user.id);
    res.json(result);
}
