"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";
import { userService } from "@/services/user.service";
import { AuthResult, User } from "@/types/domain";
import { tokenStorage } from "@/lib/storage";

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  login: (input: { email: string; password: string }) => Promise<User>;
  register: (input: { name: string; email: string; password: string; phone?: string }) => Promise<User>;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = React.createContext<AuthContextValue | null>(null);

function applySession(result: AuthResult) {
  tokenStorage.setSession(result.user, result.tokens);
  return result.user;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = React.useState<User | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  const refreshUser = React.useCallback(async () => {
    const token = tokenStorage.getAccessToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const profile = await userService.me();
      setUser(profile);
      tokenStorage.setUser(profile);
    } catch {
      setUser(tokenStorage.getUser());
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = React.useCallback(async (input: { email: string; password: string }) => {
    const result = await authService.login({ ...input, deviceInfo: navigator.userAgent });
    const nextUser = applySession(result);
    setUser(nextUser);
    return nextUser;
  }, []);

  const register = React.useCallback(async (input: { name: string; email: string; password: string; phone?: string }) => {
    const result = await authService.register(input);
    const nextUser = applySession(result);
    setUser(nextUser);
    return nextUser;
  }, []);

  const logout = React.useCallback(async () => {
    const refreshToken = tokenStorage.getRefreshToken();
    if (refreshToken) {
      try {
        await authService.logout(refreshToken);
      } catch {
        // Local logout still proceeds if the network request fails.
      }
    }

    tokenStorage.clear();
    setUser(null);
    router.push("/login");
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, refreshUser, logout }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
