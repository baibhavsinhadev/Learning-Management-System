import mongoose from "mongoose";

import { ERROR_CODES } from "#app/constants/error.constants";
import { HTTP_STATUS } from "#app/constants/http.constants";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import type {
  RegisterInput,
  RegisterResponse,
} from "#app/modules/auth/auth.types";

import { hashPassword } from "#app/modules/auth/utils/password";

import {
  createUser,
  userExistsByEmail,
  normalizeEmail,
} from "#app/modules/users/user.repository";

import { toUserDTO } from "#app/modules/users/user.mapper";

function createDuplicateEmailError(): AppError {
  return new AppError({
    statusCode: HTTP_STATUS.CONFLICT,
    code: ERROR_CODES.EMAIL_ALREADY_EXISTS,
    message: "An account with this email already exists.",
    details: {
      email: ["This email address is already registered."],
    },
  });
}

async function register(input: RegisterInput): Promise<RegisterResponse> {
  const logger = getLogger();
  const email = normalizeEmail(input.email);
  const existingUser = await userExistsByEmail(email);

  if (existingUser) {
    throw createDuplicateEmailError();
  }

  const hashedPassword = await hashPassword(input.password);

  try {
    const user = await createUser({
      name: input.name,
      email,
      hashedPassword,
      role: input.role,
    });

    logger.info(
      {
        event: "auth.registration.completed",
        userId: user._id.toString(),
        role: user.role,
      },
      "User registration completed.",
    );

    return toUserDTO(user);
  } catch (error: unknown) {
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000 &&
      error.keyPattern?.email === 1
    ) {
      throw createDuplicateEmailError();
    }

    throw error;
  }
}

export default register;
