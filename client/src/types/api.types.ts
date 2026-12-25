export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
  requestId: string;
}

export interface ApiError {
  success: false;
  message: string;
  code: string;
  requestId: string;
  errors?: Record<string, string[]>;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ApiPaginatedResponse<T> extends ApiSuccess<T[]> {
  pagination: PaginationMeta;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationMeta;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
export type ApiAuthMode = "public" | "optional" | "required";
