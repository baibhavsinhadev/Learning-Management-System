import { Router } from "express";

import { z } from "zod";

import { AppError } from "#app/lib/app-error";
import { isDevelopment } from "#app/config/env";

import { isDatabaseConnected } from "#app/config/database";

const router = Router();

router.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the GreatSkills API.",
    data: {
      name: "GreatSkills API",
      version: "1.0.0",
    },
  });
});

router.get("/health", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    success: true,
    message: "GreatSkills API is healthy.",
    data: {
      status: "ok",
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

router.get("/ready", (_req, res) => {
  const ready = isDatabaseConnected();
  res.setHeader("Cache-Control", "no-store");

  res.status(ready ? 200 : 503).json({
    success: ready,
    message: ready
      ? "GreatSkills API is ready."
      : "GreatSkills API is not ready.",
    data: {
      status: ready ? "ready" : "unavailable",
      database: ready ? "connected" : "disconnected",
      timestamp: new Date().toISOString(),
    },
  });
});

if (isDevelopment) {
  router.get("/test/error/not-found", () => {
    throw AppError.notFound("Test resource not found.");
  });

  router.get("/test/error/forbidden", () => {
    throw AppError.forbidden();
  });

  router.get("/test/error/conflict", () => {
    throw AppError.conflict();
  });

  router.get("/test/error/validation", () => {
    const schema = z.object({
      email: z.email(),
      password: z.string().min(8),
    });

    schema.parse({
      email: "invalid-email",
      password: "123",
    });
  });

  router.get("/test/error/internal", () => {
    throw new Error("Private internal diagnostic.");
  });

  router.get("/test/error/async", async () => {
    await Promise.resolve();
    throw AppError.badRequest("Async error handled.");
  });
}

export default router;
