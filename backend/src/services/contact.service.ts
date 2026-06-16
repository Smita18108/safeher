import { StatusCodes } from "http-status-codes";
import { EmergencyContact } from "../models/EmergencyContact";
import { ApiError } from "../utils/ApiError";

export const contactService = {
  async list(userId: string) {
    return EmergencyContact.find({ userId }).sort({ priority: 1, createdAt: -1 });
  },

  async create(userId: string, input: Record<string, unknown>) {
    return EmergencyContact.create({ ...input, userId });
  },

  async update(userId: string, contactId: string, input: Record<string, unknown>) {
    const contact = await EmergencyContact.findOneAndUpdate({ _id: contactId, userId }, input, {
      new: true,
      runValidators: true
    });

    if (!contact) {
      throw new ApiError(StatusCodes.NOT_FOUND, "Emergency contact not found", "CONTACT_NOT_FOUND");
    }

    return contact;
  },

  async remove(userId: string, contactId: string) {
    const contact = await EmergencyContact.findOneAndDelete({ _id: contactId, userId });
    if (!contact) {
      throw new ApiError(StatusCodes.NOT_FOUND, "Emergency contact not found", "CONTACT_NOT_FOUND");
    }
  }
};
