import { AuthTokens, User } from "@/types/domain";

const accessKey = "safeher_access_token";
const refreshKey = "safeher_refresh_token";
const userKey = "safeher_user";

export const tokenStorage = {
  getAccessToken() {
    if (typeof window === "undefined") {
      return null;
    }

    return window.localStorage.getItem(accessKey);
  },

  getRefreshToken() {
    if (typeof window === "undefined") {
      return null;
    }

    return window.localStorage.getItem(refreshKey);
  },

  getUser(): User | null {
    if (typeof window === "undefined") {
      return null;
    }

    const raw = window.localStorage.getItem(userKey);
    return raw ? (JSON.parse(raw) as User) : null;
  },

  setSession(user: User, tokens: AuthTokens) {
    window.localStorage.setItem(accessKey, tokens.accessToken);
    window.localStorage.setItem(refreshKey, tokens.refreshToken);
    window.localStorage.setItem(userKey, JSON.stringify(user));
    document.cookie = `${accessKey}=${tokens.accessToken}; path=/; max-age=900; SameSite=Lax`;
  },

  setUser(user: User) {
    window.localStorage.setItem(userKey, JSON.stringify(user));
  },

  clear() {
    window.localStorage.removeItem(accessKey);
    window.localStorage.removeItem(refreshKey);
    window.localStorage.removeItem(userKey);
    document.cookie = `${accessKey}=; path=/; max-age=0; SameSite=Lax`;
  }
};
