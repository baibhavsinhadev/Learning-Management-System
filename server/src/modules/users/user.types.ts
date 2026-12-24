import type { HydratedDocument, Types } from "mongoose";

import type {
  UserRole,
  RegistrationRole,
} from "#app/constants/roles.constants";

export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  hashedPassword: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt: Date | null;
  created_at: Date;
  updated_at: Date;
}

export type UserDocument = HydratedDocument<IUser>;

export interface CreateUserInput {
  name: string;
  email: string;
  hashedPassword: string;
  role: RegistrationRole;
}

export interface UserDTO {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export type UserAccountSource = Pick<
  IUser,
  "_id" | "name" | "email" | "role" | "created_at" | "updated_at"
>;

export type UserAuthRecord = Pick<
  IUser,
  | "_id"
  | "name"
  | "email"
  | "hashedPassword"
  | "role"
  | "isActive"
  | "created_at"
  | "updated_at"
>;
