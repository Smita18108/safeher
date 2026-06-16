import { Router } from "express";
import { alertController } from "../controllers/alert.controller";
import { authenticate } from "../middleware/auth";
import { validateRequest } from "../middleware/validateRequest";
import { alertIdParamSchema, createAlertSchema, updateAlertStatusSchema } from "../validators/alert.validator";

const router = Router();

router.use(authenticate);

router.get("/", alertController.list);
router.post("/", validateRequest(createAlertSchema), alertController.create);
router.get("/:alertId", validateRequest(alertIdParamSchema), alertController.getById);
router.patch("/:alertId/status", validateRequest(updateAlertStatusSchema), alertController.updateStatus);

export const alertRoutes = router;
