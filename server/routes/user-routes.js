import { Router } from "express";
import { deleteUser, getUser, getUsers, resetPassword } from "../controllers/user-controller.js";
import { authorize, protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { idParamSchema, usersQuerySchema } from "../validation/schemas.js";

export const userRouter = Router();

userRouter.use(protect);
userRouter.get("/", authorize("admin", "advisor"), validate(usersQuerySchema), getUsers);
userRouter.get("/:id", validate(idParamSchema), getUser);
userRouter.delete("/:id", authorize("admin"), validate(idParamSchema), deleteUser);
userRouter.post("/:id/password-reset", authorize("admin"), validate(idParamSchema), resetPassword);
