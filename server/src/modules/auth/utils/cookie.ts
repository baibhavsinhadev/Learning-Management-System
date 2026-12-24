import type { CookieOptions, Response } from "express";

import { env, isProduction } from "#app/config/env";
import { AUTH_COOKIES } from "#app/modules/auth/auth.constants";

function getRefreshCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: `${env.API_PREFIX}/auth`,
  };
}

export function setRefreshTokenCookie(
  res: Response,
  token: string,
  expiresAt: Date,
): void {
  res.cookie(AUTH_COOKIES.REFRESH_TOKEN, token, {
    ...getRefreshCookieOptions(),
    expires: expiresAt,
  });
}

export function clearRefreshTokenCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIES.REFRESH_TOKEN, getRefreshCookieOptions());
}
