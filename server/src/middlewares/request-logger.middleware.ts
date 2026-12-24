import { pinoHttp } from "pino-http";

import { logger } from "#app/lib/logger";

export const requestLoggerMiddleware = pinoHttp({
  logger,

  genReqId: (_req, res) => {
    const requestId = res.getHeader("X-Request-ID");
    return typeof requestId === "string" ? requestId : "unknown";
  },

  customLogLevel: (_req, res, error) => {
    if (error || res.statusCode >= 500) return "error";
    if (res.statusCode >= 400) return "warn";
    return "info";
  },

  customSuccessMessage: () => {
    return "HTTP request completed.";
  },

  customErrorMessage: () => {
    return "HTTP request failed.";
  },

  wrapSerializers: false,

  serializers: {
    req: (req) => ({
      id: req.id,
      method: req.method,
    }),

    res: (res) => ({
      statusCode: res.statusCode,
    }),

    err: (error: unknown) => ({
      type: error instanceof Error ? error.name : "UnknownError",
    }),
  },
});
