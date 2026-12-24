import mongoose from "#app/config/mongoose";

import { USER_ROLES, USER_ROLE_VALUES } from "#app/constants/roles.constants";

import {
  USER_COLLECTION,
  USER_LIMITS,
  USER_MODEL_NAME,
} from "#app/modules/users/user.constants";

import type { IUser } from "#app/modules/users/user.types";

const { Schema, model } = mongoose;

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: USER_LIMITS.NAME_MIN_LENGTH,
      maxlength: USER_LIMITS.NAME_MAX_LENGTH,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: USER_LIMITS.EMAIL_MAX_LENGTH,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },

    hashedPassword: {
      type: String,
      required: true,
      select: false,
      minlength: 60,
      maxlength: 60,
      match: /^\$2[ab]\$\d{2}\$[./A-Za-z0-9]{53}$/,
    },

    role: {
      type: String,
      enum: USER_ROLE_VALUES,
      default: USER_ROLES.STUDENT,
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
      required: true,
      select: false,
    },

    lastLoginAt: {
      type: Date,
      default: null,
      select: false,
    },
  },
  {
    collection: USER_COLLECTION,

    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },

    versionKey: false,
    strict: "throw",

    toJSON: {
      transform: (_doc, ret) => {
        const {
          hashedPassword: _hashedPassword,
          isActive: _isActive,
          lastLoginAt: _lastLoginAt,
          ...safeUser
        } = ret;

        return safeUser;
      },
    },

    toObject: {
      transform: (_doc, ret) => {
        const {
          hashedPassword: _hashedPassword,
          isActive: _isActive,
          lastLoginAt: _lastLoginAt,
          ...safeUser
        } = ret;

        return safeUser;
      },
    },
  },
);

// Unique account identifier.
userSchema.index(
  { email: 1 },
  {
    unique: true,
    name: "users_email_unique",
  },
);

export const User = model<IUser>(USER_MODEL_NAME, userSchema);
