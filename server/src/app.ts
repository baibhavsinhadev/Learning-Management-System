import express from "express";

import { env } from "#app/config/env";

import {
  jsonBodyParser,
  urlEncodedBodyParser,
} from "#app/middlewares/body-parser.middleware";

import { cookieMiddleware } from "#app/middlewares/cookie.middleware";
import { corsMiddleware } from "#app/middlewares/cors.middleware";
import { errorMiddleware } from "#app/middlewares/error.middleware";
import { notFoundMiddleware } from "#app/middlewares/not-found.middleware";
import { originMiddleware } from "#app/middlewares/origin.middleware";
import { queryGuardMiddleware } from "#app/middlewares/query-guard.middleware";
import { globalRateLimiter } from "#app/middlewares/rate-limit.middleware";
import { requestContextMiddleware } from "#app/middlewares/request-context.middleware";
import { requestIdMiddleware } from "#app/middlewares/request-id.middleware";

import {
  requestLoggerMiddleware,
  requestCompletionMiddleware,
} from "#app/middlewares/request-logger.middleware";

import { securityMiddleware } from "#app/middlewares/security.middleware";

import apiRouter from "#app/routes/index";

import { sendSuccess } from "#app/utils/api-response";

const app = express();

// Application settings
app.disable("x-powered-by");
app.set("query parser", "simple");
app.set(
  "trust proxy",
  env.TRUST_PROXY_HOPS === 0 ? false : env.TRUST_PROXY_HOPS,
);

// Request identification and observability
app.use(requestIdMiddleware);
app.use(requestLoggerMiddleware);
app.use(requestContextMiddleware);
app.use(requestCompletionMiddleware);

// Global security
app.use(securityMiddleware);
app.use(corsMiddleware);
app.use(globalRateLimiter);
app.use(originMiddleware);
app.use(queryGuardMiddleware);

// Request parsing
app.use(jsonBodyParser);
app.use(urlEncodedBodyParser);
app.use(cookieMiddleware);

// Application routes
app.get("/", (_req, res) => {
  sendSuccess(res, {
    message: "GreatSkills API is running.",
    data: {
      api: env.API_PREFIX,
      health: `${env.API_PREFIX}/health`,
      readiness: `${env.API_PREFIX}/ready`,
    },
  });
});

app.use(env.API_PREFIX, apiRouter);

// Centralized error handling
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
