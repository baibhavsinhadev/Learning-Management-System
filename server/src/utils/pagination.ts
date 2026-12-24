import { z } from "zod";

import type {
  PaginationOptions,
  PaginationMeta,
} from "#app/types/pagination.types";

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 12;
export const MAX_LIMIT = 100;
export const MAX_PAGE = 10_000;

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).max(MAX_PAGE).default(DEFAULT_PAGE),
  limit: z.coerce.number().int().min(1).max(MAX_LIMIT).default(DEFAULT_LIMIT),
});

export function getPagination(query: unknown): PaginationOptions {
  const { page, limit } = paginationSchema.parse(query);

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

export function getPaginationMeta(
  totalItems: number,
  options: PaginationOptions,
): PaginationMeta {
  if (!Number.isSafeInteger(totalItems) || totalItems < 0) {
    throw new RangeError("Invalid total item count.");
  }

  const { page, limit } = options;
  const totalPages = Math.ceil(totalItems / limit);

  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1 && totalPages > 0,
  };
}
