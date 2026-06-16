import crypto from "crypto";

export const createOpaqueToken = (): string => {
  return crypto.randomBytes(48).toString("hex");
};

export const hashToken = (token: string): string => {
  return crypto.createHash("sha256").update(token).digest("hex");
};
