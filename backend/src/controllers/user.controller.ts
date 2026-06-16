import { StatusCodes } from "http-status-codes";
import { UserRole } from "../models/User";
import { userService } from "../services/user.service";
import { sendSuccess } from "../utils/apiResponse";
import { asyncHandler } from "../utils/asyncHandler";

export const userController = {
  getMe: asyncHandler(async (req, res) => {
    const user = await userService.getMe(req.user!.id);
    return sendSuccess(res, StatusCodes.OK, "User profile fetched", user);
  }),

  updateMe: asyncHandler(async (req, res) => {
    const user = await userService.updateMe(req.user!.id, req.body);
    return sendSuccess(res, StatusCodes.OK, "User profile updated", user);
  }),

  listUsers: asyncHandler(async (req, res) => {
    const result = await userService.listUsers({
      page: Number(req.query.page),
      limit: Number(req.query.limit),
      search: req.query.search as string | undefined,
      role: req.query.role as UserRole | undefined
    });

    return sendSuccess(res, StatusCodes.OK, "Users fetched", result);
  }),

  getUserById: asyncHandler(async (req, res) => {
    const user = await userService.getUserById(req.params.userId);
    return sendSuccess(res, StatusCodes.OK, "User fetched", user);
  })
};
