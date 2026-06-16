import { Router } from "express";
import { notificationController } from "../controllers/notification.controller";
import { authenticate } from "../middleware/auth";
import { validateRequest } from "../middleware/validateRequest";
import { createNotificationSchema, listNotificationsSchema } from "../validators/notification.validator";

const router = Router();

router.use(authenticate);

router.get("/", validateRequest(listNotificationsSchema), notificationController.list);
router.post("/", validateRequest(createNotificationSchema), notificationController.create);

export const notificationRoutes = router;
