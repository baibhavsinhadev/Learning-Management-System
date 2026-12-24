import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { ZodError } from "zod";

import { ERROR_CODES } from "#app/constants/error.constants";
import { AppError } from "#app/lib/app-error";

import type { ErrorDetails } from "#app/types/error.types";

function normalizeZodError(error: ZodError): AppError {
  const details: ErrorDetails = Object.create(null);

  for (const issue of error.issues) {
    const field = issue.path.join(".") || "_root";
    (details[field] ??= []).push(issue.message);
  }

  return AppError.validation(details);
}

function normalizeMongooseValidationError(
  error: mongoose.Error.ValidationError,
): AppError {
  const details: ErrorDetails = Object.create(null);

  for (const field of Object.keys(error.errors)) {
    details[field] = ["Invalid field value."];
  }

  return AppError.validation(details);
}

function normalizeHttpError(error: object): AppError | undefined {
  const type = "type" in error ? error.type : undefined;

  switch (type) {
    case "entity.parse.failed":
      return new AppError({
        statusCode: 400,
        code: ERROR_CODES.INVALID_JSON,
        message: "Invalid JSON request body.",
      });

    case "entity.too.large":
    case "parameters.too.many":
      return new AppError({
        statusCode: 413,
        code: ERROR_CODES.PAYLOAD_TOO_LARGE,
        message: "Request payload is too large.",
      });

    case "encoding.unsupported":
    case "charset.unsupported":
      return new AppError({
        statusCode: 415,
        code: ERROR_CODES.UNSUPPORTED_MEDIA_TYPE,
        message: "Unsupported request encoding.",
      });

    case "request.aborted":
    case "request.size.invalid":
      return AppError.badRequest("The request body could not be processed.");

    default:
      return undefined;
  }
}

export function normalizeError(error: unknown): AppError {
  // Known application errors
  if (error instanceof AppError) {
    return error;
  }

  // Zod validation errors
  if (error instanceof ZodError) {
    return normalizeZodError(error);
  }

  // Mongoose validation errors
  if (error instanceof mongoose.Error.ValidationError) {
    return normalizeMongooseValidationError(error);
  }

  // Invalid MongoDB field values or identifiers
  if (error instanceof mongoose.Error.CastError) {
    return AppError.badRequest("Invalid resource identifier.");
  }

  // MongoDB duplicate key errors
  if (
    error instanceof mongoose.mongo.MongoServerError &&
    error.code === 11000
  ) {
    return new AppError({
      statusCode: 409,
      code: ERROR_CODES.DUPLICATE_RESOURCE,
      message: "A resource with these details already exists.",
    });
  }

  // Database connectivity errors
  if (
    error instanceof mongoose.Error.MongooseServerSelectionError ||
    error instanceof mongoose.mongo.MongoNetworkError ||
    error instanceof mongoose.mongo.MongoServerSelectionError
  ) {
    return new AppError({
      statusCode: 503,
      code: ERROR_CODES.DATABASE_UNAVAILABLE,
      message: "Database temporarily unavailable.",
      cause: error,
    });
  }

  // Expired JWT
  if (error instanceof jwt.TokenExpiredError) {
    return new AppError({
      statusCode: 401,
      code: ERROR_CODES.TOKEN_EXPIRED,
      message: "Your session has expired.",
    });
  }

  // Invalid JWT
  if (
    error instanceof jwt.JsonWebTokenError ||
    error instanceof jwt.NotBeforeError
  ) {
    return new AppError({
      statusCode: 401,
      code: ERROR_CODES.INVALID_TOKEN,
      message: "Invalid authentication token.",
    });
  }

  // Express request parsing errors
  if (typeof error === "object" && error !== null) {
    const httpError = normalizeHttpError(error);

    if (httpError) {
      return httpError;
    }
  }

  // Unknown and unexpected errors
  return AppError.internal(error);
}
