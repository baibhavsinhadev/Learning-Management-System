import type { RequestHandler } from "express";

import { env } from "#app/config/env";

import { ERROR_CODES } from "#app/constants/error.constants";
import { HTTP_STATUS } from "#app/constants/http.constants";
import { UNSAFE_OBJECT_KEYS } from "#app/constants/security.constants";

import { AppError } from "#app/lib/app-error";

export const queryGuardMiddleware: RequestHandler = (req, _res, next) => {
  const queryStart = req.originalUrl.indexOf("?");
  if (queryStart === -1) {
    next();
    return;
  }

  const rawQuery = req.originalUrl.slice(queryStart + 1);

  if (rawQuery.length > env.MAX_QUERY_LENGTH) {
    next(
      new AppError({
        statusCode: HTTP_STATUS.BAD_REQUEST,
        code: ERROR_CODES.INVALID_QUERY_PARAMETERS,
        message: "Query string is too large.",
      }),
    );

    return;
  }

  const params = new URLSearchParams(rawQuery);
  const seen = new Set<string>();

  let count = 0;
  for (const [key] of params) {
    count += 1;

    if (count > env.MAX_QUERY_PARAMETERS) {
      next(
        new AppError({
          statusCode: HTTP_STATUS.BAD_REQUEST,
          code: ERROR_CODES.INVALID_QUERY_PARAMETERS,
          message: "Too many query parameters.",
        }),
      );

      return;
    }

    if (!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(key) || UNSAFE_OBJECT_KEYS.has(key)) {
      next(
        new AppError({
          statusCode: HTTP_STATUS.BAD_REQUEST,
          code: ERROR_CODES.UNSAFE_QUERY_PARAMETER,
          message: "Unsupported query parameter name.",
        }),
      );

      return;
    }

    if (seen.has(key)) {
      next(
        new AppError({
          statusCode: HTTP_STATUS.BAD_REQUEST,
          code: ERROR_CODES.DUPLICATE_QUERY_PARAMETER,
          message: "Duplicate query parameters are not allowed.",
        }),
      );

      return;
    }

    seen.add(key);
  }

  next();
};
