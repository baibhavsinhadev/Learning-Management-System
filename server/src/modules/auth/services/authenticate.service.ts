import { ERROR_CODES } from "#app/constants/error.constants";
import { HTTP_STATUS } from "#app/constants/http.constants";

import { AppError } from "#app/lib/app-error";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";
import { verifyAccessToken } from "#app/modules/auth/utils/token";

import { findSessionForAuthentication } from "#app/modules/sessions/session.repository";

import { findActiveUserById } from "#app/modules/users/user.repository";
import { toUserDTO } from "#app/modules/users/user.mapper";

async function authenticateAccessToken(
  accessToken: string,
): Promise<AuthenticationContext> {
  const payload = verifyAccessToken(accessToken);
  const session = await findSessionForAuthentication(payload.sid);

  if (!session || session.userId.toString() !== payload.sub) {
    throw new AppError({
      statusCode: HTTP_STATUS.UNAUTHORIZED,
      code: ERROR_CODES.INVALID_TOKEN,
      message: "Invalid authentication session",
    });
  }

  if (session.revokedAt) {
    throw new AppError({
      statusCode: HTTP_STATUS.UNAUTHORIZED,
      code: ERROR_CODES.SESSION_REVOKED,
      message: "Authentication session revoked.",
    });
  }

  if (session.expiresAt.getTime() <= Date.now()) {
    throw new AppError({
      statusCode: HTTP_STATUS.UNAUTHORIZED,
      code: ERROR_CODES.SESSION_EXPIRED,
      message: "Authentication session expired.",
    });
  }

  const user = await findActiveUserById(payload.sub);
  if (!user) {
    throw AppError.unauthorized("Authentication is no longer valid.");
  }

  return Object.freeze({
    userId: user._id.toString(),
    sessionId: session._id.toString(),
    user: Object.freeze(toUserDTO(user)),
  });
}

export default authenticateAccessToken;
