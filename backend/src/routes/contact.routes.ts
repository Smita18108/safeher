import { Router } from "express";
import { contactController } from "../controllers/contact.controller";
import { authenticate } from "../middleware/auth";
import { validateRequest } from "../middleware/validateRequest";
import { contactIdParamSchema, createContactSchema, updateContactSchema } from "../validators/contact.validator";

const router = Router();

router.use(authenticate);

router.get("/", contactController.list);
router.post("/", validateRequest(createContactSchema), contactController.create);
router.patch("/:contactId", validateRequest(updateContactSchema), contactController.update);
router.delete("/:contactId", validateRequest(contactIdParamSchema), contactController.remove);

export const contactRoutes = router;
