import type { HydratedDocument, Types } from "mongoose";

import type { SessionRevocationReason } from "#app/modules/sessions/session.constants";

export interface ISession {
  _id: Types.ObjectId;
  userId: Types.ObjectId;

  refreshTokenHash: string;

  expiresAt: Date;
  lastUsedAt: Date;

  revokedAt: Date | null;
  revocationReason: SessionRevocationReason | null;

  created_at: Date;
  updated_at: Date;
}

export type SessionDocument = HydratedDocument<ISession>;

export interface CreateSessionInput {
  _id: Types.ObjectId;
  userId: string;
  refreshTokenHash: string;
  expiresAt: Date;
}

export type SessionAuthenticationSource = Pick<
  ISession,
  "_id" | "userId" | "expiresAt" | "revokedAt"
>;

export type SessionListSource = Pick<
  ISession,
  "_id" | "created_at" | "lastUsedAt" | "expiresAt"
>;

export interface SessionDTO {
  _id: string;
  created_at: string;
  lastUsedAt: string | null;
  expiresAt: string;
  isCurrent: boolean;
}

export interface LogoutAllResponse {
  revokedCount: number;
}
