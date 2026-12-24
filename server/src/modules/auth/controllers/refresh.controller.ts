import type { RequestHandler } from "express";

import { AppError } from "#app/lib/app-error";

import { AUTH_COOKIES } from "#app/modules/auth/auth.constants";

import { refreshAuthentication } from "#app/modules/auth/services/index";

import {
  setRefreshTokenCookie,
  clearRefreshTokenCookie,
} from "#app/modules/auth/utils/cookie";

import { normalizeError } from "#app/utils/normalize-error";

import { sendSuccess } from "#app/utils/api-response";

const refreshController: RequestHandler = async (req, res) => {
  const refreshToken: unknown = req.cookies?.[AUTH_COOKIES.REFRESH_TOKEN];

  if (typeof refreshToken !== "string" || refreshToken.length === 0) {
    throw AppError.unauthorized("Refresh token is required.");
  }

  try {
    const authentication = await refreshAuthentication(refreshToken);

    setRefreshTokenCookie(
      res,
      authentication.refreshToken,
      authentication.refreshExpiresAt,
    );

    sendSuccess(res, {
      message: "Authentication refreshed successfully.",
      data: authentication.response,
    });
  } catch (error: unknown) {
    const normalized = normalizeError(error);

    if (normalized.statusCode === 401) {
      clearRefreshTokenCookie(res);
    }

    throw error;
  }
};

export default refreshController;
