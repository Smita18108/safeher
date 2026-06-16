import { Router } from "express";
import { locationController } from "../controllers/location.controller";
import { authenticate } from "../middleware/auth";
import { validateRequest } from "../middleware/validateRequest";
import { createLocationEventSchema, listLocationEventsSchema } from "../validators/location.validator";

const router = Router();

router.use(authenticate);

router.get("/", validateRequest(listLocationEventsSchema), locationController.list);
router.post("/", validateRequest(createLocationEventSchema), locationController.create);

export const locationRoutes = router;
