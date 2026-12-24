import type { ErrorRequestHandler } from "express";

import { ERROR_CODES } from "#app/constants/error.constants";
import { logger } from "#app/lib/logger";
import { normalizeError } from "#app/utils/normalize-error";

import type { ApiErrorResponse } from "#app/types/error.types";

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

  const requestId =
    typeof res.locals.requestId === "string" ? res.locals.requestId : "unknown";

  const isUnexpected = !appError.isOperational;
  const statusCode = isUnexpected ? 500 : appError.statusCode;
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

  const response: ApiErrorResponse = {
    success: false,
    message,
    code,
    requestId,
  };

  if (!isUnexpected && statusCode < 500 && appError.details) {
    response.errors = appError.details;
  }

  res.status(statusCode).json(response);
};
