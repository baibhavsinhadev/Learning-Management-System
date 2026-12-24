import type { ErrorRequestHandler } from "express";

function getErrorStatus(error: unknown): number {
  if (typeof error !== "object" || error === null) {
    return 500;
  }

  const status =
    "statusCode" in error
      ? error.statusCode
      : "status" in error
        ? error.status
        : undefined;

  if (
    typeof status === "number" &&
    Number.isInteger(status) &&
    status >= 400 &&
    status <= 599
  ) {
    return status;
  }

  return 500;
}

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

  const status = getErrorStatus(error);
  const messages: Record<number, string> = {
    400: "Invalid request.",
    401: "Authentication required.",
    403: "Access denied.",
    404: "Resource not found.",
    413: "Request payload is too large.",
    415: "Unsupported media type.",
    429: "Too many requests.",
    500: "Internal server error.",
    503: "Service temporarily unavailable.",
  };

  if (status >= 500) {
    console.error("Request failed:", {
      requestId: res.locals.requestId,
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
  }

  res.status(status).json({
    success: false,
    message:
      messages[status] ??
      (status >= 500 ? "Internal server error." : "Request failed."),
    requestId: res.locals.requestId,
  });
};
