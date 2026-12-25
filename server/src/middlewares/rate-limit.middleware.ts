import { rateLimit } from "express-rate-limit";

import { env } from "#app/config/env";
import { AppError } from "#app/lib/app-error";

function createRateLimiter(
  windowMs: number,
  limit: number,
  message: string,
  skipSuccessfulRequests = false,
) {
  return rateLimit({
    windowMs,
    limit,

    standardHeaders: "draft-8",
    legacyHeaders: false,

    skipSuccessfulRequests,

    skip: (req) => req.method === "OPTIONS",

    handler: (_req, _res, next) => {
      next(AppError.tooManyRequests(message));
    },
  });
}

export const globalRateLimiter = createRateLimiter(
  env.RATE_LIMIT_WINDOW_MS,
  env.RATE_LIMIT_MAX_REQUESTS,
  "Too many requests. Please try again later.",
);

export const loginRateLimiter = createRateLimiter(
  env.AUTH_RATE_LIMIT_WINDOW_MS,
  env.AUTH_RATE_LIMIT_MAX_REQUESTS,
  "Too many login attempts. Please try again later.",
  true,
);

export const registrationRateLimiter = createRateLimiter(
  env.AUTH_RATE_LIMIT_WINDOW_MS,
  env.AUTH_RATE_LIMIT_MAX_REQUESTS,
  "Too many registration attempts. Please try again later.",
);

export const refreshRateLimiter = createRateLimiter(
  env.REFRESH_RATE_LIMIT_WINDOW_MS,
  env.REFRESH_RATE_LIMIT_MAX_REQUESTS,
  "Too many session refresh requests. Please try again later.",
);

export const playbackRateLimiter = createRateLimiter(
  60 * 1000,
  30,
  "Too many playback requests. Please try again later.",
);
