import type { Response } from "express";

import { HTTP_STATUS } from "#app/constants/http.constants";

import type { SuccessStatusCode } from "#app/constants/http.constants";
import type { ErrorCode } from "#app/constants/error.constants";

import type {
  ApiSuccessResponse,
  ApiPaginatedResponse,
  ApiErrorResponse,
} from "#app/types/api.types";

import type { ErrorDetails } from "#app/types/error.types";
import type { PaginationMeta } from "#app/types/pagination.types";

interface SuccessOptions<T> {
  data: T;
  message?: string;
  statusCode?: SuccessStatusCode;
}

interface PaginatedOptions<T> {
  data: T[];
  pagination: PaginationMeta;
  message?: string;
}

interface ErrorOptions {
  statusCode: number;
  code: ErrorCode;
  message: string;
  errors?: ErrorDetails;
}

export function getRequestId(res: Response): string {
  const requestId: unknown = res.locals.requestId;
  return typeof requestId === "string" ? requestId : "unknown";
}

export function sendSuccess<T>(
  res: Response,
  options: SuccessOptions<T>,
): void {
  const {
    data,
    message = "Request completed successfully.",
    statusCode = HTTP_STATUS.OK,
  } = options;

  const response: ApiSuccessResponse<T> = {
    success: true,
    message,
    data,
    requestId: getRequestId(res),
  };

  res.status(statusCode).json(response);
}

export function sendCreated<T>(
  res: Response,
  data: T,
  message = "Resource created successfully.",
): void {
  sendSuccess(res, {
    data,
    message,
    statusCode: HTTP_STATUS.CREATED,
  });
}

export function sendPaginated<T>(
  res: Response,
  options: PaginatedOptions<T>,
): void {
  const {
    data,
    pagination,
    message = "Resources retrieved successfully.",
  } = options;

  const response: ApiPaginatedResponse<T> = {
    success: true,
    message,
    data,
    pagination,
    requestId: getRequestId(res),
  };

  res.status(HTTP_STATUS.OK).json(response);
}

export function sendError(res: Response, options: ErrorOptions): void {
  const { statusCode, code, message, errors } = options;

  const response: ApiErrorResponse = {
    success: false,
    message,
    code,
    requestId: getRequestId(res),
  };

  if (errors) {
    response.errors = errors;
  }

  res.status(statusCode).json(response);
}

export function sendNoContent(res: Response): void {
  res.status(HTTP_STATUS.NO_CONTENT).end();
}
