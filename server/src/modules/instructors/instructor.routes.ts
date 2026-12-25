import { Router } from "express";

import { requireAuth } from "#app/middlewares/auth.middleware";
import { requireInstructor } from "#app/middlewares/role.middleware";
import { noCacheMiddleware } from "#app/middlewares/no-cache.middleware";

import { getDashboardStatsController } from "./controllers/index.js";

const router = Router();

router.use(noCacheMiddleware);
router.use(requireAuth, requireInstructor);

// Instructor dashboard statistics
router.get("/dashboard/stats", getDashboardStatsController);

export default router;
