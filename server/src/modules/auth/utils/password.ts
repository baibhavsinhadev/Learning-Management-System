import bcrypt from "bcrypt";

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
