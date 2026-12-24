import { Router } from "express";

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

export default router;
