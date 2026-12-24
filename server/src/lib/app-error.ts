import { ERROR_CODES } from "#app/constants/error.constants";

import type { ErrorCode } from "#app/constants/error.constants";
import type { AppErrorOptions, ErrorDetails } from "#app/types/error.types";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: ErrorCode;
  public readonly details: ErrorDetails | undefined;
  public readonly isOperational: boolean;

  constructor(options: AppErrorOptions) {
    super(options.message, {
      cause: options.cause,
    });

    this.name = "AppError";

    this.statusCode = options.statusCode;
    this.code = options.code;
    this.details = options.details;
    this.isOperational = options.isOperational ?? true;

    Error.captureStackTrace(this, AppError);
  }

  static badRequest(
    message = "Invalid request.",
    details?: ErrorDetails,
  ): AppError {
    return new AppError({
      statusCode: 400,
      code: ERROR_CODES.BAD_REQUEST,
      message,
      details,
    });
  }

  static validation(
    details: ErrorDetails,
    message = "Request validation failed.",
  ): AppError {
    return new AppError({
      statusCode: 400,
      code: ERROR_CODES.VALIDATION_ERROR,
      message,
      details,
    });
  }

  static unauthorized(message = "Authentication required."): AppError {
    return new AppError({
      statusCode: 401,
      code: ERROR_CODES.UNAUTHORIZED,
      message,
    });
  }

  static forbidden(
    message = "You do not have permission to perform this action.",
  ): AppError {
    return new AppError({
      statusCode: 403,
      code: ERROR_CODES.FORBIDDEN,
      message,
    });
  }

  static notFound(message = "Resource not found."): AppError {
    return new AppError({
      statusCode: 404,
      code: ERROR_CODES.NOT_FOUND,
      message,
    });
  }

  static conflict(message = "Resource already exists."): AppError {
    return new AppError({
      statusCode: 409,
      code: ERROR_CODES.CONFLICT,
      message,
    });
  }

  static tooManyRequests(
    message = "Too many requests. Please try again later.",
  ): AppError {
    return new AppError({
      statusCode: 429,
      code: ERROR_CODES.RATE_LIMIT_EXCEEDED,
      message,
    });
  }

  static serviceUnavailable(
    message = "Service temporarily unavailable.",
  ): AppError {
    return new AppError({
      statusCode: 503,
      code: ERROR_CODES.SERVICE_UNAVAILABLE,
      message,
    });
  }

  static internal(cause?: unknown): AppError {
    return new AppError({
      statusCode: 500,
      code: ERROR_CODES.INTERNAL_SERVER_ERROR,
      message: "Internal server error.",
      isOperational: false,
      cause,
    });
  }
}
