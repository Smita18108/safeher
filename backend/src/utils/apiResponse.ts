import { Response } from "express";

export interface ApiResponsePayload<T> {
  success: boolean;
  message: string;
  data?: T;
}

export const sendSuccess = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data?: T
): Response<ApiResponsePayload<T>> => {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
};
