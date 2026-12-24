import { createHash, randomUUID, timingSafeEqual } from "node:crypto";

import jwt from "jsonwebtoken";
import { z } from "zod";

import { env } from "#app/config/env";

import { ERROR_CODES } from "#app/constants/error.constants";
import { HTTP_STATUS } from "#app/constants/http.constants";

import { AppError } from "#app/lib/app-error";

import { JWT_CONFIG, TOKEN_TYPES } from "#app/modules/auth/auth.constants";

import type {
  AccessTokenPayload,
  RefreshTokenPayload,
} from "#app/modules/auth/auth.types";

const objectIdSchema = z.string().regex(/^[a-fA-F0-9]{24}$/);

const basePayloadSchema = z.object({
  sub: objectIdSchema,
  sid: objectIdSchema,
  jti: z.uuid(),
  iat: z.number().int(),
  exp: z.number().int(),
});

const accessPayloadSchema = basePayloadSchema.extend({
  type: z.literal(TOKEN_TYPES.ACCESS),
});

const refreshPayloadSchema = basePayloadSchema.extend({
  type: z.literal(TOKEN_TYPES.REFRESH),
});

export function signAccessToken(userId: string, sessionId: string): string {
  return jwt.sign(
    {
      sid: sessionId,
      type: TOKEN_TYPES.ACCESS,
    },
    env.JWT_ACCESS_SECRET,
    {
      algorithm: JWT_CONFIG.ALGORITHM,
      issuer: JWT_CONFIG.ISSUER,
      audience: JWT_CONFIG.AUDIENCE,
      subject: userId,
      jwtid: randomUUID(),
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    },
  );
}

export function signRefreshToken(
  userId: string,
  sessionId: string,
  expiresAt: Date,
): string {
  const expiration = Math.floor(expiresAt.getTime() / 1000);

  return jwt.sign(
    {
      sid: sessionId,
      type: TOKEN_TYPES.REFRESH,
      exp: expiration,
    },
    env.JWT_REFRESH_SECRET,
    {
      algorithm: JWT_CONFIG.ALGORITHM,
      issuer: JWT_CONFIG.ISSUER,
      audience: JWT_CONFIG.AUDIENCE,
      subject: userId,
      jwtid: randomUUID(),
    },
  );
}

function createInvalidTokenError(): AppError {
  return new AppError({
    statusCode: HTTP_STATUS.UNAUTHORIZED,
    code: ERROR_CODES.INVALID_TOKEN,
    message: "Invalid authentication token.",
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET, {
    algorithms: [JWT_CONFIG.ALGORITHM],
    issuer: JWT_CONFIG.ISSUER,
    audience: JWT_CONFIG.AUDIENCE,
  });

  const result = accessPayloadSchema.safeParse(decoded);

  if (!result.success) {
    throw createInvalidTokenError();
  }

  return result.data;
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET, {
    algorithms: [JWT_CONFIG.ALGORITHM],
    issuer: JWT_CONFIG.ISSUER,
    audience: JWT_CONFIG.AUDIENCE,
  });

  const result = refreshPayloadSchema.safeParse(decoded);

  if (!result.success) {
    throw createInvalidTokenError();
  }

  return result.data;
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function compareTokenHashes(
  firstHash: string,
  secondHash: string,
): boolean {
  const first = Buffer.from(firstHash, "hex");
  const second = Buffer.from(secondHash, "hex");

  if (first.length !== 32 || second.length !== 32) {
    return false;
  }

  return timingSafeEqual(first, second);
}
