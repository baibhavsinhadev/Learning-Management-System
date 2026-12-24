import mongoose from "#app/config/mongoose";

import {
  SESSION_COLLECTION,
  SESSION_MODEL_NAME,
  SESSION_REVOCATION_REASONS,
} from "#app/modules/sessions/session.constants";

import type { ISession } from "#app/modules/sessions/session.types";

import { USER_MODEL_NAME } from "#app/modules/users/user.constants";

const { Schema, model } = mongoose;

const sessionSchema = new Schema<ISession>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: USER_MODEL_NAME,
      required: true,
      immutable: true,
    },

    refreshTokenHash: {
      type: String,
      required: true,
      select: false,
      match: /^[a-f0-9]{64}$/,
    },

    expiresAt: {
      type: Date,
      required: true,
      immutable: true,
    },

    lastUsedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },

    revokedAt: {
      type: Date,
      default: null,
    },

    revocationReason: {
      type: String,
      enum: Object.values(SESSION_REVOCATION_REASONS),
      default: null,
    },
  },
  {
    collection: SESSION_COLLECTION,

    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },

    versionKey: false,
    strict: "throw",

    toJSON: {
      transform: (_doc, ret) => {
        const { refreshTokenHash: _refreshTokenHash, ...safeSession } = ret;

        return safeSession;
      },
    },

    toObject: {
      transform: (_doc, ret) => {
        const { refreshTokenHash: _refreshTokenHash, ...safeSession } = ret;

        return safeSession;
      },
    },
  },
);

sessionSchema.index(
  { expiresAt: 1 },
  {
    expireAfterSeconds: 0,
    name: "sessions_expiration_ttl",
  },
);

sessionSchema.index(
  {
    userId: 1,
    revokedAt: 1,
  },
  {
    name: "sessions_user_revocation",
  },
);

export const Session = model<ISession>(SESSION_MODEL_NAME, sessionSchema);
