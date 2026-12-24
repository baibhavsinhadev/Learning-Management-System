import type { ErrorCode } from "#app/constants/error.constants";

import type { ErrorDetails } from "#app/types/error.types";
import type { PaginationMeta } from "#app/types/pagination.types";

export interface ApiSuccessResponse<T = null> {
  success: true;
  message: string;
  data: T;
  requestId: string;
}

export interface ApiPaginatedResponse<T> extends ApiSuccessResponse<T[]> {
  pagination: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  code: ErrorCode;
  requestId: string;
  errors?: ErrorDetails;
}

export type ApiResponse<T = null> = ApiSuccessResponse<T> | ApiErrorResponse;
export type ApiPaginatedResult<T> = ApiPaginatedResponse<T> | ApiErrorResponse;
