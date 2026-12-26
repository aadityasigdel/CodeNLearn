import { Router } from "express";
import * as usersController from "../controllers/users.controller.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { profileUpdateBody, userIdParams, usersQuery } from "../schemas/users.schemas.js";

export function createUsersRouter() {
    const router = Router();

    router.get("/me", requireAuth, usersController.getMe);
    router.put("/me", requireAuth, validate({ body: profileUpdateBody }), usersController.updateMe);
    router.post("/me/avatar-signature", requireAuth, usersController.getAvatarUploadSignature);
    router.delete("/me", requireAuth, usersController.deleteMe);
    router.get("/", requireAuth, requireAdmin, validate({ query: usersQuery }), usersController.listUsers);
    router.delete("/:id", requireAuth, requireAdmin, validate({ params: userIdParams }), usersController.deleteUser);

    return router;
}
