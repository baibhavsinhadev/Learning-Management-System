import mongoose from "mongoose";

import { env, isProduction } from "#app/config/env";

import { logger } from "#app/lib/logger";

import { getErrorDiagnostics } from "#app/utils/error-diagnostics";

mongoose.set("bufferCommands", false);
mongoose.set("sanitizeFilter", true);
mongoose.set("strictQuery", "throw");

let eventsRegistered = false;
let intentionalDisconnect = false;

export async function connectDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;

  intentionalDisconnect = false;
  const startedAt = performance.now();

  logger.info(
    {
      event: "database.connecting",
    },
    "Connecting to MongoDB.",
  );

  await mongoose.connect(env.MONGODB_URI, {
    maxPoolSize: env.DB_MAX_POOL_SIZE,
    minPoolSize: env.DB_MIN_POOL_SIZE,

    serverSelectionTimeoutMS: env.DB_SERVER_SELECTION_TIMEOUT_MS,

    socketTimeoutMS: env.DB_SOCKET_TIMEOUT_MS,

    autoIndex: !isProduction,
    autoCreate: !isProduction,
  });

  logger.info(
    {
      event: "database.connected",
      durationMs: Math.round(performance.now() - startedAt),
      maxPoolSize: env.DB_MAX_POOL_SIZE,
    },
    "MongoDB connected successfully.",
  );
}

export async function disconnectDatabase(): Promise<void> {
  intentionalDisconnect = true;
  await mongoose.disconnect();

  logger.info(
    {
      event: "database.closed",
    },
    "MongoDB disconnected successfully.",
  );
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export function registerDatabaseEvents(): void {
  if (eventsRegistered) return;
  eventsRegistered = true;

  mongoose.connection.on("disconnected", () => {
    if (intentionalDisconnect) return;

    logger.warn(
      {
        event: "database.disconnected",
      },
      "MongoDB connection lost.",
    );
  });

  mongoose.connection.on("reconnected", () => {
    logger.info(
      {
        event: "database.reconnected",
      },
      "MongoDB connection restored.",
    );
  });

  mongoose.connection.on("error", (error: Error) => {
    logger.error(
      {
        event: "database.error",
        ...getErrorDiagnostics(error),
      },
      "MongoDB connection error.",
    );
  });
}
