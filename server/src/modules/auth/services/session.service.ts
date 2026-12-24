import mongoose from "#app/config/mongoose";

import { env } from "#app/config/env";
import { getLogger } from "#app/lib/request-context";

import type { UserDTO } from "#app/modules/users/user.types";
import type { AuthenticationResult } from "#app/modules/auth/auth.types";

import {
  signAccessToken,
  signRefreshToken,
  hashToken,
} from "#app/modules/auth/utils/token";

import { createSession } from "#app/modules/sessions/session.repository";

async function createAuthenticationSession(
  user: UserDTO,
): Promise<AuthenticationResult> {
  const sessionId = new mongoose.Types.ObjectId();

  const expiresAt = new Date(
    Math.floor(Date.now() / 1000) * 1000 + env.JWT_REFRESH_EXPIRES_IN * 1000,
  );

  const accessToken = signAccessToken(user._id, sessionId.toString());

  const refreshToken = signRefreshToken(
    user._id,
    sessionId.toString(),
    expiresAt,
  );

  await createSession({
    _id: sessionId,
    userId: user._id,
    refreshTokenHash: hashToken(refreshToken),
    expiresAt,
  });

  getLogger().info(
    {
      event: "auth.session.created",
      userId: user._id,
      sessionId: sessionId.toString(),
    },
    "Authentication session created.",
  );

  return {
    response: {
      user,
      accessToken,
      tokenType: "Bearer",
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    },

    refreshToken,
    refreshExpiresAt: expiresAt,
  };
}

export default createAuthenticationSession;
