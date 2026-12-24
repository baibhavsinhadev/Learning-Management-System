import mongoose from "#app/config/mongoose";

import { Session } from "#app/modules/sessions/session.model";

import type {
  CreateSessionInput,
  ISession,
  SessionAuthenticationSource,
  SessionListSource,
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

export async function findActiveSessionsByUserId(
  userId: string,
): Promise<SessionListSource[]> {
  if (!mongoose.isObjectIdOrHexString(userId)) {
    return [];
  }

  return Session.find({
    userId,
    revokedAt: null,
    expiresAt: mongoose.trusted({
      $gt: new Date(),
    }),
  })
    .select("_id created_at lastUsedAt expiresAt")
    .sort({
      lastUsedAt: -1,
      created_at: -1,
      _id: -1,
    })
    .lean<SessionListSource[]>()
    .exec();
}

export async function revokeOwnedSession(
  sessionId: string,
  userId: string,
): Promise<boolean> {
  if (
    !mongoose.isObjectIdOrHexString(sessionId) ||
    !mongoose.isObjectIdOrHexString(userId)
  ) {
    return false;
  }

  const result = await Session.updateOne(
    {
      _id: sessionId,
      userId,
      revokedAt: null,
      expiresAt: mongoose.trusted({
        $gt: new Date(),
      }),
    },
    {
      $set: {
        revokedAt: new Date(),
        revocationReason: "logout",
      },
    },
    {
      runValidators: true,
    },
  ).exec();

  return result.modifiedCount === 1;
}

export async function revokeAllUserSessions(userId: string): Promise<number> {
  if (!mongoose.isObjectIdOrHexString(userId)) {
    return 0;
  }

  const result = await Session.updateMany(
    {
      userId,
      revokedAt: null,
      expiresAt: mongoose.trusted({
        $gt: new Date(),
      }),
    },
    {
      $set: {
        revokedAt: new Date(),
        revocationReason: "logout",
      },
    },
    {
      runValidators: true,
    },
  ).exec();

  return result.modifiedCount;
}

