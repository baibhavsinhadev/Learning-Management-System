import { env } from "#app/config/env";

import { ERROR_CODES } from "#app/constants/error.constants";
import { HTTP_STATUS } from "#app/constants/http.constants";

import { AppError } from "#app/lib/app-error";
import { getLogger } from "#app/lib/request-context";

import type { AuthenticationResult } from "#app/modules/auth/auth.types";

import {
  verifyRefreshToken,
  signAccessToken,
  signRefreshToken,
  hashToken,
  compareTokenHashes,
} from "#app/modules/auth/utils/token";

import { SESSION_REVOCATION_REASONS } from "#app/modules/sessions/session.constants";

import {
  findSessionById,
  rotateSessionToken,
  revokeSession,
} from "#app/modules/sessions/session.repository";

import { findActiveUserById } from "#app/modules/users/user.repository";
import { toUserDTO } from "#app/modules/users/user.mapper";

async function refreshAuthentication(
  refreshToken: string,
): Promise<AuthenticationResult> {
  const logger = getLogger();
  const payload = verifyRefreshToken(refreshToken);
  const session = await findSessionById(payload.sid);

  if (!session || session.userId.toString() !== payload.sub) {
    throw new AppError({
      statusCode: HTTP_STATUS.UNAUTHORIZED,
      code: ERROR_CODES.INVALID_TOKEN,
      message: "Invalid authentication session.",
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

  const currentHash = hashToken(refreshToken);

  if (!compareTokenHashes(currentHash, session.refreshTokenHash)) {
    await revokeSession(payload.sid, SESSION_REVOCATION_REASONS.TOKEN_REUSE);

    logger.warn(
      {
        event: "auth.refresh.reuse_detected",
        sessionId: payload.sid,
        userId: payload.sub,
      },
      "Refresh token reuse detected.",
    );

    throw new AppError({
      statusCode: HTTP_STATUS.UNAUTHORIZED,
      code: ERROR_CODES.REFRESH_TOKEN_REUSED,
      message: "Authentication session is no longer valid.",
    });
  }

  const user = await findActiveUserById(payload.sub);
  if (!user) {
    await revokeSession(
      payload.sid,
      SESSION_REVOCATION_REASONS.ACCOUNT_DISABLED,
    );

    throw AppError.unauthorized("Authentication session is no longer valid.");
  }

  const nextRefreshToken = signRefreshToken(
    payload.sub,
    payload.sid,
    session.expiresAt,
  );

  const accessToken = signAccessToken(payload.sub, payload.sid);

  const rotated = await rotateSessionToken(
    payload.sid,
    currentHash,
    hashToken(nextRefreshToken),
  );

  if (!rotated) {
    await revokeSession(payload.sid, SESSION_REVOCATION_REASONS.TOKEN_REUSE);

    throw new AppError({
      statusCode: HTTP_STATUS.UNAUTHORIZED,
      code: ERROR_CODES.SESSION_REVOKED,
      message: "Authentication session is no longer valid.",
    });
  }

  logger.info(
    {
      event: "auth.refresh.completed",
      userId: payload.sub,
      sessionId: payload.sid,
    },
    "Authentication tokens refreshed.",
  );

  return {
    response: {
      user: toUserDTO(user),
      accessToken,
      tokenType: "Bearer",
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    },

    refreshToken: nextRefreshToken,
    refreshExpiresAt: session.expiresAt,
  };
}

export default refreshAuthentication;
