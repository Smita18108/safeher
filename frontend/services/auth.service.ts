import { apiRequest } from "@/lib/api-client";
import { AuthResult } from "@/types/domain";

export const authService = {
  register(input: { name: string; email: string; password: string; phone?: string }) {
    return apiRequest<AuthResult>("/auth/register", {
      method: "POST",
      auth: false,
      body: JSON.stringify(input)
    });
  },

  login(input: { email: string; password: string; deviceInfo?: string }) {
    return apiRequest<AuthResult>("/auth/login", {
      method: "POST",
      auth: false,
      body: JSON.stringify(input)
    });
  },

  logout(refreshToken: string) {
    return apiRequest<void>("/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refreshToken })
    });
  },

  forgotPassword(email: string) {
    return apiRequest<void>("/auth/forgot-password", {
      method: "POST",
      auth: false,
      body: JSON.stringify({ email })
    });
  }
};
