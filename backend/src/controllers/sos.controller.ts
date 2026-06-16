import { StatusCodes } from "http-status-codes";
import { sosService } from "../services/sos.service";
import { sendSuccess } from "../utils/apiResponse";
import { asyncHandler } from "../utils/asyncHandler";

export const sosController = {
  activate: asyncHandler(async (req, res) => {
    const result = await sosService.activate(req.user!.id, req.body);
    return sendSuccess(res, StatusCodes.CREATED, "SOS activated", result);
  }),

  deactivate: asyncHandler(async (req, res) => {
    const result = await sosService.deactivate(req.user!.id, req.body);
    return sendSuccess(res, StatusCodes.OK, "SOS deactivated", result);
  })
};
