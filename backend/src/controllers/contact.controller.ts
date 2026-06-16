import { StatusCodes } from "http-status-codes";
import { contactService } from "../services/contact.service";
import { sendSuccess } from "../utils/apiResponse";
import { asyncHandler } from "../utils/asyncHandler";

export const contactController = {
  list: asyncHandler(async (req, res) => {
    const contacts = await contactService.list(req.user!.id);
    return sendSuccess(res, StatusCodes.OK, "Emergency contacts fetched", contacts);
  }),

  create: asyncHandler(async (req, res) => {
    const contact = await contactService.create(req.user!.id, req.body);
    return sendSuccess(res, StatusCodes.CREATED, "Emergency contact created", contact);
  }),

  update: asyncHandler(async (req, res) => {
    const contact = await contactService.update(req.user!.id, req.params.contactId, req.body);
    return sendSuccess(res, StatusCodes.OK, "Emergency contact updated", contact);
  }),

  remove: asyncHandler(async (req, res) => {
    await contactService.remove(req.user!.id, req.params.contactId);
    return sendSuccess(res, StatusCodes.OK, "Emergency contact deleted");
  })
};
