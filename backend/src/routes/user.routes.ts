import { Router } from "express";
import { userController } from "../controllers/user.controller";
import { authenticate, authorize } from "../middleware/auth";
import { validateRequest } from "../middleware/validateRequest";
import { UserRole } from "../models/User";
import { listUsersSchema, updateMeSchema, userIdParamSchema } from "../validators/user.validator";

const router = Router();

router.use(authenticate);

router.get("/me", userController.getMe);
router.patch("/me", validateRequest(updateMeSchema), userController.updateMe);
router.get("/", authorize(UserRole.Admin), validateRequest(listUsersSchema), userController.listUsers);
router.get("/:userId", authorize(UserRole.Admin), validateRequest(userIdParamSchema), userController.getUserById);

export const userRoutes = router;
