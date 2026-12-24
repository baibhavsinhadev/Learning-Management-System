import pino from "pino";

import type { LoggerOptions } from "pino";

import { env, isDevelopment } from "#app/config/env";

const loggerOptions: LoggerOptions = {
  level: env.LOG_LEVEL,

  base: {
    service: "greatskills-api",
    environment: env.NODE_ENV,
  },

  timestamp: pino.stdTimeFunctions.isoTime,

  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers['set-cookie']",
      "headers.authorization",
      "headers.cookie",
      "headers['set-cookie']",
      "password",
      "passwordHash",
      "accessToken",
      "refreshToken",
      "token",
      "secret",
      "authorization",
      "cookie",
      "body.password",
      "body.accessToken",
      "body.refreshToken",
      "req.body.password",
      "req.body.accessToken",
      "req.body.refreshToken",
      "user.password",
      "user.passwordHash",
      "config.MONGODB_URI",
      "config.JWT_ACCESS_SECRET",
      "config.JWT_REFRESH_SECRET",
      "config.CLOUDINARY_API_SECRET",
      "config.CLOUDINARY_API_KEY",
    ],
    censor: "[REDACTED]",
  },

  serializers: {
    err: (error: unknown) => ({
      type: error instanceof Error ? error.name : "UnknownError",
    }),
  },
};

export const logger = isDevelopment
  ? pino({
      ...loggerOptions,

      transport: {
        target: "pino-pretty",

        options: {
          colorize: true,
          translateTime: "SYS:yyyy-mm-dd HH:MM:ss",
          ignore: "pid,hostname,service,environment",
          singleLine: false,
        },
      },
    })
  : pino(loggerOptions);
