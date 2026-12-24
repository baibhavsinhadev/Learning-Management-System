import mongoose from "#app/config/mongoose";

import { Session } from "#app/modules/sessions/session.model";

import type {
  CreateSessionInput,
  ISession,
  SessionAuthenticationSource,
} from "#app/modules/sessions/session.types";

import type { SessionRevocationReason } from "#app/modules/sessions/session.constants";

export async function createSession(input: CreateSessionInput): Promise<void> {
  await Session.create(input);
}

export async function findSessionById(
  sessionId: string,
): Promise<ISession | null> {
  if (!mongoose.isObjectIdOrHexString(sessionId)) {
    return null;
  }

  return Session.findById(sessionId)
    .select("+refreshTokenHash")
    .lean<ISession>()
    .exec();
}

export async function rotateSessionToken(
  sessionId: string,
  currentHash: string,
  nextHash: string,
): Promise<boolean> {
  const result = await Session.updateOne(
    {
      _id: sessionId,
      refreshTokenHash: currentHash,
      revokedAt: null,

      expiresAt: mongoose.trusted({
        $gt: new Date(),
      }),
    },
    {
      $set: {
        refreshTokenHash: nextHash,
        lastUsedAt: new Date(),
      },
    },
    {
      runValidators: true,
    },
  ).exec();

  return result.modifiedCount === 1;
}

export async function revokeSession(
  sessionId: string,
  reason: SessionRevocationReason,
): Promise<void> {
  await Session.updateOne(
    {
      _id: sessionId,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
        revocationReason: reason,
      },
    },
    {
      runValidators: true,
    },
  ).exec();
}

export async function findSessionForAuthentication(
  sessionId: string,
): Promise<SessionAuthenticationSource | null> {
  if (!mongoose.isObjectIdOrHexString(sessionId)) {
    return null;
  }

  return Session.findById(sessionId)
    .select("_id userId expiresAt revokedAt")
    .lean<SessionAuthenticationSource>()
    .exec();
}
