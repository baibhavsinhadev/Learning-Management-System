import type { RequestHandler } from "express";

import { getAuthContext } from "#app/middlewares/auth.middleware";

import { logout, logoutAll } from "#app/modules/auth/services/logout.service";
import { clearRefreshTokenCookie } from "#app/modules/auth/utils/cookie";

import { sendSuccess, sendNoContent } from "#app/utils/api-response";

export const logoutController: RequestHandler = async (req, res) => {
  const { userId, sessionId } = getAuthContext(req);
  await logout(userId, sessionId);

  clearRefreshTokenCookie(res);
  sendNoContent(res);
};

export const logoutAllController: RequestHandler = async (req, res) => {
  const { userId } = getAuthContext(req);
  const result = await logoutAll(userId);
  clearRefreshTokenCookie(res);

  sendSuccess(res, {
    message: "Logged out of all sessions successfully.",
    data: result,
  });
};
