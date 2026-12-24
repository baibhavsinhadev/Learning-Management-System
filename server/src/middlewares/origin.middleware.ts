import type { RequestHandler } from "express";

import { env } from "#app/config/env";

import { ERROR_CODES } from "#app/constants/error.constants";
import { HTTP_STATUS } from "#app/constants/http.constants";
import { SAFE_HTTP_METHODS } from "#app/constants/security.constants";

import { AppError } from "#app/lib/app-error";

export const originMiddleware: RequestHandler = (req, _res, next) => {
  if (SAFE_HTTP_METHODS.has(req.method)) {
    next();
    return;
  }

  const origin = req.get("Origin");

  if (origin && origin !== env.CLIENT_URL) {
    next(
      new AppError({
        statusCode: HTTP_STATUS.FORBIDDEN,
        code: ERROR_CODES.INVALID_ORIGIN,
        message: "Request origin is not allowed.",
      }),
    );

    return;
  }

  next();
};
