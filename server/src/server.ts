import { createServer } from "node:http";

import app from "#app/app";

import { env } from "#app/config/env";

import {
  connectDatabase,
  disconnectDatabase,
  registerDatabaseEvents,
} from "#app/config/database";

import { logger } from "#app/lib/logger";

const server = createServer(
  {
    requestTimeout: 120_000,
    headersTimeout: 15_000,
    keepAliveTimeout: 5_000,
    maxHeaderSize: 16 * 1024,
  },
  app,
);

let isShuttingDown = false;
let startupPromise: Promise<void> = Promise.resolve();

function getErrorType(error: unknown): string {
  return error instanceof Error ? error.name : "UnknownError";
}

async function shutdown(reason: string, exitCode = 0): Promise<void> {
  if (isShuttingDown) return;

  isShuttingDown = true;
  logger.info({ reason }, "Application shutdown initiated.");

  const forceShutdown = setTimeout(() => {
    logger.fatal("Graceful shutdown timed out.");
    server.closeAllConnections();
    process.exit(1);
  }, 30_000);

  forceShutdown.unref();

  try {
    await startupPromise.catch(() => undefined);

    if (server.listening) {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
            return;
          }

          resolve();
        });
      });

      logger.info("HTTP server closed successfully.");
    }

    await disconnectDatabase();
    logger.info("Application shutdown completed.");

    process.exitCode = exitCode;
  } catch (error) {
    logger.error(
      {
        errorType: getErrorType(error),
      },
      "Application shutdown failed.",
    );

    process.exitCode = 1;
  } finally {
    clearTimeout(forceShutdown);
    logger.flush();
  }
}

async function startServer(): Promise<void> {
  registerDatabaseEvents();
  await connectDatabase();
  if (isShuttingDown) return;

  await new Promise<void>((resolve, reject) => {
    const onError = (error: Error): void => {
      reject(error);
    };

    server.once("error", onError);

    server.listen(env.PORT, () => {
      server.off("error", onError);
      resolve();
    });
  });

  server.on("error", (error) => {
    logger.error(
      {
        errorType: getErrorType(error),
      },
      "HTTP server error.",
    );

    void shutdown("HTTP_SERVER_ERROR", 1);
  });

  if (isShuttingDown) {
    return;
  }

  logger.info(
    {
      port: env.PORT,
      environment: env.NODE_ENV,
      apiPrefix: env.API_PREFIX,
    },
    "GreatSkills API started successfully.",
  );
}

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

process.on("unhandledRejection", (reason: unknown) => {
  logger.fatal(
    {
      errorType: getErrorType(reason),
    },
    "Unhandled promise rejection.",
  );

  void shutdown("UNHANDLED_REJECTION", 1);
});

process.on("uncaughtException", (error) => {
  logger.fatal(
    {
      errorType: getErrorType(error),
    },
    "Uncaught exception.",
  );

  logger.flush();
  process.exit(1);
});

startupPromise = startServer();

void startupPromise.catch((error: unknown) => {
  logger.fatal(
    {
      errorType: getErrorType(error),
    },
    "Application startup failed.",
  );

  void shutdown("STARTUP_FAILURE", 1);
});
