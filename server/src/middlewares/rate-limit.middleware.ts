import rateLimit from "express-rate-limit";

import { env } from "#app/config/env";
import { AppError } from "#app/lib/app-error";

export const globalRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  limit: env.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: (req) => req.method === "OPTIONS",

  handler: (_req, _res, next) => {
    next(AppError.tooManyRequests());
  },
});
