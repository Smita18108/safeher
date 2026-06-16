import { Router } from "express";
import { StatusCodes } from "http-status-codes";
import { sendSuccess } from "../utils/apiResponse";
import { authRoutes } from "./auth.routes";
import { userRoutes } from "./user.routes";
import { contactRoutes } from "./contact.routes";
import { alertRoutes } from "./alert.routes";
import { locationRoutes } from "./location.routes";
import { notificationRoutes } from "./notification.routes";
import { sosRoutes } from "./sos.routes";

const router = Router();

router.get("/health", (_req, res) => {
  return sendSuccess(res, StatusCodes.OK, "SafeHer API is healthy", {
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/contacts", contactRoutes);
router.use("/alerts", alertRoutes);
router.use("/locations", locationRoutes);
router.use("/notifications", notificationRoutes);
router.use("/sos", sosRoutes);

export const apiRoutes = router;
