import type { RequestHandler } from "express";

import { AppError } from "#app/lib/app-error";

import { MEDIA_MESSAGES } from "#app/modules/media/media.constants";

export function parseMultipartBoolean(value: unknown): boolean | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (value === true || value === "true") {
    return true;
  }

  if (value === false || value === "false") {
    return false;
  }

  throw AppError.badRequest(MEDIA_MESSAGES.INVALID_BOOLEAN);
}

export const normalizeLectureMultipartBody: RequestHandler = (
  req,
  _res,
  next,
) => {
  const body = {
    ...req.body,
  };

  if (body.freePreview !== undefined) {
    body.freePreview = parseMultipartBoolean(body.freePreview);
  }

  req.body = body;
  next();
};
