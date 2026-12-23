import type { UserRole } from "./user.types";

export type AuthMode = "login" | "register";

export type RegistrationRole = Exclude<UserRole, "admin">;

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends LoginCredentials {
  name: string;
  role: RegistrationRole;
}

export interface AuthFields {
  name: string;
  email: string;
  password: string;
}

export type AuthErrors = Partial<Record<keyof AuthFields, string>>;
