import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import type { SessionParams } from "#app/modules/auth/auth.types";

import {
  getSessions,
  revokeUserSession,
} from "#app/modules/auth/services/session.service";

import { clearRefreshTokenCookie } from "#app/modules/auth/utils/cookie";

import { sendSuccess, sendNoContent } from "#app/utils/api-response";

export const getSessionsController: RequestHandler = async (req, res) => {
  const { userId, sessionId } = getAuthContext(req);

  const sessions = await getSessions(userId, sessionId);
  sendSuccess(res, {
    message: "Active sessions retrieved successfully.",
    data: sessions,
  });
};

export const revokeSessionController: RequestHandler = async (req, res) => {
  const auth = getAuthContext(req);

  const { sessionId } = res.locals.validated.params as SessionParams;
  await revokeUserSession(auth.userId, sessionId);

  if (sessionId === auth.sessionId) {
    clearRefreshTokenCookie(res);
  }

  sendNoContent(res);
};
