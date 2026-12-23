import { delay } from "@/lib/mock-request";
import type { LoginCredentials, RegisterCredentials, User } from "@/types";

import MOCK_USER from "@/mocks/user.mock";

export const authService = {
  async getCurrentUser(): Promise<User | null> {
    await delay();
    return structuredClone(MOCK_USER);
  },

  async login(credentials: LoginCredentials): Promise<User> {
    await delay();
    return {
      ...structuredClone(MOCK_USER),
      email: credentials.email.trim(),
    };
  },

  async register(credentials: RegisterCredentials): Promise<User> {
    await delay();
    return {
      ...structuredClone(MOCK_USER),
      name: credentials.name.trim(),
      email: credentials.email.trim(),
      role: credentials.role,
    };
  },

  async logout(): Promise<void> {
    await delay();
    // Mock logout.
    // Real session termination will be implemented
    // when the backend is connected.
  },
};
