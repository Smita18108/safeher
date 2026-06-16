import { ErrorRequestHandler, RequestHandler } from "express";
import mongoose from "mongoose";
import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`, "ROUTE_NOT_FOUND"));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error";
  let code = error.code || "INTERNAL_SERVER_ERROR";
  let details = error.details;

  if (error instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = "Database validation failed";
    code = "DATABASE_VALIDATION_ERROR";
    details = error.errors;
  }

  if (error?.name === "MongoServerError" && error?.code === 11000) {
    statusCode = 409;
    message = "Duplicate resource";
    code = "DUPLICATE_RESOURCE";
    details = error.keyValue;
  }

  if (error?.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
    code = "INVALID_TOKEN";
  }

  if (error?.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired";
    code = "TOKEN_EXPIRED";
  }

  res.status(statusCode).json({
    success: false,
    message,
    error: {
      code,
      details: env.NODE_ENV === "production" ? undefined : details,
      stack: env.NODE_ENV === "production" ? undefined : error.stack
    }
  });
};
