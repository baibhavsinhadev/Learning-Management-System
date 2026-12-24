import type { ErrorRequestHandler } from "express";

import { ERROR_CODES } from "#app/constants/error.constants";
import { HTTP_STATUS } from "#app/constants/http.constants";

import { getLogger } from "#app/lib/request-context";

import { sendError } from "#app/utils/api-response";
import { normalizeError } from "#app/utils/normalize-error";
import { getErrorDiagnostics } from "#app/utils/error-diagnostics";

export const errorMiddleware: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  next,
) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const appError = normalizeError(error);
  const isUnexpected = !appError.isOperational;

  const statusCode = isUnexpected
    ? HTTP_STATUS.INTERNAL_SERVER_ERROR
    : appError.statusCode;

  const code = isUnexpected ? ERROR_CODES.INTERNAL_SERVER_ERROR : appError.code;
  const message = isUnexpected ? "Internal server error." : appError.message;
  const logger = getLogger();

  if (statusCode >= 500) {
    logger.error(
      {
        event: "application.error",
        code,
        statusCode,
        isOperational: appError.isOperational,
        ...getErrorDiagnostics(error),
      },
      "Application error occurred.",
    );
  }

  res.setHeader("Cache-Control", "no-store");

  sendError(res, {
    statusCode,
    code,
    message,

    errors: !isUnexpected && statusCode < 500 ? appError.details : undefined,
  });
};
