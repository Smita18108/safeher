import { FilterQuery } from "mongoose";
import { StatusCodes } from "http-status-codes";
import { IUser, User, UserRole } from "../models/User";
import { ApiError } from "../utils/ApiError";
import { publicUser } from "./auth.service";

export const userService = {
  async getMe(userId: string) {
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(StatusCodes.NOT_FOUND, "User not found", "USER_NOT_FOUND");
    }

    return publicUser(user);
  },

  async updateMe(userId: string, input: Partial<Pick<IUser, "name" | "phone">>) {
    const user = await User.findByIdAndUpdate(userId, input, { new: true, runValidators: true });
    if (!user) {
      throw new ApiError(StatusCodes.NOT_FOUND, "User not found", "USER_NOT_FOUND");
    }

    return publicUser(user);
  },

  async listUsers(options: { page: number; limit: number; search?: string; role?: UserRole }) {
    const filter: FilterQuery<IUser> = {};

    if (options.search) {
      filter.$or = [
        { name: { $regex: options.search, $options: "i" } },
        { email: { $regex: options.search, $options: "i" } }
      ];
    }

    if (options.role) {
      filter.role = options.role;
    }

    const skip = (options.page - 1) * options.limit;
    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(options.limit),
      User.countDocuments(filter)
    ]);

    return {
      items: users.map(publicUser),
      pagination: {
        page: options.page,
        limit: options.limit,
        total,
        pages: Math.ceil(total / options.limit)
      }
    };
  },

  async getUserById(userId: string) {
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(StatusCodes.NOT_FOUND, "User not found", "USER_NOT_FOUND");
    }

    return publicUser(user);
  }
};
