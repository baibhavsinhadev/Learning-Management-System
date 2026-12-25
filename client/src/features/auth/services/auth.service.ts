import { authenticate, endAuth, restoreAuth } from "@/lib/api-client";
import type { LoginCredentials, RegisterCredentials } from "@/types";

export const authService = {
  getCurrentUser: restoreAuth,
  login: (credentials: LoginCredentials) =>
    authenticate("/auth/login", credentials),
  register: (credentials: RegisterCredentials) =>
    authenticate("/auth/register", credentials),
  logout: endAuth,
};
