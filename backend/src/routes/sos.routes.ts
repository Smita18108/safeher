import { Router } from "express";
import { sosController } from "../controllers/sos.controller";
import { authenticate } from "../middleware/auth";
import { validateRequest } from "../middleware/validateRequest";
import { activateSosSchema, deactivateSosSchema } from "../validators/sos.validator";

const router = Router();

router.use(authenticate);

router.post("/activate", validateRequest(activateSosSchema), sosController.activate);
router.post("/deactivate", validateRequest(deactivateSosSchema), sosController.deactivate);

export const sosRoutes = router;
