import { Router } from "express";

import { registerController } from "#app/modules/auth/controllers/index";
import { registerSchema } from "./auth.validation.js";
import { requireJsonContentType } from "#app/middlewares/content-type.middleware";
import { noCacheMiddleware } from "#app/middlewares/no-cache.middleware";
import { registrationRateLimiter } from "#app/middlewares/rate-limit.middleware";
import { validate } from "#app/middlewares/validate.middleware";

const router = Router();

router.use(noCacheMiddleware);

router.post(
  "/register",
  registrationRateLimiter,
  requireJsonContentType,
  validate({
    body: registerSchema,
  }),
  registerController,
);

export default router;
