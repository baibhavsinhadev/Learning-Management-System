import { createServer } from "node:http";

import app from "#app/app";

import { env } from "#app/config/env";

import {
  connectDatabase,
  disconnectDatabase,
  registerDatabaseEvents,
} from "#app/config/database";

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

async function shutdown(reason: string, exitCode = 0): Promise<void> {
  if (isShuttingDown) return;

  isShuttingDown = true;
  console.info(`Shutdown initiated: ${reason}`);

  const forceShutdown = setTimeout(() => {
    console.error("Graceful shutdown timed out.");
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

      console.info("HTTP server closed successfully.");
    }

    await disconnectDatabase();

    console.info("Application shutdown completed.");
    process.exitCode = exitCode;
  } catch (error) {
    console.error(
      "Application shutdown failed:",
      error instanceof Error ? error.name : "UnknownError",
    );

    process.exitCode = 1;
  } finally {
    clearTimeout(forceShutdown);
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
    console.error("HTTP server error:", error.name);
    void shutdown("HTTP_SERVER_ERROR", 1);
  });

  if (isShuttingDown) return;

  console.info("==========================================");
  console.info("GreatSkills API started successfully.");
  console.info(`Environment: ${env.NODE_ENV}`);
  console.info(`Server: http://localhost:${env.PORT}`);
  console.info(`API: http://localhost:${env.PORT}${env.API_PREFIX}`);
  console.info("==========================================");
}

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

process.on("unhandledRejection", (reason: unknown) => {
  console.error(
    "Unhandled promise rejection:",
    reason instanceof Error ? reason.name : "UnknownError",
  );

  void shutdown("UNHANDLED_REJECTION", 1);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error.name);
  process.exit(1);
});

startupPromise = startServer();

void startupPromise.catch((error: unknown) => {
  console.error(
    "Application startup failed:",
    error instanceof Error ? error.name : "UnknownError",
  );

  void shutdown("STARTUP_FAILURE", 1);
});
