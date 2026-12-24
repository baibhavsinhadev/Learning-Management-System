import { Router } from "express";

import { isDevelopment } from "#app/config/env";

import {
  loginController,
  refreshController,
  registerController,
} from "#app/modules/auth/controllers/index";

import { requireJsonContentType } from "#app/middlewares/content-type.middleware";
import { validate } from "#app/middlewares/validate.middleware";
import { noCacheMiddleware } from "#app/middlewares/no-cache.middleware";
import { requireTrustedOrigin } from "#app/middlewares/trusted-origin.middleware";

import {
  loginRateLimiter,
  refreshRateLimiter,
  registrationRateLimiter,
} from "#app/middlewares/rate-limit.middleware";

import {
  loginSchema,
  registerSchema,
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

export default router;
