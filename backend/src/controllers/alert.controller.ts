import { StatusCodes } from "http-status-codes";
import { alertService } from "../services/alert.service";
import { sendSuccess } from "../utils/apiResponse";
import { asyncHandler } from "../utils/asyncHandler";

export const alertController = {
  list: asyncHandler(async (req, res) => {
    const alerts = await alertService.list(req.user!.id);
    return sendSuccess(res, StatusCodes.OK, "Alerts fetched", alerts);
  }),

  create: asyncHandler(async (req, res) => {
    const result = await alertService.create(req.user!.id, req.body);
    return sendSuccess(res, StatusCodes.CREATED, "Alert created", result);
  }),

  getById: asyncHandler(async (req, res) => {
    const alert = await alertService.getById(req.user!.id, req.params.alertId);
    return sendSuccess(res, StatusCodes.OK, "Alert fetched", alert);
  }),

  updateStatus: asyncHandler(async (req, res) => {
    const alert = await alertService.updateStatus(req.user!.id, req.params.alertId, req.body.status, req.body.location);
    return sendSuccess(res, StatusCodes.OK, "Alert status updated", alert);
  })
};
