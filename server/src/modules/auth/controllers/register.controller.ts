import type { RequestHandler } from "express";

import type { RegisterInput } from "#app/modules/auth/auth.types";

import { sendCreated } from "#app/utils/api-response";

import {
  register,
  createAuthenticationSession,
} from "#app/modules/auth/services/index";

import { setRefreshTokenCookie } from "#app/modules/auth/utils/cookie";

const registerController: RequestHandler = async (_req, res) => {
  const input = res.locals.validated.body as RegisterInput;
  const user = await register(input);
  const authentication = await createAuthenticationSession(user);

  setRefreshTokenCookie(
    res,
    authentication.refreshToken,
    authentication.refreshExpiresAt,
  );

  sendCreated(res, authentication.response, "Account created successfully.");
};

export default registerController;
