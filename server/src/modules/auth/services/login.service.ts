import { ERROR_CODES } from "#app/constants/error.constants";
import { HTTP_STATUS } from "#app/constants/http.constants";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import { AUTH_MESSAGES } from "#app/modules/auth/auth.constants";

import type { LoginInput, LoginResponse } from "#app/modules/auth/auth.types";

import {
  hashPassword,
  verifyPassword,
  verifyDummyPassword,
  needsPasswordRehash,
} from "#app/modules/auth/utils/password";

import {
  findUserForAuthentication,
  normalizeEmail,
  recordSuccessfulLogin,
} from "#app/modules/users/user.repository";

import { toUserDTO } from "#app/modules/users/user.mapper";

function createInvalidCredentialsError(): AppError {
  return new AppError({
    statusCode: HTTP_STATUS.UNAUTHORIZED,
    code: ERROR_CODES.INVALID_CREDENTIALS,
    message: AUTH_MESSAGES.INVALID_CREDENTIALS,
  });
}

async function login(input: LoginInput): Promise<LoginResponse> {
  const logger = getLogger();

  const email = normalizeEmail(input.email);
  const user = await findUserForAuthentication(email);
  if (!user) {
    await verifyDummyPassword(input.password);
    throw createInvalidCredentialsError();
  }

  const isPasswordValid = await verifyPassword(
    input.password,
    user.hashedPassword,
  );

  if (!isPasswordValid || !user.isActive) {
    throw createInvalidCredentialsError();
  }

  let upgradedPasswordHash: string | undefined;
  if (needsPasswordRehash(user.hashedPassword)) {
    upgradedPasswordHash = await hashPassword(input.password);
  }

  const updatedUser = await recordSuccessfulLogin(
    user._id.toString(),
    user.hashedPassword,
    upgradedPasswordHash,
  );

  if (!updatedUser) {
    throw createInvalidCredentialsError();
  }

  logger.info(
    {
      event: "auth.login.completed",
      userId: updatedUser._id.toString(),
      role: updatedUser.role,
      passwordRehashed: upgradedPasswordHash !== undefined,
    },
    "User credentials verified successfully.",
  );

  return toUserDTO(updatedUser);
}

export default login;
