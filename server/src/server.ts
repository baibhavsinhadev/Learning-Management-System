import { createServer } from "node:http";

import app from "#app/app";

import { env } from "#app/config/env";
import { isCloudinaryConfigured } from "#app/config/cloudinary";

import {
  connectDatabase,
  disconnectDatabase,
  registerDatabaseEvents,
} from "#app/config/database";

import { logger, closeLogger } from "#app/lib/logger";
import { getErrorDiagnostics } from "#app/utils/error-diagnostics";
import { initializePasswordUtilities } from "#app/modules/auth/utils/password";

import { User } from "#app/modules/users/user.model";
import { Session } from "./modules/sessions/session.model.js";
import { Course } from "./modules/courses/course.model.js";
import { MediaUploadIntent } from "./modules/media/media-upload-intent.model.js";

import {
  startMediaCleanupWorker,
  stopMediaCleanupWorker,
} from "./modules/media/media-cleanup.worker.js";

import {
  startMediaUploadReconciliationWorker,
  stopMediaUploadReconciliationWorker,
} from "./modules/media/media-upload-intent.worker.js";

import {
  startMediaTempWorker,
  stopMediaTempWorker,
} from "./modules/media/media-temp.worker.js";

import MediaCleanup from "./modules/media/media-cleanup.model.js";

import { initializeMediaTempStorage } from "./modules/media/utils/temp-directory.js";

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
let requestedExitCode = 0;
let startupPromise: Promise<void> = Promise.resolve();

async function shutdown(reason: string, exitCode = 0): Promise<void> {
  requestedExitCode = Math.max(requestedExitCode, exitCode);

  if (isShuttingDown) return;
  isShuttingDown = true;

  const startedAt = performance.now();
  logger.info(
    { event: "application.shutdown.started", reason },
    "Application shutdown initiated.",
  );

  const forceShutdown = setTimeout(() => {
    logger.fatal(
      { event: "application.shutdown.timeout" },
      "Graceful shutdown timed out.",
    );

    server.closeAllConnections();
    process.exit(1);
  }, 30_000);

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

      logger.info(
        { event: "http.server.closed" },
        "HTTP server closed successfully.",
      );
    }

    await Promise.all([
      stopMediaCleanupWorker(),
      stopMediaUploadReconciliationWorker(),
      stopMediaTempWorker(),
    ]);

    await disconnectDatabase();

    logger.info(
      {
        event: "application.shutdown.completed",
        durationMs: Math.round(performance.now() - startedAt),
        exitCode: requestedExitCode,
      },
      "Application shutdown completed.",
    );
  } catch (error) {
    requestedExitCode = 1;
    logger.error(
      { event: "application.shutdown.failed", ...getErrorDiagnostics(error) },
      "Application shutdown failed.",
    );
  } finally {
    try {
      await closeLogger();
    } catch {
      requestedExitCode = 1;
      process.stderr.write("Failed to close logging transport.\n");
    }

    clearTimeout(forceShutdown);
    process.exitCode = requestedExitCode;
  }
}

async function startServer(): Promise<void> {
  const startedAt = performance.now();

  logger.info(
    {
      event: "application.starting",
      nodeVersion: process.version,
      port: env.PORT,
    },
    "Starting GreatSkills API.",
  );

  registerDatabaseEvents();
  await connectDatabase();
  logger.debug(
    { event: "database.models.initializing" },
    "Initializing database models.",
  );

  await Promise.all([User.init(), Session.init(), Course.init()]);
  logger.debug(
    { event: "database.models.initialized" },
    "Database models initialized successfully.",
  );

  await MediaCleanup.init();
  await MediaUploadIntent.init();

  await initializeMediaTempStorage();
  startMediaTempWorker();

  if (isCloudinaryConfigured) {
    startMediaCleanupWorker();
    startMediaUploadReconciliationWorker();
  }

  await initializePasswordUtilities();
  logger.debug(
    { event: "auth.password.initialized" },
    "Password utilities initialized successfully.",
  );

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
      { event: "http.server.error", ...getErrorDiagnostics(error) },
      "HTTP server error.",
    );

    void shutdown("HTTP_SERVER_ERROR", 1);
  });

  if (isShuttingDown) return;

  logger.info(
    {
      event: "application.started",
      port: env.PORT,
      apiPrefix: env.API_PREFIX,
      startupDurationMs: Math.round(performance.now() - startedAt),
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
      event: "process.unhandledRejection",
      ...getErrorDiagnostics(reason),
    },
    "Unhandled promise rejection.",
  );

  void shutdown("UNHANDLED_REJECTION", 1);
});

process.on("uncaughtException", (error) => {
  logger.fatal(
    {
      event: "process.uncaughtException",
      ...getErrorDiagnostics(error),
    },
    "Uncaught exception.",
  );

  process.stderr.write("Fatal application exception. Terminating.\n");
  process.exit(1);
});

startupPromise = startServer();

void startupPromise.catch((error: unknown) => {
  logger.fatal(
    {
      event: "application.startup.failed",
      ...getErrorDiagnostics(error),
      ...(env.NODE_ENV === "development" && error instanceof Error
        ? { errorMessage: error.message, stack: error.stack }
        : {}),
    },
    "Application startup failed.",
  );

  void shutdown("STARTUP_FAILURE", 1);
});
