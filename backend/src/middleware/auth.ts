import { NextFunction, Request, Response } from "express";
import { UserRole } from "../models/User";
import { ApiError } from "../utils/ApiError";
import { verifyAccessToken } from "../utils/jwt";

export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    next(new ApiError(401, "Authentication token is required", "AUTH_TOKEN_REQUIRED"));
    return;
  }

  const token = authorization.slice("Bearer ".length);
  const payload = verifyAccessToken(token);

  req.user = {
    id: payload.sub,
    role: payload.role,
    email: payload.email
  };

  next();
};

export const authorize =
  (...allowedRoles: UserRole[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, "Authentication is required", "AUTH_REQUIRED"));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new ApiError(403, "You do not have permission to access this resource", "FORBIDDEN"));
      return;
    }

    next();
  };
