import type { RequestHandler } from "express";

import { ERROR_CODES } from "#app/constants/error.constants";
import { HTTP_STATUS } from "#app/constants/http.constants";
import { JSON_CONTENT_TYPES } from "#app/constants/security.constants";

import { AppError } from "#app/lib/app-error";

export const requireJsonContentType: RequestHandler = (req, _res, next) => {
  if (!req.is(JSON_CONTENT_TYPES)) {
    next(
      new AppError({
        statusCode: HTTP_STATUS.UNSUPPORTED_MEDIA_TYPE,
        code: ERROR_CODES.UNSUPPORTED_MEDIA_TYPE,
        message: "Content-Type must be application/json.",
      }),
    );

    return;
  }

  next();
};

export const requireMultipartContentType: RequestHandler = (
  req,
  _res,
  next,
) => {
  if (!req.is("multipart/form-data")) {
    next(
      new AppError({
        statusCode: HTTP_STATUS.UNSUPPORTED_MEDIA_TYPE,
        code: ERROR_CODES.UNSUPPORTED_MEDIA_TYPE,
        message: "Content-Type must be multipart/form-data.",
      }),
    );

    return;
  }

  next();
};
