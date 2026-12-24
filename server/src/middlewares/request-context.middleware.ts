import type { RequestHandler } from "express";

import { runWithRequestContext } from "#app/lib/request-context";

import { getRequestId } from "#app/utils/api-response";

export const requestContextMiddleware: RequestHandler = (req, res, next) => {
  const requestId = getRequestId(res);

  runWithRequestContext(
    {
      requestId,
      logger: req.log,
    },
    next,
  );
};
