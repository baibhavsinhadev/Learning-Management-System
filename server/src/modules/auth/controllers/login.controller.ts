import type { RequestHandler } from "express";

import { AUTH_MESSAGES } from "#app/modules/auth/auth.constants";

import type { LoginInput } from "#app/modules/auth/auth.types";

import {
  login,
  createAuthenticationSession,
} from "#app/modules/auth/services/index";

import { sendSuccess } from "#app/utils/api-response";

import { setRefreshTokenCookie } from "#app/modules/auth/utils/cookie";

const loginController: RequestHandler = async (_req, res) => {
  const input = res.locals.validated.body as LoginInput;
  const user = await login(input);
  const authentication = await createAuthenticationSession(user);

  setRefreshTokenCookie(
    res,
    authentication.refreshToken,
    authentication.refreshExpiresAt,
  );

  sendSuccess(res, {
    message: AUTH_MESSAGES.LOGIN_SUCCESS,
    data: authentication.response,
  });
};

export default loginController;
