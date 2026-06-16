import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import { AuthTokens, JwtPayload } from "../types/auth";

const signToken = (payload: JwtPayload, secret: string, expiresIn: string): string => {
  return jwt.sign(payload, secret, { expiresIn } as SignOptions);
};

export const createAuthTokens = (payload: JwtPayload): AuthTokens => {
  return {
    accessToken: signToken(payload, env.JWT_ACCESS_SECRET, env.JWT_ACCESS_EXPIRES_IN),
    refreshToken: signToken(payload, env.JWT_REFRESH_SECRET, env.JWT_REFRESH_EXPIRES_IN)
  };
};

export const createAccessToken = (payload: JwtPayload): string => {
  return signToken(payload, env.JWT_ACCESS_SECRET, env.JWT_ACCESS_EXPIRES_IN);
};

export const createPasswordResetToken = (payload: JwtPayload): string => {
  return signToken(payload, env.JWT_PASSWORD_RESET_SECRET, env.JWT_PASSWORD_RESET_EXPIRES_IN);
};

export const verifyAccessToken = (token: string): JwtPayload => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;
};

export const verifyRefreshToken = (token: string): JwtPayload => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtPayload;
};

export const verifyPasswordResetToken = (token: string): JwtPayload => {
  return jwt.verify(token, env.JWT_PASSWORD_RESET_SECRET) as JwtPayload;
};
