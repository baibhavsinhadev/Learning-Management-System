import type { RequestHandler } from "express";

import type { RegisterInput } from "#app/modules/auth/auth.types";

import { sendCreated } from "#app/utils/api-response";
import register from "#app/modules/auth/services/register.service";

const registerController: RequestHandler = async (_req, res) => {
  const input = res.locals.validated.body as RegisterInput;
  const user = await register(input);

  sendCreated(res, user, "Account created successfully.");
};

export default registerController;
