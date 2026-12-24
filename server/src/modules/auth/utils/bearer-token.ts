import { ERROR_CODES } from "#app/constants/error.constants";
import { HTTP_STATUS } from "#app/constants/http.constants";

import { AppError } from "#app/lib/app-error";

import { AUTH_LIMITS } from "#app/modules/auth/auth.constants";

export function extractBearerToken(authorization: string | undefined): string {
  if (!authorization) {
    throw AppError.unauthorized("Authorization is required");
  }

  const match = /^Bearer +(\S+)$/i.exec(authorization);
  const token = match?.[1];

  if (!token || token.length > AUTH_LIMITS.ACCESS_TOKEN_MAX_LENGTH) {
    throw new AppError({
      statusCode: HTTP_STATUS.UNAUTHORIZED,
      code: ERROR_CODES.INVALID_TOKEN,
      message: "Invalid authorization header.",
    });
  }

  return token;
}
