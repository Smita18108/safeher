import { StatusCodes } from "http-status-codes";
import { Request } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/apiResponse";
import { authService } from "../services/auth.service";

const clientMeta = (req: Request) => ({
  deviceInfo: req.body.deviceInfo,
  ipAddress: req.ip
});

export const authController = {
  register: asyncHandler(async (req, res) => {
    const result = await authService.register(req.body, clientMeta(req));
    return sendSuccess(res, StatusCodes.CREATED, "Registration successful", result);
  }),

  login: asyncHandler(async (req, res) => {
    const result = await authService.login(req.body, clientMeta(req));
    return sendSuccess(res, StatusCodes.OK, "Login successful", result);
  }),

  refresh: asyncHandler(async (req, res) => {
    const result = await authService.refresh(req.body.refreshToken, clientMeta(req));
    return sendSuccess(res, StatusCodes.OK, "Token refreshed", result);
  }),

  logout: asyncHandler(async (req, res) => {
    await authService.logout(req.body.refreshToken);
    return sendSuccess(res, StatusCodes.OK, "Logout successful");
  }),

  forgotPassword: asyncHandler(async (req, res) => {
    await authService.forgotPassword(req.body.email);
    return sendSuccess(res, StatusCodes.OK, "If the email exists, a reset link has been sent");
  }),

  resetPassword: asyncHandler(async (req, res) => {
    await authService.resetPassword(req.body.token, req.body.password);
    return sendSuccess(res, StatusCodes.OK, "Password reset successful");
  }),

  googleOAuthReadyLogin: asyncHandler(async (req, res) => {
    const result = await authService.googleOAuthReadyLogin(req.body, clientMeta(req));
    return sendSuccess(res, StatusCodes.OK, "Google OAuth login structure ready", result);
  })
};
