import type { RequestHandler } from "express";

import {
  USER_ROLE_VALUES,
  USER_ROLES,
  type UserRole,
} from "#app/constants/roles.constants";

import { AppError } from "#app/lib/app-error";
import { getAuthContext } from "#app/middlewares/auth.middleware";

export function requireRoles(
  ...allowedRoles: [UserRole, ...UserRole[]]
): RequestHandler {
  if (allowedRoles.length === 0) {
    throw new Error("Role authorization requires at least one allowed role.");
  }

  for (const role of allowedRoles) {
    if (!USER_ROLE_VALUES.includes(role)) {
      throw new Error("Role authorization contains an invalid role.");
    }
  }

  const permittedRoles = new Set<UserRole>(allowedRoles);

  return (req, _res, next) => {
    const auth = getAuthContext(req);

    if (!permittedRoles.has(auth.user.role)) {
      throw AppError.forbidden(
        "You do not have permission to access this resource.",
      );
    }

    next();
  };
}

export const requireStudent: RequestHandler = (req, _res, next) => {
  const auth = getAuthContext(req);
  if (auth.user.role !== USER_ROLES.STUDENT) {
    throw AppError.forbidden("Only students can enroll in courses.");
  }

  next();
};

export const requireInstructor = requireRoles(USER_ROLES.INSTRUCTOR);
export const requireAdmin = requireRoles(USER_ROLES.ADMIN);
