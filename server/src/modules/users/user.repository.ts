import { isObjectIdOrHexString } from "mongoose";

import { REGISTRATION_ROLES } from "#app/constants/roles.constants";

import { USER_ACCOUNT_FIELDS } from "./user.constants.js";

import { User } from "./user.model.js";

import type {
  CreateUserInput,
  UserAccountSource,
  UserAuthRecord,
  UserDocument,
} from "./user.types.js";

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function createUser(
  input: CreateUserInput,
): Promise<UserDocument> {
  if (!REGISTRATION_ROLES.includes(input.role)) {
    throw new Error("Invalid registration role.");
  }

  return User.create({
    name: input.name.trim(),
    email: normalizeEmail(input.email),
    hashedPassword: input.hashedPassword,
    role: input.role,
  });
}

export async function findUserById(
  userId: string,
): Promise<UserAccountSource | null> {
  if (!isObjectIdOrHexString(userId)) {
    return null;
  }

  return User.findById(userId)
    .select(USER_ACCOUNT_FIELDS)
    .lean<UserAccountSource>()
    .exec();
}

export async function findUserByEmail(
  email: string,
): Promise<UserAccountSource | null> {
  return User.findOne({
    email: normalizeEmail(email),
  })
    .select(USER_ACCOUNT_FIELDS)
    .lean<UserAccountSource>()
    .exec();
}

export async function findUserForAuthentication(
  email: string,
): Promise<UserAuthRecord | null> {
  return User.findOne({
    email: normalizeEmail(email),
  })
    .select("+hashedPassword +isActive")
    .lean<UserAuthRecord>()
    .exec();
}

export async function userExistsByEmail(email: string): Promise<boolean> {
  const user = await User.exists({
    email: normalizeEmail(email),
  });

  return user !== null;
}

export async function updateLastLogin(userId: string): Promise<void> {
  if (!isObjectIdOrHexString(userId)) {
    throw new Error("Invalid user identifier.");
  }

  await User.updateOne(
    { _id: userId },
    {
      $set: {
        lastLoginAt: new Date(),
      },
    },
    {
      runValidators: true,
    },
  ).exec();
}

export async function recordSuccessfulLogin(
  userId: string,
  currentPasswordHash: string,
  upgradedPasswordHash?: string,
): Promise<UserAccountSource | null> {
  if (!isObjectIdOrHexString(userId)) {
    return null;
  }

  const updates: {
    lastLoginAt: Date;
    hashedPassword?: string;
  } = {
    lastLoginAt: new Date(),
  };

  if (upgradedPasswordHash !== undefined) {
    updates.hashedPassword = upgradedPasswordHash;
  }

  return User.findOneAndUpdate(
    {
      _id: userId,
      isActive: true,
      hashedPassword: currentPasswordHash,
    },
    {
      $set: updates,
    },
    {
      new: true,
      runValidators: true,
    },
  )
    .select(USER_ACCOUNT_FIELDS)
    .lean<UserAccountSource>()
    .exec();
}

export async function findActiveUserById(
  userId: string,
): Promise<UserAccountSource | null> {
  if (!isObjectIdOrHexString(userId)) {
    return null;
  }

  return User.findOne({
    _id: userId,
    isActive: true,
  })
    .select(USER_ACCOUNT_FIELDS)
    .lean<UserAccountSource>()
    .exec();
}
