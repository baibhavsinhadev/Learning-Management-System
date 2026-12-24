import type { RequestHandler } from "express";

import { AUTH_MESSAGES } from "#app/modules/auth/auth.constants";

import type { LoginInput } from "#app/modules/auth/auth.types";

import { login } from "#app/modules/auth/services/index";
import { sendSuccess } from "#app/utils/api-response";

const loginController: RequestHandler = async (_req, res) => {
  const input = res.locals.validated.body as LoginInput;

  const user = await login(input);

  sendSuccess(res, {
    message: AUTH_MESSAGES.LOGIN_SUCCESS,
    data: user,
  });
};

export default loginController;
