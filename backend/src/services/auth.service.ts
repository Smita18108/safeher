import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";
import { AuthProvider, IUser, User } from "../models/User";
import { ApiError } from "../utils/ApiError";
import { comparePassword, hashPassword } from "../utils/password";
import { createAccessToken, createAuthTokens, createPasswordResetToken, verifyPasswordResetToken, verifyRefreshToken } from "../utils/jwt";
import { hashToken } from "../utils/crypto";
import { emailService } from "./email.service";

interface ClientMeta {
  deviceInfo?: string;
  ipAddress?: string;
}

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface GoogleOAuthInput {
  googleId: string;
  email: string;
  name: string;
  avatarUrl?: string;
}

const publicUser = (user: IUser) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  authProvider: user.authProvider,
  isEmailVerified: user.isEmailVerified,
  emergencyMode: user.emergencyMode,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt
});

const getTokenExpiry = (token: string): Date => {
  const decoded = jwt.decode(token) as { exp?: number } | null;
  if (!decoded?.exp) {
    return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  }

  return new Date(decoded.exp * 1000);
};

const issueAndStoreTokens = async (user: IUser, meta: ClientMeta) => {
  const tokens = createAuthTokens({
    sub: user._id.toString(),
    role: user.role,
    email: user.email
  });

  user.refreshTokens.push({
    tokenHash: hashToken(tokens.refreshToken),
    expiresAt: getTokenExpiry(tokens.refreshToken),
    createdAt: new Date(),
    deviceInfo: meta.deviceInfo,
    ipAddress: meta.ipAddress
  });

  user.lastLoginAt = new Date();
  await user.save();

  return tokens;
};

export const authService = {
  async register(input: RegisterInput, meta: ClientMeta) {
    const existingUser = await User.findOne({ email: input.email });
    if (existingUser) {
      throw new ApiError(StatusCodes.CONFLICT, "Email is already registered", "EMAIL_ALREADY_REGISTERED");
    }

    const user = await User.create({
      name: input.name,
      email: input.email,
      phone: input.phone,
      passwordHash: await hashPassword(input.password),
      authProvider: AuthProvider.Local
    });

    const hydratedUser = await User.findById(user._id).select("+refreshTokens");
    if (!hydratedUser) {
      throw new ApiError(StatusCodes.INTERNAL_SERVER_ERROR, "Unable to create user", "USER_CREATE_FAILED");
    }

    const tokens = await issueAndStoreTokens(hydratedUser, meta);

    return { user: publicUser(hydratedUser), tokens };
  },

  async login(input: LoginInput, meta: ClientMeta) {
    const user = await User.findOne({ email: input.email }).select("+passwordHash +refreshTokens");

    if (!user || !user.passwordHash) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid email or password", "INVALID_CREDENTIALS");
    }

    const isPasswordValid = await comparePassword(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid email or password", "INVALID_CREDENTIALS");
    }

    const tokens = await issueAndStoreTokens(user, meta);

    return { user: publicUser(user), tokens };
  },

  async refresh(refreshToken: string, meta: ClientMeta) {
    const payload = verifyRefreshToken(refreshToken);
    const user = await User.findById(payload.sub).select("+refreshTokens");

    if (!user) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid refresh token", "INVALID_REFRESH_TOKEN");
    }

    const tokenHash = hashToken(refreshToken);
    const storedToken = user.refreshTokens.find(
      (token) => token.tokenHash === tokenHash && !token.revokedAt && token.expiresAt > new Date()
    );

    if (!storedToken) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, "Refresh token is no longer valid", "REFRESH_TOKEN_REVOKED");
    }

    storedToken.revokedAt = new Date();
    const tokens = await issueAndStoreTokens(user, meta);

    return { user: publicUser(user), tokens };
  },

  async logout(refreshToken: string) {
    const tokenHash = hashToken(refreshToken);
    const user = await User.findOne({ "refreshTokens.tokenHash": tokenHash }).select("+refreshTokens");

    if (user) {
      const storedToken = user.refreshTokens.find((token) => token.tokenHash === tokenHash);
      if (storedToken && !storedToken.revokedAt) {
        storedToken.revokedAt = new Date();
        await user.save();
      }
    }
  },

  async forgotPassword(email: string) {
    const user = await User.findOne({ email }).select("+passwordResetTokenHash +passwordResetExpiresAt");
    if (!user) {
      return;
    }

    const resetToken = createPasswordResetToken({
      sub: user._id.toString(),
      role: user.role,
      email: user.email
    });

    user.passwordResetTokenHash = hashToken(resetToken);
    user.passwordResetExpiresAt = getTokenExpiry(resetToken);
    await user.save();

    await emailService.sendPasswordResetEmail(user.email, resetToken);
  },

  async resetPassword(token: string, password: string) {
    const payload = verifyPasswordResetToken(token);
    const user = await User.findById(payload.sub).select(
      "+passwordHash +passwordResetTokenHash +passwordResetExpiresAt +refreshTokens"
    );

    if (!user || user.passwordResetTokenHash !== hashToken(token)) {
      throw new ApiError(StatusCodes.BAD_REQUEST, "Password reset token is invalid", "INVALID_RESET_TOKEN");
    }

    if (!user.passwordResetExpiresAt || user.passwordResetExpiresAt < new Date()) {
      throw new ApiError(StatusCodes.BAD_REQUEST, "Password reset token has expired", "RESET_TOKEN_EXPIRED");
    }

    user.passwordHash = await hashPassword(password);
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpiresAt = undefined;
    user.refreshTokens.forEach((refreshToken) => {
      refreshToken.revokedAt = refreshToken.revokedAt ?? new Date();
    });
    await user.save();
  },

  async googleOAuthReadyLogin(input: GoogleOAuthInput, meta: ClientMeta) {
    const user = await User.findOneAndUpdate(
      { email: input.email },
      {
        $setOnInsert: {
          name: input.name,
          email: input.email,
          authProvider: AuthProvider.Google,
          isEmailVerified: true
        },
        $set: {
          googleId: input.googleId,
          authProvider: AuthProvider.Google
        }
      },
      { new: true, upsert: true }
    ).select("+refreshTokens");

    const accessToken = createAccessToken({
      sub: user._id.toString(),
      role: user.role,
      email: user.email
    });
    const tokens = await issueAndStoreTokens(user, meta);

    return { user: publicUser(user), tokens: { ...tokens, accessToken } };
  }
};

export { publicUser };
