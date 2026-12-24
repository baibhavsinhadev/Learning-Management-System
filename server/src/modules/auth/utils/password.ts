import bcrypt from "bcrypt";

import { randomBytes } from "node:crypto";

import { env } from "#app/config/env";

import { ERROR_CODES } from "#app/constants/error.constants";
import { HTTP_STATUS } from "#app/constants/http.constants";

import { AppError } from "#app/lib/app-error";

import { USER_LIMITS } from "#app/modules/users/user.constants";

export function isPasswordLengthValid(password: string): boolean {
  return (
    [...password].length >= USER_LIMITS.PASSWORD_MIN_LENGTH &&
    Buffer.byteLength(password, "utf-8") <= USER_LIMITS.PASSWORD_MAX_BYTES
  );
}

export async function hashPassword(password: string): Promise<string> {
  if (!isPasswordLengthValid(password)) {
    throw new AppError({
      statusCode: HTTP_STATUS.BAD_REQUEST,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Invalid password length",
      details: {
        password: [
          `Password must contain atleast ${USER_LIMITS.PASSWORD_MIN_LENGTH} characters and must not exceed ${USER_LIMITS.PASSWORD_MAX_BYTES} UTF-8 bytes`,
        ],
      },
    });
  }

  return bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  hashedPassword: string,
): Promise<boolean> {
  if (Buffer.byteLength(password, "utf8") > USER_LIMITS.PASSWORD_MAX_BYTES) {
    return false;
  }

  return bcrypt.compare(password, hashedPassword);
}

export function needsPasswordRehash(hashedPassword: string): boolean {
  return bcrypt.getRounds(hashedPassword) < env.BCRYPT_SALT_ROUNDS;
}

let dummyPasswordHashPromise: Promise<string> | undefined;
function getDummyPasswordHash(): Promise<string> {
  dummyPasswordHashPromise ??= bcrypt
    .hash(randomBytes(32).toString("hex"), env.BCRYPT_SALT_ROUNDS)
    .catch((error: unknown) => {
      dummyPasswordHashPromise = undefined;
      throw error;
    });

  return dummyPasswordHashPromise;
}

export async function initializePasswordUtilities(): Promise<void> {
  await getDummyPasswordHash();
}

export async function verifyDummyPassword(password: string): Promise<void> {
  const dummyPasswordHash = await getDummyPasswordHash();

  await verifyPassword(password, dummyPasswordHash);
}
