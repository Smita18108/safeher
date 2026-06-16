import { Router } from "express";
import { authController } from "../controllers/auth.controller";
import { authRateLimiter } from "../middleware/rateLimiter";
import { validateRequest } from "../middleware/validateRequest";
import {
  forgotPasswordSchema,
  googleOAuthSchema,
  loginSchema,
  logoutSchema,
  refreshTokenSchema,
  registerSchema,
  resetPasswordSchema
} from "../validators/auth.validator";

const router = Router();

router.post("/register", authRateLimiter, validateRequest(registerSchema), authController.register);
router.post("/login", authRateLimiter, validateRequest(loginSchema), authController.login);
router.post("/refresh-token", authRateLimiter, validateRequest(refreshTokenSchema), authController.refresh);
router.post("/logout", validateRequest(logoutSchema), authController.logout);
router.post("/forgot-password", authRateLimiter, validateRequest(forgotPasswordSchema), authController.forgotPassword);
router.post("/reset-password", authRateLimiter, validateRequest(resetPasswordSchema), authController.resetPassword);

// Provider-ready endpoint. Replace this with real Google token verification when OAuth credentials are connected.
router.post("/google", authRateLimiter, validateRequest(googleOAuthSchema), authController.googleOAuthReadyLogin);

export const authRoutes = router;
