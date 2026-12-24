import pino from "pino";

import type { LoggerOptions } from "pino";

import { env, isDevelopment } from "#app/config/env";

const loggerOptions: LoggerOptions = {
  level: env.LOG_LEVEL,

  base: {
    service: "greatskills-api",
    environment: env.NODE_ENV,
    pid: process.pid,
  },

  timestamp: pino.stdTimeFunctions.isoTime,

  redact: {
    paths: [
      "password",
      "passwordHash",
      "accessToken",
      "refreshToken",
      "token",
      "secret",
      "authorization",
      "cookie",
      "apiKey",
      "apiSecret",

      "*.password",
      "*.passwordHash",
      "*.accessToken",
      "*.refreshToken",
      "*.token",
      "*.secret",
      "*.apiKey",
      "*.apiSecret",

      "headers.authorization",
      "headers.cookie",
      "headers['set-cookie']",

      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers['set-cookie']",

      "req.body.password",
      "req.body.accessToken",
      "req.body.refreshToken",

      "config.MONGODB_URI",
      "config.JWT_ACCESS_SECRET",
      "config.JWT_REFRESH_SECRET",
      "config.CLOUDINARY_API_KEY",
      "config.CLOUDINARY_API_SECRET",
    ],

    censor: "[REDACTED]",
  },

  serializers: {
    err: (error: unknown) => ({
      type: error instanceof Error ? error.name : "UnknownError",
    }),
  },
};

const transport = isDevelopment
  ? pino.transport({
      target: "pino-pretty",

      options: {
        colorize: true,
        translateTime: "SYS:yyyy-mm-dd HH:MM:ss",
        ignore: "pid,service,environment",
        singleLine: false,
      },
    })
  : undefined;

const destination =
  transport ??
  pino.destination({
    dest: 1,
    sync: true,
  });

export const logger = pino(loggerOptions, destination);

export function flushLogger(): Promise<void> {
  return new Promise((resolve, reject) => {
    logger.flush((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
}

export async function closeLogger(): Promise<void> {
  await flushLogger();

  if (!transport) {
    return;
  }

  const writableEnded = (transport as unknown as { writableEnded?: boolean })
    .writableEnded;

  if (writableEnded) {
    return;
  }

  await new Promise<void>((resolve, reject) => {
    transport.once("close", resolve);
    transport.once("error", reject);
    transport.end();
  });
}
