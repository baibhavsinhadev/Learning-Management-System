import { pinoHttp } from "pino-http";

import { env } from "#app/config/env";
import { logger } from "#app/lib/logger";

const healthPaths = new Set([
  `${env.API_PREFIX}/health`,
  `${env.API_PREFIX}/ready`,
]);

export const requestLoggerMiddleware = pinoHttp({
  logger,

  genReqId: (_req, res) => {
    const requestId = res.getHeader("X-Request-ID");
    return typeof requestId === "string" ? requestId : "unknown";
  },

  quietReqLogger: true,
  autoLogging: false,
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

import type { RequestHandler } from "express";

export const requestCompletionMiddleware: RequestHandler = (req, res, next) => {
  const startedAt = performance.now();

  const isHealthCheck =
    (req.method === "GET" || req.method === "HEAD") &&
    healthPaths.has(req.path);

  let completed = false;

  function logCompletion(aborted: boolean): void {
    if (completed) {
      return;
    }

    completed = true;

    const responseTime =
      Math.round((performance.now() - startedAt) * 100) / 100;

    const statusCode = res.statusCode;
    const isSlow = responseTime >= env.SLOW_REQUEST_THRESHOLD_MS;

    if (
      isHealthCheck &&
      !env.LOG_HEALTH_CHECKS &&
      statusCode < 400 &&
      !aborted &&
      !isSlow
    ) {
      return;
    }

    const context = {
      method: req.method,
      statusCode: aborted ? undefined : statusCode,
      responseTime,
      slow: isSlow,
      aborted,
    };

    if (aborted) {
      req.log.warn(context, "HTTP request aborted.");
      return;
    }

    if (statusCode >= 500) {
      req.log.error(context, "HTTP request failed.");
      return;
    }

    if (statusCode >= 400 || isSlow) {
      req.log.warn(
        context,
        isSlow ? "Slow HTTP request completed." : "HTTP request rejected.",
      );

      return;
    }

    req.log.info(context, "HTTP request completed.");
  }

  res.once("finish", () => {
    logCompletion(false);
  });

  res.once("close", () => {
    logCompletion(!res.writableFinished);
  });

  next();
};
