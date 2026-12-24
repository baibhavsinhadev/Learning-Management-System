import { Router } from "express";

import {
  getSessionsController,
  loginController,
  logoutAllController,
  logoutController,
  refreshController,
  registerController,
  revokeSessionController,
} from "#app/modules/auth/controllers/index";

import { requireJsonContentType } from "#app/middlewares/content-type.middleware";
import { validate } from "#app/middlewares/validate.middleware";
import { noCacheMiddleware } from "#app/middlewares/no-cache.middleware";
import { requireTrustedOrigin } from "#app/middlewares/trusted-origin.middleware";
import { requireAuth } from "#app/middlewares/auth.middleware";

import {
  loginRateLimiter,
  refreshRateLimiter,
  registrationRateLimiter,
} from "#app/middlewares/rate-limit.middleware";

import {
  loginSchema,
  registerSchema,
  sessionParamsSchema,
} from "#app/modules/auth/validation/index";

const router = Router();

router.use(noCacheMiddleware);

router.post(
  "/register",
  registrationRateLimiter,
  requireJsonContentType,
  validate({ body: registerSchema }),
  registerController,
);

router.post(
  "/login",
  loginRateLimiter,
  requireJsonContentType,
  validate({
    body: loginSchema,
  }),
  loginController,
);

router.post(
  "/refresh",
  refreshRateLimiter,
  requireTrustedOrigin,
  refreshController,
);

router.post("/logout", requireAuth, logoutController);
router.post("/logout-all", requireAuth, logoutAllController);

router.get("/sessions", requireAuth, getSessionsController);

router.delete(
  "/sessions/:sessionId",
  requireAuth,
  validate({ params: sessionParamsSchema }),
  revokeSessionController,
);

export default router;
