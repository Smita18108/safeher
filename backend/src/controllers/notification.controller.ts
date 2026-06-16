import { StatusCodes } from "http-status-codes";
import { notificationService } from "../services/notification.service";
import { sendSuccess } from "../utils/apiResponse";
import { asyncHandler } from "../utils/asyncHandler";

export const notificationController = {
  create: asyncHandler(async (req, res) => {
    const notification = await notificationService.create(req.user!.id, req.body);
    return sendSuccess(res, StatusCodes.CREATED, "Notification created", notification);
  }),

  list: asyncHandler(async (req, res) => {
    const result = await notificationService.list(req.user!.id, {
      page: Number(req.query.page),
      limit: Number(req.query.limit),
      alertId: req.query.alertId as string | undefined
    });

    return sendSuccess(res, StatusCodes.OK, "Notifications fetched", result);
  })
};
