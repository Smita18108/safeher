import { apiRequest } from "@/lib/api-client";
import { Paginated } from "@/types/api";
import { User } from "@/types/domain";

export const userService = {
  me() {
    return apiRequest<User>("/users/me");
  },

  updateMe(input: { name?: string; phone?: string }) {
    return apiRequest<User>("/users/me", {
      method: "PATCH",
      body: JSON.stringify(input)
    });
  },

  list(params: { page?: number; limit?: number; search?: string } = {}) {
    const query = new URLSearchParams();
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    if (params.search) query.set("search", params.search);
    return apiRequest<Paginated<User>>(`/users?${query.toString()}`);
  },

  getById(userId: string) {
    return apiRequest<User>(`/users/${userId}`);
  }
};
