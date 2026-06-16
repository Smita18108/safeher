import { StatusCodes } from "http-status-codes";
import { locationService } from "../services/location.service";
import { sendSuccess } from "../utils/apiResponse";
import { asyncHandler } from "../utils/asyncHandler";

export const locationController = {
  create: asyncHandler(async (req, res) => {
    const event = await locationService.create(req.user!.id, req.body);
    return sendSuccess(res, StatusCodes.CREATED, "Location event recorded", event);
  }),

  list: asyncHandler(async (req, res) => {
    const events = await locationService.list(req.user!.id, {
      alertId: req.query.alertId as string | undefined,
      sessionId: req.query.sessionId as string | undefined,
      limit: Number(req.query.limit)
    });

    return sendSuccess(res, StatusCodes.OK, "Location events fetched", events);
  })
};
