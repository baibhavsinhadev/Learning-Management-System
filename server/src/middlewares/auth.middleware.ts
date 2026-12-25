import type { Request, RequestHandler } from "express";

import { AppError } from "#app/lib/app-error";

import type { AuthenticationContext } from "#app/modules/auth/auth.types";

import { extractBearerToken } from "#app/modules/auth/utils/bearer-token";
import { authenticateAccessToken } from "#app/modules/auth/services/index";

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const accessToken = extractBearerToken(req.get("Authorization"));
  req.auth = await authenticateAccessToken(accessToken);
  next();
};

export function getAuthContext(req: Request): AuthenticationContext {
  if (!req.auth) {
    throw AppError.unauthorized("Authentication is required.");
  }

  return req.auth;
}

export const optionalAuth: RequestHandler = async (req, _res, next) => {
  const authorization = req.get("Authorization");
  if (authorization === undefined) {
    next();
    return;
  }

  const accessToken = extractBearerToken(authorization);
  req.auth = await authenticateAccessToken(accessToken);
  next();
};
