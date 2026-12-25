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
      "hashedPassword",
      "*.hashedPassword",
      "req.body.hashedPassword",
      "user.hashedPassword",

      "*.accessToken",
      "*.refreshToken",
      "*.token",

      "*.secret",
      "*.apiKey",
      "*.apiSecret",

      "refreshTokenHash",
      "*.refreshTokenHash",
      "session.refreshTokenHash",

      "req.cookies",
      "req.headers.cookie",
      "req.headers.authorization",
      'res.headers["set-cookie"]',
      "headers.authorization",
      "headers.cookie",
      'headers["set-cookie"]',

      "req.body.password",
      "req.body.accessToken",
      "req.body.refreshToken",

      "config.MONGODB_URI",

      "config.JWT_ACCESS_SECRET",
      "config.JWT_REFRESH_SECRET",

      "config.CLOUDINARY_API_KEY",
      "config.CLOUDINARY_API_SECRET",

      "playbackUrl",
      "*.playbackUrl",
      "data.playbackUrl",
      "res.body.data.playbackUrl",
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
  return new Promise<void>((resolve, reject) => {
    logger.flush((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
}

let loggerClosePromise: Promise<void> | undefined;

export function closeLogger(): Promise<void> {
  loggerClosePromise ??= shutdownLogger();
  return loggerClosePromise;
}

async function shutdownLogger(): Promise<void> {
  if (!transport) {
    await flushLogger();
    return;
  }

  const transportState = transport as unknown as { closed?: boolean };
  if (transportState.closed) return;

  // Keep the worker alive until shutdown completes.
  (transport as unknown as { ref(): void }).ref();

  try {
    await flushLogger();
    if (transportState.closed) return;

    await new Promise<void>((resolve, reject) => {
      const cleanup = (): void => {
        transport.off("close", onClose);
        transport.off("error", onError);
      };

      const onClose = (): void => {
        cleanup();
        resolve();
      };

      const onError = (error: Error): void => {
        cleanup();
        reject(error);
      };

      transport.once("close", onClose);
      transport.once("error", onError);

      transport.end();
    });
  } finally {
    (transport as unknown as { unref(): void }).unref();
  }
}
