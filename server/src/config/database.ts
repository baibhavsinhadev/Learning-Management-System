import mongoose from "mongoose";

import { env, isProduction } from "#app/config/env";

import { logger } from "#app/lib/logger";

mongoose.set("bufferCommands", false);

export async function connectDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;

  logger.info("Connecting to MongoDB.");

  await mongoose.connect(env.MONGODB_URI, {
    maxPoolSize: env.DB_MAX_POOL_SIZE,
    minPoolSize: env.DB_MIN_POOL_SIZE,

    serverSelectionTimeoutMS: env.DB_SERVER_SELECTION_TIMEOUT_MS,
    socketTimeoutMS: env.DB_SOCKET_TIMEOUT_MS,

    autoIndex: !isProduction,
    autoCreate: !isProduction,
  });

  logger.info("MongoDB connected successfully.");
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  logger.info("MongoDB disconnected successfully.");
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export function registerDatabaseEvents(): void {
  mongoose.connection.on("disconnected", () => {
    logger.warn("MongoDB connection disconnected.");
  });

  mongoose.connection.on("reconnected", () => {
    logger.info("MongoDB connection restored.");
  });

  mongoose.connection.on("error", (error: Error) => {
    logger.error(
      {
        errorType: error.name,
      },
      "MongoDB connection error.",
    );
  });
}
