import type { ErrorRequestHandler } from "express";

import { ERROR_CODES } from "#app/constants/error.constants";
import { HTTP_STATUS } from "#app/constants/http.constants";

import { logger } from "#app/lib/logger";

import { getRequestId, sendError } from "#app/utils/api-response";
import { normalizeError } from "#app/utils/normalize-error";

export const errorMiddleware: ErrorRequestHandler = (
  error: unknown,
  req,
  res,
  next,
) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const appError = normalizeError(error);
  const requestId = getRequestId(res);
  const isUnexpected = !appError.isOperational;

  const statusCode = isUnexpected
    ? HTTP_STATUS.INTERNAL_SERVER_ERROR
    : appError.statusCode;

  const code = isUnexpected ? ERROR_CODES.INTERNAL_SERVER_ERROR : appError.code;
  const message = isUnexpected ? "Internal server error." : appError.message;

  const logContext = {
    requestId,
    method: req.method,
    statusCode,
    code,
    errorType: error instanceof Error ? error.name : "UnknownError",
  };

  if (statusCode >= 500) {
    logger.error(logContext, "Application request failed.");
  } else {
    logger.debug(logContext, "Request rejected.");
  }

  res.setHeader("Cache-Control", "no-store");

  sendError(res, {
    statusCode,
    code,
    message,
    errors: !isUnexpected && statusCode < 500 ? appError.details : undefined,
  });
};
