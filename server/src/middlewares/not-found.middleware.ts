import type { RequestHandler } from "express";

import { ERROR_CODES } from "#app/constants/error.constants";
import { AppError } from "#app/lib/app-error";

export const notFoundMiddleware: RequestHandler = (_req, _res, next) => {
  next(
    new AppError({
      statusCode: 404,
      code: ERROR_CODES.ROUTE_NOT_FOUND,
      message: "The requested endpoint was not found.",
    }),
  );
};
