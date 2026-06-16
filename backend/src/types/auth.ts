import { UserRole } from "../models/User";

export interface JwtPayload {
  sub: string;
  role: UserRole;
  email: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthContext {
  id: string;
  role: UserRole;
  email: string;
}
