import { Router } from "express";

const router = Router();

router.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the GreatSkills API",
    data: {
      name: "GreatSkills API",
      version: "0.1.0",
    },
  });
});

router.get("/health", (_req, res) => {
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

export default router;
